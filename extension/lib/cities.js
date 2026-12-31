// Built-in offline world & Arab cities database with recommended calculation methods
const BUILTIN_CITIES = [
  // Saudi Arabia
  { name: "مكة المكرمة", nameEn: "Makkah", country: "السعودية", countryEn: "Saudi Arabia", lat: 21.4225, lng: 39.8262, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "المدينة المنورة", nameEn: "Madinah", country: "السعودية", countryEn: "Saudi Arabia", lat: 24.4672, lng: 39.6111, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "الرياض", nameEn: "Riyadh", country: "السعودية", countryEn: "Saudi Arabia", lat: 24.7136, lng: 46.6753, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "جدة", nameEn: "Jeddah", country: "السعودية", countryEn: "Saudi Arabia", lat: 21.5433, lng: 39.1728, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "الدمام", nameEn: "Dammam", country: "السعودية", countryEn: "Saudi Arabia", lat: 26.4207, lng: 50.0888, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "الخبر", nameEn: "Khobar", country: "السعودية", countryEn: "Saudi Arabia", lat: 26.2172, lng: 50.1971, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "أبها", nameEn: "Abha", country: "السعودية", countryEn: "Saudi Arabia", lat: 18.2164, lng: 42.5053, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "تبوك", nameEn: "Tabuk", country: "السعودية", countryEn: "Saudi Arabia", lat: 28.3838, lng: 36.5550, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "بريدة", nameEn: "Buraydah", country: "السعودية", countryEn: "Saudi Arabia", lat: 26.3260, lng: 43.9750, tz: "Asia/Riyadh", method: "Makkah" },
  { name: "الطائف", nameEn: "Taif", country: "السعودية", countryEn: "Saudi Arabia", lat: 21.2703, lng: 40.4158, tz: "Asia/Riyadh", method: "Makkah" },

  // Egypt
  { name: "القاهرة", nameEn: "Cairo", country: "مصر", countryEn: "Egypt", lat: 30.0444, lng: 31.2357, tz: "Africa/Cairo", method: "Egypt" },
  { name: "الإسكندرية", nameEn: "Alexandria", country: "مصر", countryEn: "Egypt", lat: 31.2001, lng: 29.9187, tz: "Africa/Cairo", method: "Egypt" },
  { name: "الجيزة", nameEn: "Giza", country: "مصر", countryEn: "Egypt", lat: 30.0131, lng: 31.2089, tz: "Africa/Cairo", method: "Egypt" },
  { name: "المنصورة", nameEn: "Mansoura", country: "مصر", countryEn: "Egypt", lat: 31.0409, lng: 31.3785, tz: "Africa/Cairo", method: "Egypt" },
  { name: "أسوان", nameEn: "Aswan", country: "مصر", countryEn: "Egypt", lat: 24.0889, lng: 32.8998, tz: "Africa/Cairo", method: "Egypt" },
  { name: "الأقصر", nameEn: "Luxor", country: "مصر", countryEn: "Egypt", lat: 25.6872, lng: 32.6396, tz: "Africa/Cairo", method: "Egypt" },
  { name: "طنطا", nameEn: "Tanta", country: "مصر", countryEn: "Egypt", lat: 30.7865, lng: 31.0004, tz: "Africa/Cairo", method: "Egypt" },
  { name: "أسيوط", nameEn: "Asyut", country: "مصر", countryEn: "Egypt", lat: 27.1810, lng: 31.1837, tz: "Africa/Cairo", method: "Egypt" },

  // UAE, Kuwait, Qatar, Bahrain, Oman
  { name: "دبي", nameEn: "Dubai", country: "الإمارات", countryEn: "UAE", lat: 25.2048, lng: 55.2708, tz: "Asia/Dubai", method: "Makkah" },
  { name: "أبوظبي", nameEn: "Abu Dhabi", country: "الإمارات", countryEn: "UAE", lat: 24.4539, lng: 54.3773, tz: "Asia/Dubai", method: "Makkah" },
  { name: "الشارقة", nameEn: "Sharjah", country: "الإمارات", countryEn: "UAE", lat: 25.3463, lng: 55.4209, tz: "Asia/Dubai", method: "Makkah" },
  { name: "الكويت", nameEn: "Kuwait City", country: "الكويت", countryEn: "Kuwait", lat: 29.3759, lng: 47.9774, tz: "Asia/Kuwait", method: "Makkah" },
  { name: "الدوحة", nameEn: "Doha", country: "قطر", countryEn: "Qatar", lat: 25.2854, lng: 51.5310, tz: "Asia/Qatar", method: "Makkah" },
  { name: "المنامة", nameEn: "Manama", country: "البحرين", countryEn: "Bahrain", lat: 26.2285, lng: 50.5860, tz: "Asia/Bahrain", method: "Makkah" },
  { name: "مسقط", nameEn: "Muscat", country: "عُمان", countryEn: "Oman", lat: 23.5880, lng: 58.3829, tz: "Asia/Muscat", method: "Makkah" },
  { name: "صلالة", nameEn: "Salalah", country: "عُمان", countryEn: "Oman", lat: 17.0151, lng: 54.0924, tz: "Asia/Muscat", method: "Makkah" },

  // Levant & Iraq & Yemen
  { name: "القدس", nameEn: "Jerusalem", country: "فلسطين", countryEn: "Palestine", lat: 31.7683, lng: 35.2137, tz: "Asia/Jerusalem", method: "MWL" },
  { name: "غزة", nameEn: "Gaza", country: "فلسطين", countryEn: "Palestine", lat: 31.5017, lng: 34.4668, tz: "Asia/Gaza", method: "MWL" },
  { name: "رام الله", nameEn: "Ramallah", country: "فلسطين", countryEn: "Palestine", lat: 31.9038, lng: 35.2034, tz: "Asia/Hebron", method: "MWL" },
  { name: "عمّان", nameEn: "Amman", country: "الأردن", countryEn: "Jordan", lat: 31.9454, lng: 35.9284, tz: "Asia/Amman", method: "MWL" },
  { name: "إربد", nameEn: "Irbid", country: "الأردن", countryEn: "Jordan", lat: 32.5568, lng: 35.8469, tz: "Asia/Amman", method: "MWL" },
  { name: "دمشق", nameEn: "Damascus", country: "سوريا", countryEn: "Syria", lat: 33.5138, lng: 36.2765, tz: "Asia/Damascus", method: "MWL" },
  { name: "حلب", nameEn: "Aleppo", country: "سوريا", countryEn: "Syria", lat: 36.2021, lng: 37.1343, tz: "Asia/Damascus", method: "MWL" },
  { name: "بيروت", nameEn: "Beirut", country: "لبنان", countryEn: "Lebanon", lat: 33.8938, lng: 35.5018, tz: "Asia/Beirut", method: "MWL" },
  { name: "بغداد", nameEn: "Baghdad", country: "العراق", countryEn: "Iraq", lat: 33.3152, lng: 44.3661, tz: "Asia/Baghdad", method: "MWL" },
  { name: "البصرة", nameEn: "Basra", country: "العراق", countryEn: "Iraq", lat: 30.5085, lng: 47.7804, tz: "Asia/Baghdad", method: "MWL" },
  { name: "الموصل", nameEn: "Mosul", country: "العراق", countryEn: "Iraq", lat: 36.3350, lng: 43.1189, tz: "Asia/Baghdad", method: "MWL" },
  { name: "أربيل", nameEn: "Erbil", country: "العراق", countryEn: "Iraq", lat: 36.1901, lng: 44.0091, tz: "Asia/Baghdad", method: "MWL" },
  { name: "صنعاء", nameEn: "Sanaa", country: "اليمن", countryEn: "Yemen", lat: 15.3694, lng: 44.1910, tz: "Asia/Aden", method: "Makkah" },
  { name: "عدن", nameEn: "Aden", country: "اليمن", countryEn: "Yemen", lat: 12.7855, lng: 45.0187, tz: "Asia/Aden", method: "Makkah" },

  // North Africa & Sudan
  { name: "الرباط", nameEn: "Rabat", country: "المغرب", countryEn: "Morocco", lat: 34.0209, lng: -6.8416, tz: "Africa/Casablanca", method: "MWL" },
  { name: "الدار البيضاء", nameEn: "Casablanca", country: "المغرب", countryEn: "Morocco", lat: 33.5731, lng: -7.5898, tz: "Africa/Casablanca", method: "MWL" },
  { name: "مراكش", nameEn: "Marrakech", country: "المغرب", countryEn: "Morocco", lat: 31.6295, lng: -7.9811, tz: "Africa/Casablanca", method: "MWL" },
  { name: "طنجة", nameEn: "Tangier", country: "المغرب", countryEn: "Morocco", lat: 35.7595, lng: -5.8340, tz: "Africa/Casablanca", method: "MWL" },
  { name: "الجزائر", nameEn: "Algiers", country: "الجزائر", countryEn: "Algeria", lat: 36.7538, lng: 3.0588, tz: "Africa/Algiers", method: "MWL" },
  { name: "وهران", nameEn: "Oran", country: "الجزائر", countryEn: "Algeria", lat: 35.6971, lng: -0.6308, tz: "Africa/Algiers", method: "MWL" },
  { name: "قسنطينة", nameEn: "Constantine", country: "الجزائر", countryEn: "Algeria", lat: 36.3650, lng: 6.6147, tz: "Africa/Algiers", method: "MWL" },
  { name: "تونس", nameEn: "Tunis", country: "تونس", countryEn: "Tunisia", lat: 36.8065, lng: 10.1815, tz: "Africa/Tunis", method: "MWL" },
  { name: "صفاقس", nameEn: "Sfax", country: "تونس", countryEn: "Tunisia", lat: 34.7406, lng: 10.7603, tz: "Africa/Tunis", method: "MWL" },
  { name: "طرابلس", nameEn: "Tripoli", country: "ليبيا", countryEn: "Libya", lat: 32.8872, lng: 13.1913, tz: "Africa/Tripoli", method: "Egypt" },
  { name: "بنغازي", nameEn: "Benghazi", country: "ليبيا", countryEn: "Libya", lat: 32.1194, lng: 20.0868, tz: "Africa/Tripoli", method: "Egypt" },
  { name: "الخرطوم", nameEn: "Khartoum", country: "السودان", countryEn: "Sudan", lat: 15.5007, lng: 32.5599, tz: "Africa/Khartoum", method: "Egypt" },
  { name: "نواكشوط", nameEn: "Nouakchott", country: "موريتانيا", countryEn: "Mauritania", lat: 18.0735, lng: -15.9582, tz: "Africa/Nouakchott", method: "MWL" },
  { name: "مقديشو", nameEn: "Mogadishu", country: "الصومال", countryEn: "Somalia", lat: 2.0469, lng: 45.3182, tz: "Africa/Mogadishu", method: "MWL" },

  // Turkey & Asia
  { name: "إسطنبول", nameEn: "Istanbul", country: "تركيا", countryEn: "Turkey", lat: 41.0082, lng: 28.9784, tz: "Europe/Istanbul", method: "MWL" },
  { name: "أنقرة", nameEn: "Ankara", country: "تركيا", countryEn: "Turkey", lat: 39.9334, lng: 32.8597, tz: "Europe/Istanbul", method: "MWL" },
  { name: "كراتشي", nameEn: "Karachi", country: "باكستان", countryEn: "Pakistan", lat: 24.8607, lng: 67.0011, tz: "Asia/Karachi", method: "Karachi" },
  { name: "إسلام آباد", nameEn: "Islamabad", country: "باكستان", countryEn: "Pakistan", lat: 33.6844, lng: 73.0479, tz: "Asia/Karachi", method: "Karachi" },
  { name: "لاهور", nameEn: "Lahore", country: "باكستان", countryEn: "Pakistan", lat: 31.5204, lng: 74.3587, tz: "Asia/Karachi", method: "Karachi" },
  { name: "كوالالمبور", nameEn: "Kuala Lumpur", country: "ماليزيا", countryEn: "Malaysia", lat: 3.1390, lng: 101.6869, tz: "Asia/Kuala_Lumpur", method: "Malaysia" },
  { name: "جاكرتا", nameEn: "Jakarta", country: "إندونيسيا", countryEn: "Indonesia", lat: -6.2088, lng: 106.8456, tz: "Asia/Jakarta", method: "Singapore" },
  { name: "سنغافورة", nameEn: "Singapore", country: "سنغافورة", countryEn: "Singapore", lat: 1.3521, lng: 103.8198, tz: "Asia/Singapore", method: "Singapore" },
  { name: "دكا", nameEn: "Dhaka", country: "بنغلاديش", countryEn: "Bangladesh", lat: 23.8103, lng: 90.4125, tz: "Asia/Dhaka", method: "Karachi" },
  { name: "طهران", nameEn: "Tehran", country: "إيران", countryEn: "Iran", lat: 35.6892, lng: 51.3890, tz: "Asia/Tehran", method: "Tehran" },
  { name: "طوكيو", nameEn: "Tokyo", country: "اليابان", countryEn: "Japan", lat: 35.6762, lng: 139.6503, tz: "Asia/Tokyo", method: "MWL" },

  // Europe
  { name: "لندن", nameEn: "London", country: "المملكة المتحدة", countryEn: "United Kingdom", lat: 51.5074, lng: -0.1278, tz: "Europe/London", method: "MWL" },
  { name: "برمنغهام", nameEn: "Birmingham", country: "المملكة المتحدة", countryEn: "United Kingdom", lat: 52.4862, lng: -1.8904, tz: "Europe/London", method: "MWL" },
  { name: "مانشستر", nameEn: "Manchester", country: "المملكة المتحدة", countryEn: "United Kingdom", lat: 53.4808, lng: -2.2426, tz: "Europe/London", method: "MWL" },
  { name: "باريس", nameEn: "Paris", country: "فرنسا", countryEn: "France", lat: 48.8566, lng: 2.3522, tz: "Europe/Paris", method: "France" },
  { name: "مرسيليا", nameEn: "Marseille", country: "فرنسا", countryEn: "France", lat: 43.2965, lng: 5.3698, tz: "Europe/Paris", method: "France" },
  { name: "برلين", nameEn: "Berlin", country: "ألمانيا", countryEn: "Germany", lat: 52.5200, lng: 13.4050, tz: "Europe/Berlin", method: "MWL" },
  { name: "ميونخ", nameEn: "Munich", country: "ألمانيا", countryEn: "Germany", lat: 48.1351, lng: 11.5820, tz: "Europe/Berlin", method: "MWL" },
  { name: "فرانكفورت", nameEn: "Frankfurt", country: "ألمانيا", countryEn: "Germany", lat: 50.1109, lng: 8.6821, tz: "Europe/Berlin", method: "MWL" },
  { name: "مدريد", nameEn: "Madrid", country: "إسبانيا", countryEn: "Spain", lat: 40.4168, lng: -3.7038, tz: "Europe/Madrid", method: "MWL" },
  { name: "روما", nameEn: "Rome", country: "إيطاليا", countryEn: "Italy", lat: 41.9028, lng: 12.4964, tz: "Europe/Rome", method: "MWL" },
  { name: "أمستردام", nameEn: "Amsterdam", country: "هولندا", countryEn: "Netherlands", lat: 52.3676, lng: 4.9041, tz: "Europe/Amsterdam", method: "MWL" },
  { name: "بروكسل", nameEn: "Brussels", country: "بلجيكا", countryEn: "Belgium", lat: 50.8503, lng: 4.3517, tz: "Europe/Brussels", method: "MWL" },
  { name: "فيينا", nameEn: "Vienna", country: "النمسا", countryEn: "Austria", lat: 48.2082, lng: 16.3738, tz: "Europe/Vienna", method: "MWL" },
  { name: "ستوكهولم", nameEn: "Stockholm", country: "السويد", countryEn: "Sweden", lat: 59.3293, lng: 18.0686, tz: "Europe/Stockholm", method: "MWL" },
  { name: "أوسلو", nameEn: "Oslo", country: "النرويج", countryEn: "Norway", lat: 59.9139, lng: 10.7522, tz: "Europe/Oslo", method: "MWL" },
  { name: "موسكو", nameEn: "Moscow", country: "روسيا", countryEn: "Russia", lat: 55.7558, lng: 37.6173, tz: "Europe/Moscow", method: "Russia" },

  // Americas & Australia
  { name: "نيويورك", nameEn: "New York", country: "الولايات المتحدة", countryEn: "USA", lat: 40.7128, lng: -74.0060, tz: "America/New_York", method: "ISNA" },
  { name: "شيكاغو", nameEn: "Chicago", country: "الولايات المتحدة", countryEn: "USA", lat: 41.8781, lng: -87.6298, tz: "America/Chicago", method: "ISNA" },
  { name: "لوس أنجلوس", nameEn: "Los Angeles", country: "الولايات المتحدة", countryEn: "USA", lat: 34.0522, lng: -118.2437, tz: "America/Los_Angeles", method: "ISNA" },
  { name: "هيوستن", nameEn: "Houston", country: "الولايات المتحدة", countryEn: "USA", lat: 29.7604, lng: -95.3698, tz: "America/Chicago", method: "ISNA" },
  { name: "ديربورن", nameEn: "Dearborn", country: "الولايات المتحدة", countryEn: "USA", lat: 42.3223, lng: -83.1763, tz: "America/Detroit", method: "ISNA" },
  { name: "تورونتو", nameEn: "Toronto", country: "كندا", countryEn: "Canada", lat: 43.6532, lng: -79.3832, tz: "America/Toronto", method: "ISNA" },
  { name: "مونتريال", nameEn: "Montreal", country: "كندا", countryEn: "Canada", lat: 45.5017, lng: -73.5673, tz: "America/Toronto", method: "ISNA" },
  { name: "فانكوفر", nameEn: "Vancouver", country: "كندا", countryEn: "Canada", lat: 49.2827, lng: -123.1207, tz: "America/Vancouver", method: "ISNA" },
  { name: "سيدني", nameEn: "Sydney", country: "أستراليا", countryEn: "Australia", lat: -33.8688, lng: 151.2093, tz: "Australia/Sydney", method: "MWL" },
  { name: "ملبورن", nameEn: "Melbourne", country: "أستراليا", countryEn: "Australia", lat: -37.8136, lng: 144.9631, tz: "Australia/Melbourne", method: "MWL" }
];

