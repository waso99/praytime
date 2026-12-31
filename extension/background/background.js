// Background script for Firefox MV3: manages badge countdown, prayer alarms, notifications, and chime audio

const BADGE_ALARM = "praytimes_badge_tick";
const RESCHEDULE_ALARM = "praytimes_daily_reschedule";
const PRAYER_ALARM_PREFIX = "prayer_exact_";
const REMINDER_ALARM_PREFIX = "prayer_remind_";

let activeAudioStopper = null;

// Play a pleasant, calm harmonic Adhan-inspired chime using Web Audio API (offline, zero external audio deps)
// Also supports custom audio data URL stored in storage if user uploaded an MP3/OGG Adhan file.
async function playAdhanSound(settings) {
  stopAdhanSound();

  const stored = await extApi.storage.local.get("customAdhanDataUrl");
  const volume = Math.max(0.05, Math.min(1, Number(settings.adhanVolume ?? 0.75)));

  if (stored && stored.customAdhanDataUrl) {
    try {
      const audio = new Audio(stored.customAdhanDataUrl);
      audio.volume = volume;
      await audio.play();
      activeAudioStopper = () => {
        audio.pause();
        audio.currentTime = 0;
      };
      return;
    } catch (err) {
      console.warn("Custom audio playback failed, falling back to built-in chime:", err);
    }
  }

  // Built-in Hijaz-maqam gentle spiritual chime via Web Audio API
  try {
    const AudioCtx = self.AudioContext || self.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();

    // Hijaz maqam notes (D4, Eb4, F#4, G4, A4, Bb4, G4, F#4, Eb4, D4)
    const notes = [
      { freq: 293.66, start: 0.0,  dur: 0.75 },
      { freq: 311.13, start: 0.70, dur: 0.65 },
      { freq: 369.99, start: 1.30, dur: 0.90 },
      { freq: 392.00, start: 2.15, dur: 1.15 },
      { freq: 440.00, start: 3.45, dur: 0.95 },
      { freq: 392.00, start: 4.35, dur: 0.75 },
      { freq: 369.99, start: 5.05, dur: 0.85 },
      { freq: 311.13, start: 5.85, dur: 0.75 },
      { freq: 293.66, start: 6.55, dur: 1.60 }
    ];

    const master = ctx.createGain();
    master.gain.value = volume * 0.4;
    master.connect(ctx.destination);

    const now = ctx.currentTime + 0.05;
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const harmonic = ctx.createOscillator();
      const env = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(n.freq * 2, now + n.start);

      const hGain = ctx.createGain();
      hGain.gain.value = 0.15;

      env.gain.setValueAtTime(0.0001, now + n.start);
      env.gain.exponentialRampToValueAtTime(1.0, now + n.start + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(env);
      harmonic.connect(hGain);
      hGain.connect(env);
      env.connect(master);

      osc.start(now + n.start);
      harmonic.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.05);
      harmonic.stop(now + n.start + n.dur + 0.05);
    }

    const closeTimer = setTimeout(() => {
      ctx.close().catch(() => {});
      activeAudioStopper = null;
    }, 8600);

    activeAudioStopper = () => {
      clearTimeout(closeTimer);
      ctx.close().catch(() => {});
      activeAudioStopper = null;
    };
  } catch (e) {
    console.warn("Web Audio chime error:", e);
  }
}

function stopAdhanSound() {
  if (typeof activeAudioStopper === "function") {
    activeAudioStopper();
    activeAudioStopper = null;
  }
}

async function updateBadge() {
  const settings = await loadSettings();
  const actionApi = extApi.action || extApi.browserAction;
  if (!actionApi) return;

  const info = getNextPrayerInfo(settings, Date.now());
  const isAr = settings.language !== "en";
  const prayerLabel = PRAYER_META[info.nextKey] ? (isAr ? PRAYER_META[info.nextKey].ar : PRAYER_META[info.nextKey].en) : info.nextKey;

  const titleText = isAr
    ? `Pray Times! — ${settings.cityName}\nالصلاة القادمة: ${prayerLabel} (${info.nextFormatted})\nالمتبقي: ${formatCountdown(info.remainingMs)}`
    : `Pray Times! — ${settings.cityName}\nNext: ${prayerLabel} (${info.nextFormatted})\nRemaining: ${formatCountdown(info.remainingMs)}`;

  actionApi.setTitle({ title: titleText });

  if (settings.badgeMode === "off") {
    actionApi.setBadgeText({ text: "" });
    return;
  }

  let badgeText = "";
  if (settings.badgeMode === "nextTime") {
    badgeText = info.nextFormatted.replace(/\s*[AP]M|\s*[صم]/gi, "").trim();
  } else {
    badgeText = formatBadgeCountdown(info.remainingMs);
  }

  actionApi.setBadgeBackgroundColor({ color: "#065f46" });
  if (actionApi.setBadgeTextColor) {
    actionApi.setBadgeTextColor({ color: "#ecfdf5" });
  }
  actionApi.setBadgeText({ text: badgeText });
}

