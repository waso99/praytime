// Popup logic: live countdown, daily/monthly prayer view, and instant city search (offline + online + GPS + manual)

let currentSettings = null;
let viewDayOffset = 0;
let tickTimer = null;
let searchDebounce = null;

const $ = (sel) => document.querySelector(sel);

const UI_TEXT = {
  ar: {
    nextPrayer: "الصلاة القادمة",
    today: "اليوم",
    tomorrow: "غداً",
    yesterday: "أمس",
    backToday: "اليوم",
    nextBadge: "القادمة",
    monthlyBtn: "الجدول الشهري",
    cityDrawerTitle: "تحديد المدينة",
    searchPlaceholder: "ابحث عن أي مدينة بالعربية أو الإنجليزية...",
    gpsLabel: "موقعي",
    gpsSearching: "جارٍ تحديد الموقع...",
    gpsFailed: "تعذّر الوصول للموقع الجغرافي. تأكد من منح الإذن أو ابحث بالاسم.",
    searchingOnline: "جارٍ البحث عبر الإنترنت...",
    noResults: "لم يتم العثور على نتائج مطابقة.",
    manualToggle: "إدخال الإحداثيات يدوياً",
    saveLocation: "حفظ الموقع",
    dayCol: "اليوم"
  },
  en: {
    nextPrayer: "Next Prayer",
    today: "Today",
    tomorrow: "Tomorrow",
    yesterday: "Yesterday",
    backToday: "Today",
    nextBadge: "Next",
    monthlyBtn: "Monthly View",
    cityDrawerTitle: "Select City",
    searchPlaceholder: "Search any city worldwide...",
    gpsLabel: "Locate",
    gpsSearching: "Detecting your location...",
    gpsFailed: "Could not detect location. Please search by city name.",
    searchingOnline: "Searching worldwide cities...",
    noResults: "No matching cities found.",
    manualToggle: "Enter coordinates manually",
    saveLocation: "Save Location",
    dayCol: "Day"
  }
};

function t(key) {
  const lang = (currentSettings && currentSettings.language === "en") ? "en" : "ar";
  return UI_TEXT[lang][key] || key;
}

function applyDirectionAndLabels() {
  const isAr = currentSettings.language !== "en";
  document.documentElement.lang = isAr ? "ar" : "en";
  document.documentElement.dir = isAr ? "rtl" : "ltr";

  $("#next-label-caption").textContent = t("nextPrayer");
  $("#btn-today").textContent = t("backToday");
  $("#btn-monthly-toggle").textContent = t("monthlyBtn");
  $("#drawer-title").textContent = t("cityDrawerTitle");
  $("#city-search-input").placeholder = t("searchPlaceholder");
  $("#gps-label").textContent = t("gpsLabel");
  $("#btn-toggle-manual").textContent = t("manualToggle");
  $("#btn-save-manual").textContent = t("saveLocation");
}

