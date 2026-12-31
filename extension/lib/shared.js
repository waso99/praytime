// Shared configuration, storage helpers, and prayer schedule computations

const extApi = typeof browser !== "undefined" ? browser : chrome;

const DEFAULT_SETTINGS = {
  cityName: "مكة المكرمة",
  countryName: "السعودية",
  lat: 21.4225,
  lng: 39.8262,
  timezone: "Asia/Riyadh",
  method: "Makkah",
  asr: "Standard",       // Standard (Shafi/Maliki/Hanbali) | Hanafi
  highLats: "NightMiddle", // NightMiddle | OneSeventh | AngleBased | None
  timeFormat: "12h",     // 12h | 24h
  language: "ar",        // ar | en
  showSunrise: true,
  showMidnight: false,
  badgeMode: "countdown", // countdown | nextTime | off
  notificationsEnabled: true,
  preReminderMinutes: 0, // 0, 5, 10, 15, 20, 30
  adhanSoundEnabled: true,
  adhanVolume: 0.75,
  notifiedPrayers: {
    fajr: true,
    sunrise: false,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true
  },
  tune: {
    fajr: 0,
    sunrise: 0,
    dhuhr: 0,
    asr: 0,
    maghrib: 0,
    isha: 0
  }
};

const PRAYER_META = {
  fajr:     { ar: "الفجر",   en: "Fajr",     isPrayer: true },
  sunrise:  { ar: "الشروق",  en: "Sunrise",  isPrayer: false },
  dhuhr:    { ar: "الظهر",   en: "Dhuhr",    isPrayer: true },
  asr:      { ar: "العصر",   en: "Asr",      isPrayer: true },
  maghrib:  { ar: "المغرب",  en: "Maghrib",  isPrayer: true },
  isha:     { ar: "العشاء",  en: "Isha",     isPrayer: true },
  midnight: { ar: "منتصف الليل", en: "Midnight", isPrayer: false }
};

const METHODS_LIST = [
  { id: "Makkah",    ar: "جامعة أم القرى - مكة المكرمة",        en: "Umm al-Qura University, Makkah" },
  { id: "MWL",       ar: "رابطة العالم الإسلامي",               en: "Muslim World League (MWL)" },
  { id: "Egypt",     ar: "الهيئة المصرية العامة للمساحة",       en: "Egyptian General Authority of Survey" },
  { id: "ISNA",      ar: "الجمعية الإسلامية لأمريكا الشمالية",  en: "Islamic Society of North America (ISNA)" },
  { id: "Karachi",   ar: "جامعة العلوم الإسلامية - كراتشي",     en: "University of Islamic Sciences, Karachi" },
  { id: "Malaysia",  ar: "ماليزيا (JAKIM)",                     en: "Department of Islamic Development Malaysia" },
  { id: "Singapore", ar: "سنغافورة / إندونيسيا",                en: "Islamic Religious Council of Singapore" },
  { id: "France",    ar: "مسلمو فرنسا (12°)",                   en: "Muslims of France (UOIF)" },
  { id: "Russia",    ar: "الإدارة الدينية لمسلمي روسيا",        en: "Spiritual Administration of Muslims of Russia" },
  { id: "Tehran",    ar: "معهد الجيوفيزياء - جامعة طهران",      en: "Institute of Geophysics, Tehran" },
  { id: "Jafari",    ar: "المذهب الجعفري - قم",                 en: "Leva Research Institute, Qum" }
];

async function loadSettings() {
  const stored = await extApi.storage.local.get("settings");
  if (!stored || !stored.settings) {
    // Auto-match user's local timezone to a nearby built-in city on first run
    const localTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const matched = typeof BUILTIN_CITIES !== "undefined"
      ? BUILTIN_CITIES.find(c => c.tz === localTz)
      : null;
    const initial = Object.assign({}, DEFAULT_SETTINGS);
    if (matched) {
      initial.cityName = matched.name;
      initial.countryName = matched.country;
      initial.lat = matched.lat;
      initial.lng = matched.lng;
      initial.timezone = matched.tz;
      initial.method = matched.method;
    } else if (localTz) {
      initial.timezone = localTz;
    }
    return initial;
  }
  return Object.assign({}, DEFAULT_SETTINGS, stored.settings, {
    notifiedPrayers: Object.assign({}, DEFAULT_SETTINGS.notifiedPrayers, stored.settings.notifiedPrayers || {}),
    tune: Object.assign({}, DEFAULT_SETTINGS.tune, stored.settings.tune || {})
  });
}

async function saveSettings(partial) {
  const current = await loadSettings();
  const next = Object.assign({}, current, partial);
  await extApi.storage.local.set({ settings: next });
  return next;
}