async function schedulePrayerAlarms() {
  const settings = await loadSettings();
  const allAlarms = await extApi.alarms.getAll();

  for (const al of allAlarms) {
    if (al.name.startsWith(PRAYER_ALARM_PREFIX) || al.name.startsWith(REMINDER_ALARM_PREFIX)) {
      await extApi.alarms.clear(al.name);
    }
  }

  // Ensure badge tick every 1 minute
  extApi.alarms.create(BADGE_ALARM, { periodInMinutes: 1 });

  const now = Date.now();
  const today = computeDaySchedule(settings, now, 0);
  const tomorrow = computeDaySchedule(settings, now, 1);

  const days = [today, tomorrow];
  const keys = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
  const preMin = Number(settings.preReminderMinutes || 0);

  for (const day of days) {
    for (const key of keys) {
      if (!settings.notifiedPrayers || !settings.notifiedPrayers[key]) continue;
      const ts = Number(day.timestamps[key]);
      if (isNaN(ts)) continue;

      if (ts > now + 2000) {
        extApi.alarms.create(`${PRAYER_ALARM_PREFIX}${key}_${ts}`, { when: ts });
      }

      if (preMin > 0) {
        const remindTs = ts - preMin * 60000;
        if (remindTs > now + 2000) {
          extApi.alarms.create(`${REMINDER_ALARM_PREFIX}${key}_${ts}`, { when: remindTs });
        }
      }
    }
  }

  // Schedule daily refresh shortly after midnight
  extApi.alarms.create(RESCHEDULE_ALARM, { delayInMinutes: 360, periodInMinutes: 360 });
  await updateBadge();
}

async function triggerPrayerNotification(key, isReminder = false) {
  const settings = await loadSettings();
  if (!settings.notificationsEnabled && !settings.adhanSoundEnabled) return;

  const isAr = settings.language !== "en";
  const label = PRAYER_META[key] ? (isAr ? PRAYER_META[key].ar : PRAYER_META[key].en) : key;
  const preMin = Number(settings.preReminderMinutes || 0);

  if (settings.notificationsEnabled) {
    let title, message;
    if (isReminder) {
      title = isAr ? `اقترب وقت ${label}` : `${label} Approaching`;
      message = isAr
        ? `تبقّى ${preMin} دقيقة على موعد ${label} في ${settings.cityName}`
        : `${preMin} minutes remaining until ${label} in ${settings.cityName}`;
    } else {
      title = isAr ? `حان الآن موعد ${label}` : `Time for ${label}`;
      message = isAr
        ? `حان الآن وقت ${label} حسب التوقيت المحلي لمدينة ${settings.cityName}`
        : `It is now time for ${label} in ${settings.cityName}`;
    }

    extApi.notifications.create(`praytimes_${isReminder ? "rem" : "now"}_${key}_${Date.now()}`, {
      type: "basic",
      iconUrl: extApi.runtime.getURL("icons/icon.svg"),
      title,
      message
    });
  }

  if (!isReminder && settings.adhanSoundEnabled && key !== "sunrise") {
    await playAdhanSound(settings);
  }
}

extApi.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === BADGE_ALARM) {
    await updateBadge();
    return;
  }
  if (alarm.name === RESCHEDULE_ALARM) {
    await schedulePrayerAlarms();
    return;
  }
  if (alarm.name.startsWith(PRAYER_ALARM_PREFIX)) {
    const rest = alarm.name.slice(PRAYER_ALARM_PREFIX.length);
    const key = rest.split("_")[0];
    await triggerPrayerNotification(key, false);
    await updateBadge();
    return;
  }
  if (alarm.name.startsWith(REMINDER_ALARM_PREFIX)) {
    const rest = alarm.name.slice(REMINDER_ALARM_PREFIX.length);
    const key = rest.split("_")[0];
    await triggerPrayerNotification(key, true);
    return;
  }
});

extApi.notifications.onClicked.addListener(() => {
  stopAdhanSound();
});

extApi.storage.onChanged.addListener(async (changes, area) => {
  if (area === "local" && changes.settings) {
    await schedulePrayerAlarms();
  }
});

extApi.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return false;
  if (msg.type === "REFRESH_SCHEDULE") {
    schedulePrayerAlarms().then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === "TEST_ADHAN") {
    loadSettings().then(s => playAdhanSound(s)).then(() => sendResponse({ ok: true }));
    return true;
  }
  if (msg.type === "STOP_ADHAN") {
    stopAdhanSound();
    sendResponse({ ok: true });
    return false;
  }
  if (msg.type === "TEST_NOTIFICATION") {
    triggerPrayerNotification("dhuhr", false).then(() => sendResponse({ ok: true }));
    return true;
  }
  return false;
});

extApi.runtime.onInstalled.addListener(() => {
  schedulePrayerAlarms();
});

extApi.runtime.onStartup.addListener(() => {
  schedulePrayerAlarms();
});

// Run immediately when background script loads
schedulePrayerAlarms();