function searchOfflineCities(query) {
  const q = (query || "").trim().toLowerCase();
  if (!q) return BUILTIN_CITIES.slice(0, 15);
  return BUILTIN_CITIES.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.nameEn.toLowerCase().includes(q) ||
    c.country.toLowerCase().includes(q) ||
    c.countryEn.toLowerCase().includes(q)
  ).slice(0, 20);
}

async function searchOnlineCities(query, lang = "ar") {
  const q = (query || "").trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=${lang}&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Network error");
  const data = await response.json();
  if (!data.results) return [];
  return data.results.map(item => ({
    name: item.name,
    nameEn: item.name,
    country: [item.admin1, item.country].filter(Boolean).join("، "),
    countryEn: item.country || "",
    lat: Number(item.latitude.toFixed(4)),
    lng: Number(item.longitude.toFixed(4)),
    tz: item.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
    method: guessMethodByCountry(item.country_code)
  }));
}

function guessMethodByCountry(countryCode) {
  const cc = (countryCode || "").toUpperCase();
  if (["SA", "AE", "QA", "KW", "BH", "OM", "YE"].includes(cc)) return "Makkah";
  if (["EG", "SD", "LY"].includes(cc)) return "Egypt";
  if (["US", "CA"].includes(cc)) return "ISNA";
  if (["PK", "BD", "IN", "AF"].includes(cc)) return "Karachi";
  if (["MY"].includes(cc)) return "Malaysia";
  if (["SG", "ID", "BN"].includes(cc)) return "Singapore";
  if (["FR"].includes(cc)) return "France";
  if (["RU"].includes(cc)) return "Russia";
  if (["IR"].includes(cc)) return "Tehran";
  return "MWL";
}
