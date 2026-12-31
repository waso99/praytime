// Options page controller: city search, timezone list, calculation method, tuning, and custom Adhan upload

let settingsState = null;
let toastTimer = null;
let searchTimer = null;

const $ = (sel) => document.querySelector(sel);

function flashSaved() {
  const toast = $("#save-toast");
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2000);
}

function populateMethods() {
  const sel = $("#opt-method");
  sel.replaceChildren();
  for (const m of METHODS_LIST) {
    const opt = document.createElement("option");
    opt.value = m.id;
    opt.textContent = `${m.ar} (${m.id})`;
    sel.appendChild(opt);
  }
}

function populateTimezones(selectedTz) {
  const sel = $("#opt-timezone");
  sel.replaceChildren();
  let zones = [];
  try {
    zones = Intl.supportedValuesOf("timeZone");
  } catch (_) {
    zones = ["Asia/Riyadh", "Africa/Cairo", "Asia/Dubai", "Asia/Jerusalem", "Europe/Istanbul", "Europe/London", "America/New_York", "America/Toronto"];
  }
  if (selectedTz && !zones.includes(selectedTz)) {
    zones.unshift(selectedTz);
  }
  for (const tz of zones) {
    const opt = document.createElement("option");
    opt.value = tz;
    opt.textContent = tz;
    if (tz === selectedTz) opt.selected = true;
    sel.appendChild(opt);
  }
}

async function refreshAudioStatus() {
  const stored = await extApi.storage.local.get(["customAdhanName", "customAdhanDataUrl"]);
  if (stored && stored.customAdhanDataUrl) {
    $("#audio-file-status").textContent = stored.customAdhanName || "ملف صوتي مخصص";
    $("#opt-reset-audio").classList.remove("hidden");
  } else {
    $("#audio-file-status").textContent = "النغمة الروحانية المدمجة (افتراضي)";
    $("#opt-reset-audio").classList.add("hidden");
  }
}

function fillFormFromSettings(s) {
  $("#opt-city-name").value = s.cityName || "";
  $("#opt-country-name").value = s.countryName || "";
  $("#opt-lat").value = s.lat ?? 21.4225;
  $("#opt-lng").value = s.lng ?? 39.8262;
  populateTimezones(s.timezone);

  $("#opt-method").value = s.method || "Makkah";
  $("#opt-asr").value = s.asr || "Standard";
  $("#opt-highlats").value = s.highLats || "NightMiddle";

  for (const k of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
    $(`#tune-${k}`).value = Number((s.tune && s.tune[k]) || 0);
  }

  $("#opt-notifications").checked = Boolean(s.notificationsEnabled);
  $("#opt-adhan-sound").checked = Boolean(s.adhanSoundEnabled);
  $("#opt-prereminder").value = String(s.preReminderMinutes || 0);

  const volPct = Math.round((s.adhanVolume ?? 0.75) * 100);
  $("#opt-volume").value = volPct;
  $("#vol-label").textContent = `${volPct}%`;

  $("#opt-language").value = s.language || "ar";
  $("#opt-timeformat").value = s.timeFormat || "12h";
  $("#opt-badge").value = s.badgeMode || "countdown";
  $("#opt-show-sunrise").checked = s.showSunrise !== false;
  $("#opt-show-midnight").checked = Boolean(s.showMidnight);
}

async function persistForm() {
  const lat = parseFloat($("#opt-lat").value);
  const lng = parseFloat($("#opt-lng").value);

  const tune = {};
  for (const k of ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"]) {
    tune[k] = parseInt($(`#tune-${k}`).value, 10) || 0;
  }

  const partial = {
    cityName: $("#opt-city-name").value.trim() || "مكة المكرمة",
    countryName: $("#opt-country-name").value.trim(),
    lat: isNaN(lat) ? settingsState.lat : lat,
    lng: isNaN(lng) ? settingsState.lng : lng,
    timezone: $("#opt-timezone").value,
    method: $("#opt-method").value,
    asr: $("#opt-asr").value,
    highLats: $("#opt-highlats").value,
    tune,
    notificationsEnabled: $("#opt-notifications").checked,
    adhanSoundEnabled: $("#opt-adhan-sound").checked,
    preReminderMinutes: parseInt($("#opt-prereminder").value, 10) || 0,
    adhanVolume: Number($("#opt-volume").value) / 100,
    language: $("#opt-language").value,
    timeFormat: $("#opt-timeformat").value,
    badgeMode: $("#opt-badge").value,
    showSunrise: $("#opt-show-sunrise").checked,
    showMidnight: $("#opt-show-midnight").checked
  };

  settingsState = await saveSettings(partial);
  flashSaved();
}