// Get Date array [year, month, day] in the configured timezone for an offset of days from `now`
function getDatePartsInZone(timestamp, timezone) {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    });
    const parts = fmt.formatToParts(new Date(timestamp));
    const y = Number(parts.find(p => p.type === "year").value);
    const m = Number(parts.find(p => p.type === "month").value);
    const d = Number(parts.find(p => p.type === "day").value);
    return [y, m, d];
  } catch (e) {
    const dt = new Date(timestamp);
    return [dt.getFullYear(), dt.getMonth() + 1, dt.getDate()];
  }
}

function buildCalculator(settings, format) {
  const pt = new PrayTime(settings.method || "MWL");
  pt.location([Number(settings.lat), Number(settings.lng)])
    .timezone(settings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone)
    .adjust({
      asr: settings.asr || "Standard",
      highLats: settings.highLats || "NightMiddle"
    })
    .tune(settings.tune || {})
    .round("nearest")
    .format(format);
  return pt;
}

// Compute prayer times (both formatted strings and epoch timestamps in ms) for a given day
function computeDaySchedule(settings, baseTimestamp = Date.now(), dayOffset = 0) {
  const targetMs = baseTimestamp + dayOffset * 86400000;
  const dateParts = getDatePartsInZone(targetMs, settings.timezone);

  const ptFormatted = buildCalculator(settings, settings.timeFormat || "12h");
  const ptMillis = buildCalculator(settings, "x");

  const formatted = ptFormatted.times(dateParts);
  const timestamps = ptMillis.times(dateParts);

  if (settings.language === "ar" && settings.timeFormat === "12h") {
    for (const k of Object.keys(formatted)) {
      if (typeof formatted[k] === "string") {
        formatted[k] = formatted[k]
          .replace(/\s*AM$/i, " ص")
          .replace(/\s*PM$/i, " م");
      }
    }
  }

  return {
    dateParts,
    formatted,
    timestamps
  };
}

function getVisibleKeys(settings) {
  const keys = ["fajr"];
  if (settings.showSunrise !== false) keys.push("sunrise");
  keys.push("dhuhr", "asr", "maghrib", "isha");
  if (settings.showMidnight) keys.push("midnight");
  return keys;
}

// Determine current active prayer and next upcoming event (including tomorrow's Fajr)
function getNextPrayerInfo(settings, nowMs = Date.now()) {
  const today = computeDaySchedule(settings, nowMs, 0);
  const tomorrow = computeDaySchedule(settings, nowMs, 1);
  const yesterday = computeDaySchedule(settings, nowMs, -1);

  const trackKeys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const prayerOnlyKeys = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

  const timeline = [];
  for (const key of trackKeys) {
    if (key === "sunrise" && settings.showSunrise === false) continue;
    const ts = Number(today.timestamps[key]);
    if (!isNaN(ts)) {
      timeline.push({
        key,
        timestamp: ts,
        formatted: today.formatted[key],
        isTomorrow: false
      });
    }
  }

  // Add tomorrow's Fajr as fallback when all today's prayers have passed
  timeline.push({
    key: "fajr",
    timestamp: Number(tomorrow.timestamps.fajr),
    formatted: tomorrow.formatted.fajr,
    isTomorrow: true
  });

  timeline.sort((a, b) => a.timestamp - b.timestamp);

  let next = timeline.find(item => item.timestamp > nowMs) || timeline[timeline.length - 1];

  // Determine previous event to compute progress bar percentage
  const prevCandidates = [
    { key: "isha", timestamp: Number(yesterday.timestamps.isha) },
    ...prayerOnlyKeys.map(k => ({ key: k, timestamp: Number(today.timestamps[k]) })),
    ...(settings.showSunrise !== false ? [{ key: "sunrise", timestamp: Number(today.timestamps.sunrise) }] : [])
  ]
    .filter(x => !isNaN(x.timestamp) && x.timestamp <= nowMs)
    .sort((a, b) => b.timestamp - a.timestamp);

  const previous = prevCandidates[0] || { key: "isha", timestamp: nowMs - 3600000 };
  const totalSpan = Math.max(1, next.timestamp - previous.timestamp);
  const elapsed = Math.max(0, Math.min(totalSpan, nowMs - previous.timestamp));
  const progress = Math.round((elapsed / totalSpan) * 100);

  return {
    today,
    tomorrow,
    currentKey: previous.key,
    nextKey: next.key,
    nextTimestamp: next.timestamp,
    nextFormatted: next.formatted,
    isTomorrow: next.isTomorrow,
    remainingMs: Math.max(0, next.timestamp - nowMs),
    progress
  };
}

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = n => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatBadgeCountdown(ms) {
  const totalMin = Math.max(0, Math.ceil(ms / 60000));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}`;
  }
  return `${m}m`;
}