function formatDatesForOffset(offset) {
  const target = new Date(Date.now() + offset * 86400000);
  const tz = currentSettings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const isAr = currentSettings.language !== "en";
  const locale = isAr ? "ar-SA-u-ca-islamic-umalqura" : "en-US-u-ca-islamic-umalqura";
  const gregLocale = isAr ? "ar-EG" : "en-US";

  let hijri = "";
  let greg = "";
  try {
    hijri = new Intl.DateTimeFormat(locale, {
      timeZone: tz,
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(target);
  } catch (e) {
    hijri = "";
  }

  try {
    greg = new Intl.DateTimeFormat(gregLocale, {
      timeZone: tz,
      weekday: "short",
      day: "numeric",
      month: "short"
    }).format(target);
  } catch (e) {
    greg = target.toDateString();
  }

  return { hijri, greg };
}

function renderHeader() {
  $("#city-name").textContent = currentSettings.cityName || "مكة المكرمة";
  $("#country-name").textContent = currentSettings.countryName || currentSettings.timezone;

  const soundOn = Boolean(currentSettings.adhanSoundEnabled);
  $("#icon-sound-on").classList.toggle("hidden", !soundOn);
  $("#icon-sound-off").classList.toggle("hidden", soundOn);

  const isAr = currentSettings.language !== "en";
  const methodObj = METHODS_LIST.find(m => m.id === currentSettings.method);
  $("#method-badge").textContent = methodObj ? (isAr ? methodObj.ar : methodObj.en) : currentSettings.method;
}

function renderHero() {
  const now = Date.now();
  const info = getNextPrayerInfo(currentSettings, now);
  const isAr = currentSettings.language !== "en";
  const meta = PRAYER_META[info.nextKey];
  const label = meta ? (isAr ? meta.ar : meta.en) : info.nextKey;

  $("#next-prayer-name").textContent = label;
  $("#next-countdown").textContent = formatCountdown(info.remainingMs);
  $("#next-exact-time").textContent = info.nextFormatted;
  $("#progress-fill").style.width = `${info.progress}%`;

  const { hijri, greg } = formatDatesForOffset(viewDayOffset);
  $("#hijri-date").textContent = hijri;
  $("#greg-date").textContent = greg;
}

function renderDayList() {
  const now = Date.now();
  const schedule = computeDaySchedule(currentSettings, now, viewDayOffset);
  const nextInfo = getNextPrayerInfo(currentSettings, now);
  const isAr = currentSettings.language !== "en";

  if (viewDayOffset === 0) {
    $("#view-day-label").textContent = t("today");
  } else if (viewDayOffset === 1) {
    $("#view-day-label").textContent = t("tomorrow");
  } else if (viewDayOffset === -1) {
    $("#view-day-label").textContent = t("yesterday");
  } else {
    const { greg } = formatDatesForOffset(viewDayOffset);
    $("#view-day-label").textContent = greg;
  }
  $("#btn-today").classList.toggle("hidden", viewDayOffset === 0);

  const listEl = $("#prayers-list");
  listEl.replaceChildren();

  const keys = getVisibleKeys(currentSettings);
  for (const key of keys) {
    const meta = PRAYER_META[key];
    const label = meta ? (isAr ? meta.ar : meta.en) : key;
    const timeStr = schedule.formatted[key];
    const ts = Number(schedule.timestamps[key]);

    const isNextHere =
      (viewDayOffset === 0 && !nextInfo.isTomorrow && nextInfo.nextKey === key) ||
      (viewDayOffset === 1 && nextInfo.isTomorrow && nextInfo.nextKey === key);
    const isPassed = viewDayOffset < 0 || (viewDayOffset === 0 && !isNaN(ts) && ts < now && !isNextHere);

    const li = document.createElement("li");
    li.className = "prayer-row";
    if (isNextHere) li.classList.add("is-next");
    if (isPassed) li.classList.add("is-passed");

    const left = document.createElement("div");
    left.className = "prayer-left";

    const dot = document.createElement("span");
    dot.className = "prayer-dot";

    const nameSpan = document.createElement("span");
    nameSpan.className = "prayer-name";
    nameSpan.textContent = label;

    left.append(dot, nameSpan);

    if (isNextHere) {
      const tag = document.createElement("span");
      tag.className = "next-tag";
      tag.textContent = t("nextBadge");
      left.appendChild(tag);
    }

    const right = document.createElement("div");
    right.className = "prayer-right";

    const timeSpan = document.createElement("span");
    timeSpan.className = "prayer-time";
    timeSpan.textContent = timeStr;
    right.appendChild(timeSpan);

    if (key !== "midnight") {
      const bellActive = Boolean(currentSettings.notifiedPrayers && currentSettings.notifiedPrayers[key]);
      const bellBtn = document.createElement("button");
      bellBtn.className = `bell-toggle ${bellActive ? "active" : ""}`;
      bellBtn.title = isAr ? "تنبيه هذه الصلاة" : "Toggle notification";
      bellBtn.innerHTML = bellActive
        ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`
        : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

      bellBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        const updatedMap = Object.assign({}, currentSettings.notifiedPrayers, {
          [key]: !bellActive
        });
        currentSettings = await saveSettings({ notifiedPrayers: updatedMap });
        renderDayList();
      });
      right.appendChild(bellBtn);
    }

    li.append(left, right);
    listEl.appendChild(li);
  }
}

function renderAll() {
  applyDirectionAndLabels();
  renderHeader();
  renderHero();
  renderDayList();
}

// ---------------- City Selector Drawer ----------------

function showStatus(msg) {
  const el = $("#city-status");
  if (!msg) {
    el.classList.add("hidden");
    el.textContent = "";
  } else {
    el.textContent = msg;
    el.classList.remove("hidden");
  }
}

function renderCityCandidates(cities) {
  const ul = $("#city-results");
  ul.replaceChildren();

  if (!cities || cities.length === 0) {
    showStatus(t("noResults"));
    return;
  }

  const isAr = currentSettings.language !== "en";
  for (const city of cities) {
    const li = document.createElement("li");
    li.className = "city-item";

    const main = document.createElement("div");
    main.className = "city-item-main";

    const title = document.createElement("span");
    title.className = "city-item-name";
    title.textContent = isAr ? city.name : (city.nameEn || city.name);

    const sub = document.createElement("span");
    sub.className = "city-item-country";
    sub.textContent = isAr ? city.country : (city.countryEn || city.country);

    main.append(title, sub);

    const coords = document.createElement("span");
    coords.className = "city-item-coords";
    coords.textContent = `${Number(city.lat).toFixed(2)}°, ${Number(city.lng).toFixed(2)}°`;

    li.append(main, coords);
    li.addEventListener("click", () => selectCity(city));
    ul.appendChild(li);
  }
}

async function selectCity(city) {
  const isAr = currentSettings.language !== "en";
  currentSettings = await saveSettings({
    cityName: isAr ? city.name : (city.nameEn || city.name),
    countryName: isAr ? city.country : (city.countryEn || city.country),
    lat: Number(city.lat),
    lng: Number(city.lng),
    timezone: city.tz || Intl.DateTimeFormat().resolvedOptions().timeZone,
    method: city.method || currentSettings.method
  });

  $("#city-drawer").classList.add("hidden");
  viewDayOffset = 0;
  renderAll();
}

async function handleCitySearchInput() {
  const q = $("#city-search-input").value.trim();
  const offlineMatches = searchOfflineCities(q);
  showStatus("");
  renderCityCandidates(offlineMatches);

  if (q.length < 2) return;

  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(async () => {
    try {
      if (offlineMatches.length === 0) {
        showStatus(t("searchingOnline"));
      }
      const lang = currentSettings.language === "en" ? "en" : "ar";
      const online = await searchOnlineCities(q, lang);
      showStatus("");

      // Merge offline + online avoiding near-duplicates
      const combined = [...offlineMatches];
      for (const item of online) {
        const exists = combined.some(c =>
          Math.abs(c.lat - item.lat) < 0.08 && Math.abs(c.lng - item.lng) < 0.08
        );
        if (!exists) combined.push(item);
      }
      renderCityCandidates(combined);
    } catch (e) {
      if (offlineMatches.length === 0) {
        showStatus(t("noResults"));
      }
    }
  }, 320);
}

async function detectGpsLocation() {
  if (!navigator.geolocation) {
    showStatus(t("gpsFailed"));
    return;
  }
  showStatus(t("gpsSearching"));

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(4));
      const lng = Number(pos.coords.longitude.toFixed(4));
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const isAr = currentSettings.language !== "en";
      let cityName = isAr ? "موقعي الحالي" : "Current Location";
      let countryName = `${lat}°, ${lng}°`;
      let method = currentSettings.method;

      try {
        const lang = isAr ? "ar" : "en";
        const resp = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=${lang}`
        );
        if (resp.ok) {
          const data = await resp.json();
          const addr = data.address || {};
          cityName = addr.city || addr.town || addr.village || addr.state || cityName;
          countryName = addr.country || countryName;
          if (addr.country_code) {
            method = guessMethodByCountry(addr.country_code);
          }
        }
      } catch (_) {
        // Offline fallback keeps coordinates
      }

      showStatus("");
      await selectCity({
        name: cityName,
        nameEn: cityName,
        country: countryName,
        countryEn: countryName,
        lat,
        lng,
        tz,
        method
      });
    },
    () => {
      showStatus(t("gpsFailed"));
    },
    { enableHighAccuracy: false, timeout: 10000 }
  );
}