function renderDropdown(cities) {
  const ul = $("#opt-city-results");
  ul.replaceChildren();
  if (!cities || cities.length === 0) {
    ul.classList.add("hidden");
    return;
  }
  for (const c of cities) {
    const li = document.createElement("li");
    const nameSpan = document.createElement("span");
    nameSpan.innerHTML = `<strong>${c.name}</strong> — <small>${c.country}</small>`;
    const coordSpan = document.createElement("small");
    coordSpan.style.direction = "ltr";
    coordSpan.textContent = `${c.lat}°, ${c.lng}°`;
    li.append(nameSpan, coordSpan);
    li.addEventListener("click", async () => {
      ul.classList.add("hidden");
      $("#opt-city-search").value = "";
      settingsState = await saveSettings({
        cityName: c.name,
        countryName: c.country,
        lat: c.lat,
        lng: c.lng,
        timezone: c.tz || settingsState.timezone,
        method: c.method || settingsState.method
      });
      fillFormFromSettings(settingsState);
      flashSaved();
    });
    ul.appendChild(li);
  }
  ul.classList.remove("hidden");
}

function setSearchNote(msg) {
  const el = $("#opt-search-status");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
  } else {
    el.textContent = msg;
    el.classList.remove("hidden");
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  populateMethods();
  settingsState = await loadSettings();
  fillFormFromSettings(settingsState);
  await refreshAudioStatus();

  // Auto-save on any form field change
  const inputs = document.querySelectorAll(
    "#opt-city-name, #opt-country-name, #opt-lat, #opt-lng, #opt-timezone, #opt-method, #opt-asr, #opt-highlats, " +
    "#tune-fajr, #tune-sunrise, #tune-dhuhr, #tune-asr, #tune-maghrib, #tune-isha, " +
    "#opt-notifications, #opt-adhan-sound, #opt-prereminder, #opt-volume, " +
    "#opt-language, #opt-timeformat, #opt-badge, #opt-show-sunrise, #opt-show-midnight"
  );

  for (const el of inputs) {
    el.addEventListener("change", persistForm);
  }

  $("#opt-volume").addEventListener("input", () => {
    $("#vol-label").textContent = `${$("#opt-volume").value}%`;
  });

  // City search (offline + online Open-Meteo geocoding)
  $("#opt-city-search").addEventListener("input", () => {
    const q = $("#opt-city-search").value.trim();
    if (!q) {
      $("#opt-city-results").classList.add("hidden");
      setSearchNote("");
      return;
    }
    const local = searchOfflineCities(q);
    renderDropdown(local);

    if (q.length < 2) return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(async () => {
      try {
        if (local.length === 0) setSearchNote("جارٍ البحث عن المدينة عبر الإنترنت...");
        const online = await searchOnlineCities(q, "ar");
        setSearchNote("");
        const merged = [...local];
        for (const item of online) {
          if (!merged.some(c => Math.abs(c.lat - item.lat) < 0.08 && Math.abs(c.lng - item.lng) < 0.08)) {
            merged.push(item);
          }
        }
        renderDropdown(merged);
        if (merged.length === 0) setSearchNote("لم يتم العثور على مدينة بهذا الاسم.");
      } catch (_) {
        if (local.length === 0) setSearchNote("تعذّر البحث عبر الإنترنت، يمكنك إدخال الإحداثيات أدناه.");
      }
    }, 320);
  });

  // GPS Auto-detect
  $("#opt-btn-gps").addEventListener("click", () => {
    if (!navigator.geolocation) {
      setSearchNote("المتصفح لا يدعم تحديد الموقع الجغرافي.");
      return;
    }
    setSearchNote("جارٍ تحديد موقعك الجغرافي...");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(4));
        const lng = Number(pos.coords.longitude.toFixed(4));
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
        let cityName = "موقعي الحالي";
        let countryName = "";
        let method = settingsState.method;

        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar`
          );
          if (resp.ok) {
            const data = await resp.json();
            const addr = data.address || {};
            cityName = addr.city || addr.town || addr.village || addr.state || cityName;
            countryName = addr.country || "";
            if (addr.country_code) method = guessMethodByCountry(addr.country_code);
          }
        } catch (_) {}

        setSearchNote("");
        settingsState = await saveSettings({
          cityName,
          countryName,
          lat,
          lng,
          timezone: tz,
          method
        });
        fillFormFromSettings(settingsState);
        flashSaved();
      },
      () => {
        setSearchNote("تعذّر تحديد الموقع تلقائياً. تأكد من السماح بإذن الموقع.");
      },
      { timeout: 10000 }
    );
  });

  // Custom Adhan Audio File Upload
  $("#opt-adhan-file").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      await extApi.storage.local.set({
        customAdhanName: file.name,
        customAdhanDataUrl: reader.result
      });
      await refreshAudioStatus();
      flashSaved();
    };
    reader.readAsDataURL(file);
  });

  $("#opt-reset-audio").addEventListener("click", async () => {
    await extApi.storage.local.remove(["customAdhanName", "customAdhanDataUrl"]);
    await refreshAudioStatus();
    flashSaved();
  });

  $("#opt-test-audio").addEventListener("click", () => {
    extApi.runtime.sendMessage({ type: "TEST_ADHAN" });
  });

  $("#opt-stop-audio").addEventListener("click", () => {
    extApi.runtime.sendMessage({ type: "STOP_ADHAN" });
  });
});
