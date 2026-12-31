# PrayTime & Pray Times! Dark (Firefox Extension)

[![MIT License][license-image]][license] [![NPM version][npm-version-image]][npm-url]

A JavaScript library for calculating prayer times, accompanied by **Pray Times! Dark** — a modern dark-themed Mozilla Firefox extension (Manifest V3) featuring worldwide city search, live countdowns, Hijri/Gregorian dates, toolbar badge, desktop notifications, and customizable Adhan audio.

## Firefox Extension (`extension/`)

### Features
- **Modern Dark UI:** Sleek popup showing daily prayer times, next prayer progress bar, live countdown, Hijri & Gregorian dates, and a full monthly timetable view.
- **Flexible City Selection:**
  - Built-in offline database of major Arab & world cities with auto-matched calculation methods.
  - Instant online search across cities worldwide (Arabic & English).
  - One-click GPS geolocation & manual coordinates entry.
- **Notifications & Adhan Audio:**
  - Toolbar badge countdown or next prayer time.
  - Per-prayer notification toggles & optional pre-prayer reminders (5–30 min).
  - Built-in spiritual chime (offline via Web Audio API) + custom MP3/OGG Adhan upload support.
- **Full Calculation Control:** Umm al-Qura (Makkah), MWL, Egypt, ISNA, Karachi, Malaysia, Singapore, France, Russia, Tehran, Jafari, Asr juristic method (Standard / Hanafi), high-latitude adjustments, and manual minute tuning.

### Installation (Temporary / Developer Load in Firefox)
1. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `extension/manifest.json` (or `praytimes-dark-firefox.zip`).

## Core Library Resources

- [PrayTimes.org](https://praytimes.org)
- [User Manual](https://praytimes.org/manual)
- [Documentation](https://praytimes.org/docs/)
- [Changelog](https://praytimes.org/docs/changelog)

## License

PrayTime is distributable under the terms of the [MIT license](LICENSE).


[license-image]: https://img.shields.io/badge/license-MIT-blue.svg
[license]: LICENSE

[npm-url]: https://npmjs.org/package/praytime
[npm-version-image]: https://badge.fury.io/js/praytime.svg