// ---------------- Monthly Timetable Drawer ----------------

function openMonthlyDrawer() {
  const isAr = currentSettings.language !== "en";
  const tz = currentSettings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const [year, month, todayDay] = getDatePartsInZone(Date.now(), tz);

  const monthTitle = new Intl.DateTimeFormat(isAr ? "ar-EG" : "en-US", {
    year: "numeric",
    month: "long"
  }).format(new Date(year, month - 1, 1));

  $("#monthly-title").textContent = `${currentSettings.cityName} — ${monthTitle}`;

  const cols = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const headRow = $("#monthly-head-row");
  headRow.replaceChildren();

  const thDay = document.createElement("th");
  thDay.textContent = t("dayCol");
  headRow.appendChild(thDay);

  for (const k of cols) {
    const th = document.createElement("th");
    th.textContent = isAr ? PRAYER_META[k].ar : PRAYER_META[k].en;
    headRow.appendChild(th);
  }

  const pt = buildCalculator(
    currentSettings,
    currentSettings.timeFormat === "24h" ? "24h" : "12H"
  );

  const daysInMonth = new Date(year, month, 0).getDate();
  const tbody = $("#monthly-tbody");
  tbody.replaceChildren();

  for (let d = 1; d <= daysInMonth; d++) {
    const times = pt.times([year, month, d]);
    const tr = document.createElement("tr");
    if (d === todayDay) tr.className = "today-highlight";

    const tdDay = document.createElement("td");
    tdDay.textContent = d;
    tr.appendChild(tdDay);

    for (const k of cols) {
      const td = document.createElement("td");
      td.textContent = times[k];
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  $("#monthly-drawer").classList.remove("hidden");
  const activeRow = tbody.querySelector(".today-highlight");
  if (activeRow) {
    activeRow.scrollIntoView({ block: "center" });
  }
}

// ---------------- Event Listeners & Init ----------------

document.addEventListener("DOMContentLoaded", async () => {
  currentSettings = await loadSettings();
  renderAll();

  tickTimer = setInterval(() => {
    renderHero();
  }, 1000);

  // Stop any currently playing Adhan chime when user opens popup and clicks sound icon
  $("#btn-mute").addEventListener("click", async () => {
    extApi.runtime.sendMessage({ type: "STOP_ADHAN" }).catch(() => {});
    currentSettings = await saveSettings({
      adhanSoundEnabled: !currentSettings.adhanSoundEnabled
    });
    renderHeader();
  });

  $("#btn-settings").addEventListener("click", () => {
    extApi.runtime.openOptionsPage();
  });

  $("#btn-prev-day").addEventListener("click", () => {
    viewDayOffset -= 1;
    renderHero();
    renderDayList();
  });

  $("#btn-next-day").addEventListener("click", () => {
    viewDayOffset += 1;
    renderHero();
    renderDayList();
  });

  $("#btn-today").addEventListener("click", () => {
    viewDayOffset = 0;
    renderHero();
    renderDayList();
  });

  // City Drawer
  $("#btn-city").addEventListener("click", () => {
    $("#city-drawer").classList.remove("hidden");
    $("#city-search-input").value = "";
    showStatus("");
    renderCityCandidates(BUILTIN_CITIES.slice(0, 20));
    setTimeout(() => $("#city-search-input").focus(), 50);
  });

  $("#btn-close-drawer").addEventListener("click", () => {
    $("#city-drawer").classList.add("hidden");
  });

  $("#city-search-input").addEventListener("input", handleCitySearchInput);
  $("#btn-gps").addEventListener("click", detectGpsLocation);

  $("#btn-toggle-manual").addEventListener("click", () => {
    const form = $("#manual-form");
    form.classList.toggle("hidden");
    if (!form.classList.contains("hidden")) {
      $("#manual-name").value = currentSettings.cityName || "";
      $("#manual-lat").value = currentSettings.lat ?? "";
      $("#manual-lng").value = currentSettings.lng ?? "";
    }
  });

  $("#btn-save-manual").addEventListener("click", async () => {
    const lat = parseFloat($("#manual-lat").value);
    const lng = parseFloat($("#manual-lng").value);
    if (isNaN(lat) || isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      showStatus(currentSettings.language === "en" ? "Invalid coordinates" : "يرجى إدخال إحداثيات صحيحة");
      return;
    }
    const name = $("#manual-name").value.trim() || `${lat.toFixed(2)}°, ${lng.toFixed(2)}°`;
    await selectCity({
      name,
      nameEn: name,
      country: currentSettings.timezone,
      countryEn: currentSettings.timezone,
      lat,
      lng,
      tz: currentSettings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      method: currentSettings.method
    });
  });

  // Monthly Drawer
  $("#btn-monthly-toggle").addEventListener("click", openMonthlyDrawer);
  $("#btn-close-monthly").addEventListener("click", () => {
    $("#monthly-drawer").classList.add("hidden");
  });
});
