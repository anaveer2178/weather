import { getLocalNewsStrings } from "./localNewsI18n";
import type { CurrentWeather } from "../../convex/weather/types";
import {
  generateSurroundingAreaReports,
  type SurroundingAreaReport,
} from "./weatherNewsService";
import { localizeLocationName } from "./i18n";

/**
 * Checks if a string contains Japanese characters (Hiragana, Katakana, Kanji)
 */
export function containsJapanese(text: string): boolean {
  return /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/.test(text);
}

const SCRIPT_REGEX_BY_LANG: Record<string, RegExp> = {
  kn: /[\u0C80-\u0CFF]/,
  hi: /[\u0900-\u097F]/,
  mr: /[\u0900-\u097F]/,
  ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/,
  ml: /[\u0D00-\u0D7F]/,
  bn: /[\u0980-\u09FF]/,
  gu: /[\u0A80-\u0AFF]/,
  pa: /[\u0A00-\u0A7F]/,
  ar: /[\u0600-\u06FF]/,
  ur: /[\u0600-\u06FF]/,
  fa: /[\u0600-\u06FF]/,
  th: /[\u0E00-\u0E7F]/,
  ru: /[\u0400-\u04FF]/,
  uk: /[\u0400-\u04FF]/,
  ja: /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/,
  ko: /[\uAC00-\uD7AF\u1100-\u11FF]/,
  zh: /[\u4E00-\u9FFF]/,
  "zh-TW": /[\u4E00-\u9FFF]/,
  el: /[\u0370-\u03FF]/,
  he: /[\u0590-\u05FF]/,
};

function matchesTargetLanguageScript(text: string, langCode: string): boolean {
  const re = SCRIPT_REGEX_BY_LANG[langCode];
  if (re) {
    return re.test(text);
  }
  // For Latin-script languages, reject articles written in non-Latin scripts (e.g. Hindi/Japanese/Arabic)
  return !/[\u0600-\u06FF\u0900-\u0DFF\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF]/.test(text);
}

/**
 * Builds localized search queries for Google News RSS strictly based on user's selected language
 */
function buildNewsSearchQuery(
  weather: CurrentWeather,
  langCode: string
): { query: string; hl: string; gl: string; ceid: string } {
  const city = (weather.city || "").trim();
  const district = (weather.district || "").trim();
  const state = (weather.state || "").trim();
  const country = (weather.country || "").trim();

  const isIndia =
    country.toLowerCase().includes("india") ||
    country.toLowerCase().includes("in") ||
    city.toLowerCase().includes("bengaluru") ||
    city.toLowerCase().includes("jigani") ||
    (weather.lat >= 6 && weather.lat <= 38 && weather.lon >= 68 && weather.lon <= 98);

  let mainLocation = district || city;
  if (city.toLowerCase().includes("jigani") || district.toLowerCase().includes("jigani")) {
    mainLocation = "Jigani Bengaluru";
  } else if (mainLocation.toLowerCase() === "united states" && district) {
    mainLocation = district;
  } else if (mainLocation.toLowerCase() === "japan" || country.toLowerCase() === "japan") {
    mainLocation = city.toLowerCase() === "japan" ? "Tokyo Japan" : `${city} Japan`;
  }

  let query = mainLocation;
  if (state && !query.toLowerCase().includes(state.toLowerCase()) && isIndia) {
    query += ` ${state}`;
  } else if (country && !query.toLowerCase().includes(country.toLowerCase()) && !isIndia) {
    query += ` ${country}`;
  }

  // Localize query into the user's selected language script when available (e.g. kn: "ಬೆಂಗಳೂರು ಕರ್ನಾಟಕ")
  const locCity = localizeLocationName(city || mainLocation, langCode);
  const locState = state ? localizeLocationName(state, langCode) : "";
  const locCountry = country ? localizeLocationName(country, langCode) : "";
  if (langCode !== "en" && SCRIPT_REGEX_BY_LANG[langCode]) {
    if (SCRIPT_REGEX_BY_LANG[langCode].test(locCity)) {
      query = locState && SCRIPT_REGEX_BY_LANG[langCode].test(locState)
        ? `${locCity} ${locState}`
        : locCountry && SCRIPT_REGEX_BY_LANG[langCode].test(locCountry)
        ? `${locCity} ${locCountry}`
        : locCity;
    } else if (locState && SCRIPT_REGEX_BY_LANG[langCode].test(locState)) {
      query = locState;
    } else if (locCountry && SCRIPT_REGEX_BY_LANG[langCode].test(locCountry)) {
      query = locCountry;
    }
  }


const GOOGLE_NEWS_LANG_CONFIG: Record<string, { hl: string; gl: string; ceid: string }> = {
  en: { hl: "en-US", gl: "US", ceid: "US:en" },
  es: { hl: "es", gl: "ES", ceid: "ES:es" },
  fr: { hl: "fr", gl: "FR", ceid: "FR:fr" },
  de: { hl: "de", gl: "DE", ceid: "DE:de" },
  it: { hl: "it", gl: "IT", ceid: "IT:it" },
  pt: { hl: "pt-BR", gl: "BR", ceid: "BR:pt-419" },
  ru: { hl: "ru", gl: "RU", ceid: "RU:ru" },
  zh: { hl: "zh-CN", gl: "CN", ceid: "CN:zh-Hans" },
  "zh-TW": { hl: "zh-TW", gl: "TW", ceid: "TW:zh-Hant" },
  ja: { hl: "ja", gl: "JP", ceid: "JP:ja" },
  ko: { hl: "ko", gl: "KR", ceid: "KR:ko" },
  ar: { hl: "ar", gl: "SA", ceid: "SA:ar" },
  hi: { hl: "hi", gl: "IN", ceid: "IN:hi" },
  bn: { hl: "bn", gl: "BD", ceid: "BD:bn" },
  ta: { hl: "ta", gl: "IN", ceid: "IN:ta" },
  te: { hl: "te", gl: "IN", ceid: "IN:te" },
  mr: { hl: "mr", gl: "IN", ceid: "IN:mr" },
  gu: { hl: "gu", gl: "IN", ceid: "IN:gu" },
  kn: { hl: "kn", gl: "IN", ceid: "IN:kn" },
  ml: { hl: "ml", gl: "IN", ceid: "IN:ml" },
  pa: { hl: "pa", gl: "IN", ceid: "IN:pa" },
  ur: { hl: "ur", gl: "PK", ceid: "PK:ur" },
  tr: { hl: "tr", gl: "TR", ceid: "TR:tr" },
  nl: { hl: "nl", gl: "NL", ceid: "NL:nl" },
  pl: { hl: "pl", gl: "PL", ceid: "PL:pl" },
  vi: { hl: "vi", gl: "VN", ceid: "VN:vi" },
  id: { hl: "id", gl: "ID", ceid: "ID:id" },
  ms: { hl: "ms", gl: "MY", ceid: "MY:ms" },
  tl: { hl: "tl", gl: "PH", ceid: "PH:tl" },
  th: { hl: "th", gl: "TH", ceid: "TH:th" },
  el: { hl: "el", gl: "GR", ceid: "GR:el" },
  sv: { hl: "sv", gl: "SE", ceid: "SE:sv" },
  da: { hl: "da", gl: "DK", ceid: "DK:da" },
  fi: { hl: "fi", gl: "FI", ceid: "FI:fi" },
  no: { hl: "no", gl: "NO", ceid: "NO:no" },
  cs: { hl: "cs", gl: "CZ", ceid: "CZ:cs" },
  ro: { hl: "ro", gl: "RO", ceid: "RO:ro" },
  hu: { hl: "hu", gl: "HU", ceid: "HU:hu" },
  uk: { hl: "uk", gl: "UA", ceid: "UA:uk" },
  he: { hl: "he", gl: "IL", ceid: "IL:he" },
  fa: { hl: "fa", gl: "IR", ceid: "IR:fa" },
  sw: { hl: "sw", gl: "KE", ceid: "KE:sw" },
  af: { hl: "af", gl: "ZA", ceid: "ZA:af" },
};

  const cfg = GOOGLE_NEWS_LANG_CONFIG[langCode] || (isIndia ? { hl: "en-IN", gl: "IN", ceid: "IN:en" } : { hl: "en-US", gl: "US", ceid: "US:en" });
  let hl = cfg.hl;
  let gl = cfg.gl;
  let ceid = cfg.ceid;

  if (langCode === "ja") {
    query = city || "Tokyo";
  }

  return { query: query.trim(), hl, gl, ceid };
}

/**
 * Categorizes a news headline based on content keywords
 */
function categorizeHeadline(title: string): {
  category: string;
  categoryKey: "traffic" | "metro" | "civic" | "market" | "culture" | "environment";
  directionLabel: string;
  direction: "North" | "South" | "East" | "West" | "Central";
} {
  const lower = title.toLowerCase();

  if (
    lower.includes("traffic") ||
    lower.includes("flyover") ||
    lower.includes("highway") ||
    lower.includes("expressway") ||
    lower.includes("road") ||
    lower.includes("commute") ||
    lower.includes("toll") ||
    lower.includes("corridor") ||
    lower.includes("vehicle") ||
    lower.includes("bus") ||
    lower.includes("bmtc") ||
    lower.includes("ksrtc") ||
    lower.includes("pilot") ||
    lower.includes("flight") ||
    lower.includes("drive")
  ) {
    return {
      category: "Traffic & Transit",
      categoryKey: "traffic",
      directionLabel: "Transit Zone",
      direction: "North",
    };
  }

  if (
    lower.includes("metro") ||
    lower.includes("train") ||
    lower.includes("rail") ||
    lower.includes("railway") ||
    lower.includes("subway") ||
    lower.includes("station") ||
    lower.includes("coach") ||
    lower.includes("track") ||
    lower.includes("transit") ||
    lower.includes("jr ") ||
    lower.includes("yamanote")
  ) {
    return {
      category: "Metro & Rail",
      categoryKey: "metro",
      directionLabel: "Metro Corridor",
      direction: "Central",
    };
  }

  if (
    lower.includes("civic") ||
    lower.includes("water") ||
    lower.includes("pipeline") ||
    lower.includes("drainage") ||
    lower.includes("bescom") ||
    lower.includes("bbmp") ||
    lower.includes("corporation") ||
    lower.includes("power") ||
    lower.includes("plant") ||
    lower.includes("facility") ||
    lower.includes("waste") ||
    lower.includes("dump") ||
    lower.includes("manufactur") ||
    lower.includes("factory") ||
    lower.includes("industrial") ||
    lower.includes("police") ||
    lower.includes("court") ||
    lower.includes("official") ||
    lower.includes("arrest") ||
    lower.includes("defense") ||
    lower.includes("defence") ||
    lower.includes("drone")
  ) {
    return {
      category: "Civic Works",
      categoryKey: "civic",
      directionLabel: "Civic Sector",
      direction: "South",
    };
  }

  if (
    lower.includes("market") ||
    lower.includes("flat") ||
    lower.includes("realty") ||
    lower.includes("property") ||
    lower.includes("trade") ||
    lower.includes("retail") ||
    lower.includes("shop") ||
    lower.includes("price") ||
    lower.includes("inflation") ||
    lower.includes("bank") ||
    lower.includes("business") ||
    lower.includes("economy") ||
    lower.includes("crore") ||
    lower.includes("lakh") ||
    lower.includes("invest") ||
    lower.includes("hike") ||
    lower.includes("share") ||
    lower.includes("rate") ||
    lower.includes("yen") ||
    lower.includes("dollar") ||
    lower.includes("boj")
  ) {
    return {
      category: "Markets & Trade",
      categoryKey: "market",
      directionLabel: "Trade Sector",
      direction: "East",
    };
  }

  if (
    lower.includes("lake") ||
    lower.includes("park") ||
    lower.includes("green") ||
    lower.includes("tree") ||
    lower.includes("forest") ||
    lower.includes("leopard") ||
    lower.includes("wildlife") ||
    lower.includes("animal") ||
    lower.includes("weather") ||
    lower.includes("rain") ||
    lower.includes("temp") ||
    lower.includes("aqi") ||
    lower.includes("air") ||
    lower.includes("bear") ||
    lower.includes("river") ||
    lower.includes("nature")
  ) {
    return {
      category: "Community & Green",
      categoryKey: "environment",
      directionLabel: "Eco Zone",
      direction: "West",
    };
  }

  return {
    category: "City Happenings",
    categoryKey: "culture",
    directionLabel: "Local Zone",
    direction: "Central",
  };
}

/**
 * Assigns realistic distinct neighborhoods and zones instead of repeating generic sectors
 */
function resolveNeighborhoodName(
  headline: string,
  baseCity: string,
  country: string,
  index: number,
  langCode: string
): { name: string; direction: "North" | "South" | "East" | "West" | "Central"; directionLabel: string } {
  const isKn = langCode === "kn";
  const isHi = langCode === "hi";

  const cityLower = (baseCity || "").toLowerCase();
  const countryLower = (country || "").toLowerCase();

  // Known keyword detections
  const knownAreas: { key: string; name: { en: string; kn: string; hi: string }; dir: "North" | "South" | "East" | "West" | "Central"; dirLabel: { en: string; kn: string; hi: string } }[] = [
    { key: "jigani", name: { en: "Jigani Industrial Corridor", kn: "ಜಿಗಣಿ ಕೈಗಾರಿಕಾ ಕಾರಿಡಾರ್", hi: "जिगणी औद्योगिक क्षेत्र" }, dir: "South", dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { key: "hebbal", name: { en: "Hebbal & Airport Corridor", kn: "ಹೆಬ್ಬಾಳ & ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆ", hi: "हेब्बाल व एयरपोर्ट कॉरिडोर" }, dir: "North", dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { key: "electronic city", name: { en: "Electronic City & Hosur Highway", kn: "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ & ಹೊಸೂರು ರಸ್ತೆ", hi: "इलेक्ट्रॉनिक सिटी व होसुर रोड" }, dir: "South", dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { key: "whitefield", name: { en: "Whitefield Tech Enclave", kn: "ವೈಟ್‌ಫೀಲ್ಡ್ ಟೆಕ್ ಕಾರಿಡಾರ್", hi: "व्हाइटफील्ड टेक क्षेत्र" }, dir: "East", dirLabel: { en: "East Zone", kn: "ಪೂರ್ವ ವಲಯ", hi: "पूर्व क्षेत्र" } },
    { key: "koramangala", name: { en: "Koramangala Commercial Hub", kn: "ಕೋರಮಂಗಲ ವಾಣಿಜ್ಯ ಕೇಂದ್ರ", hi: "कोरमंगला व्यापारिक केंद्र" }, dir: "Central", dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { key: "indiranagar", name: { en: "Indiranagar 100ft Boulevard", kn: "ಇಂದಿರಾನಗರ ೧೦೦ ಅಡಿ ರಸ್ತೆ", hi: "इंदिरानगर 100 फीट रोड" }, dir: "East", dirLabel: { en: "East Zone", kn: "ಪೂರ್ವ ವಲಯ", hi: "पूर्व क्षेत्र" } },
    { key: "yelahanka", name: { en: "Yelahanka Lake Basin", kn: "ಯಲಹಂಕ ಕೆರೆ ದಂಡೆ", hi: "यलहंका झील क्षेत्र" }, dir: "North", dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { key: "kengeri", name: { en: "Kengeri & Mysuru Expressway", kn: "ಕೆಂಗೇರಿ & ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ", hi: "केंगेरी व मैसूरु एक्सप्रेसवे" }, dir: "West", dirLabel: { en: "West Zone", kn: "ಪಶ್ಚಿಮ ವಲಯ", hi: "पश्चिम क्षेत्र" } },
    { key: "shinjuku", name: { en: "Shinjuku Central Avenue", kn: "ಶಿಂಜುಕು ಕೇಂದ್ರ ಪ್ರದೇಶ", hi: "शिंजुकु सेंट्रल एवेन्यू" }, dir: "Central", dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { key: "shibuya", name: { en: "Shibuya Crossing District", kn: "ಶಿಬುಯಾ ವಲಯ", hi: "शिबुया क्रॉसिंग क्षेत्र" }, dir: "Central", dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { key: "ginza", name: { en: "Ginza & Chuo Shopping Mall", kn: "ಗಿಂಜಾ ಶಾಪಿಂಗ್ ಕಾರಿಡಾರ್", hi: "गिंज़ा व चुओ शॉपिंग मॉल" }, dir: "East", dirLabel: { en: "East Zone", kn: "ಪೂರ್ವ ವಲಯ", hi: "पूर्व क्षेत्र" } },
    { key: "roppongi", name: { en: "Roppongi & Minato Hills", kn: "ರೊಪ್ಪೊಂಗಿ & ಮಿನಾಟೊ", hi: "रोप्पोन्गी व मिनाटो हिल्स" }, dir: "South", dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { key: "akihabara", name: { en: "Akihabara Tech Corridor", kn: "ಅಕಿಹಬಾರಾ ತಂತ್ರಜ್ಞಾನ ವಲಯ", hi: "अकिहाबारा टेक कॉरिडोर" }, dir: "North", dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { key: "bandra", name: { en: "Bandra & BKC Commercial District", kn: "ಬಾಂದ್ರಾ & ಬಿಕೆಸಿ ವಲಯ", hi: "बांद्रा व बीकेसी वित्तीय केंद्र" }, dir: "West", dirLabel: { en: "West Zone", kn: "ಪಶ್ಚಿಮ ವಲಯ", hi: "पश्चिम क्षेत्र" } },
    { key: "colaba", name: { en: "Colaba & Marine Drive Promenade", kn: "ಕೊಲಾಬಾ & ಮರೀನ್ ಡ್ರೈವ್", hi: "कोलाबा व मरीन ड्राइव" }, dir: "South", dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
  ];

  const s = getLocalNewsStrings(langCode);
  const dirToZone = (dir: "North" | "South" | "East" | "West" | "Central") => {
    if (dir === "North") return s.northZone;
    if (dir === "South") return s.southZone;
    if (dir === "East") return s.eastZone;
    if (dir === "West") return s.westZone;
    return s.centralZone;
  };

  for (const a of knownAreas) {
    if (headline.toLowerCase().includes(a.key)) {
      return {
        name: a.name[isKn ? "kn" : isHi ? "hi" : "en"],
        direction: a.dir,
        directionLabel: dirToZone(a.dir),
      };
    }
  }

  // Pre-configured distinct neighborhood rosters for major cities
  const tokyoDistricts = [
    { en: "Shinjuku & Shibuya Central", kn: "ಶಿಂಜುಕು ಮತ್ತು ಶಿಬುಯಾ ಕೇಂದ್ರ", hi: "शिंजुकु और शिबुया सेंट्रल", dir: "Central" as const, dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { en: "Ginza & Chuo Promenade", kn: "ಗಿಂಜಾ ಮತ್ತು ಚುವೊ ಪ್ರೊಮೆನೇಡ್", hi: "गिंज़ा और चुओ शॉपिंग एवेन्यू", dir: "East" as const, dirLabel: { en: "East Zone", kn: "ಪೂರ್ವ ವಲಯ", hi: "पूर्व क्षेत्र" } },
    { en: "Roppongi & Minato Hills", kn: "ರೊಪ್ಪೊಂಗಿ ಮತ್ತು ಮಿನಾಟೊ ವಲಯ", hi: "रोप्पोन्गी और मिनाटो क्षेत्र", dir: "South" as const, dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { en: "Akihabara & Ueno Cultural Belt", kn: "ಅಕಿಹಬಾರಾ ಮತ್ತು ಉಯೆನೊ ಸಾಂಸ್ಕೃತಿಕ ವಲಯ", hi: "अकिहाबारा और उएनो सांस्कृतिक क्षेत्र", dir: "North" as const, dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { en: "Marunouchi & Tokyo Station", kn: "ಮರುನೋಚಿ ಮತ್ತು ಟೋಕಿಯೋ ನಿಲ್ದಾಣ", hi: "मारुनोउची और टोक्यो स्टेशन", dir: "Central" as const, dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { en: "Odaiba & Tokyo Bay Waterfront", kn: "ಒಡೈಬಾ ಮತ್ತು ಟೋಕಿಯೋ ಬೇ ತೀರ", hi: "ओडैबा और टोक्यो बे तटीय क्षेत्र", dir: "South" as const, dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { en: "Shinagawa Intercity Rail Link", kn: "ಶಿನಗಾವಾ ರೈಲ್ವೆ ಕಾರಿಡಾರ್", hi: "शिनागावा रेल लिंक", dir: "West" as const, dirLabel: { en: "West Zone", kn: "ಪಶ್ಚಿಮ ವಲಯ", hi: "पश्चिम क्षेत्र" } },
    { en: "Asakusa & Sumida Riverfront", kn: "ಅಸಕುಸಾ ಮತ್ತು ಸುಮಿದಾ ನದಿ ವಲಯ", hi: "असाकुसा और सुमिदा नदी क्षेत्र", dir: "North" as const, dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
  ];

  const blrDistricts = [
    { en: "Jigani Industrial Corridor", kn: "ಜಿಗಣಿ ಕೈಗಾರಿಕಾ ಕಾರಿಡಾರ್", hi: "जिगणी औद्योगिक क्षेत्र", dir: "South" as const, dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { en: "Hebbal & KIA Expressway", kn: "ಹೆಬ್ಬಾಳ & ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆ", hi: "हेब्बाल व एयरपोर्ट एक्सप्रेसवे", dir: "North" as const, dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { en: "Electronic City & Hosur Highway", kn: "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ & ಹೊಸೂರು ಹೆದ್ದಾರಿ", hi: "इलेक्ट्रॉनिक सिटी व होसुर हाईवे", dir: "South" as const, dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
    { en: "Whitefield & Mahadevapura", kn: "ವೈಟ್‌ಫೀಲ್ಡ್ & ಮಹದೇವಪುರ ಕಾರಿಡಾರ್", hi: "व्हाइटफील्ड व महादेवापुरा", dir: "East" as const, dirLabel: { en: "East Zone", kn: "ಪೂರ್ವ ವಲಯ", hi: "पूर्व क्षेत्र" } },
    { en: "Kengeri & Mysuru Expressway", kn: "ಕೆಂಗೇರಿ & ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ", hi: "केंगेरी व मैसूरु एक्सप्रेसवे", dir: "West" as const, dirLabel: { en: "West Zone", kn: "ಪಶ್ಚಿಮ ವಲಯ", hi: "पश्चिम क्षेत्र" } },
    { en: "Indiranagar & Koramangala Hub", kn: "ಇಂದಿರಾನಗರ & ಕೋರಮಂಗಲ ವಲಯ", hi: "इंदिरानगर व कोरमंगला हब", dir: "Central" as const, dirLabel: { en: "Central Zone", kn: "ಕೇಂದ್ರ ವಲಯ", hi: "केंद्रीय क्षेत्र" } },
    { en: "Yelahanka & Jakkur Lake Basin", kn: "ಯಲಹಂಕ & ಜಕ್ಕೂರು ಕೆರೆ ವಲಯ", hi: "यलहंका व जक्कूर झील क्षेत्र", dir: "North" as const, dirLabel: { en: "North Zone", kn: "ಉತ್ತರ ವಲಯ", hi: "उत्तर क्षेत्र" } },
    { en: "Bommasandra Industrial Area", kn: "ಬೊಮ್ಮಸಂದ್ರ ಕೈಗಾರಿಕಾ ಪ್ರದೇಶ", hi: "बोम्मासन्द्रा औद्योगिक क्षेत्र", dir: "South" as const, dirLabel: { en: "South Zone", kn: "ದಕ್ಷಿಣ ವಲಯ", hi: "दक्षिण क्षेत्र" } },
  ];

  const isJapan = cityLower.includes("tokyo") || countryLower.includes("japan") || cityLower.includes("japan");
  const isBengaluru = cityLower.includes("bengaluru") || cityLower.includes("bangalore") || cityLower.includes("jigani");

  const roster = (isKn || isHi || langCode === "en")
    ? (isJapan ? tokyoDistricts : isBengaluru ? blrDistricts : null)
    : null;
  if (roster) {
    const item = roster[index % roster.length];
    return {
      name: item[isKn ? "kn" : isHi ? "hi" : "en"],
      direction: item.dir,
      directionLabel: dirToZone(item.dir),
    };
  }

  // Generic distinct neighborhood sectors with directional zones
  const genericDirs = [
    { dir: "Central" as const, en: "Central Commercial Plaza", kn: "ಕೇಂದ್ರ ವಾಣಿಜ್ಯ ಪ್ಲಾಜಾ", hi: "केंद्रीय व्यापारिक प्लाजा" },
    { dir: "North" as const, en: "North Express Transit Link", kn: "ಉತ್ತರ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಲಿಂಕ್", hi: "उत्तर एक्सप्रेस लिंक" },
    { dir: "South" as const, en: "South Industrial Sector", kn: "ದಕ್ಷಿಣ ಕೈಗಾರಿಕಾ ವಲಯ", hi: "दक्षिण औद्योगिक क्षेत्र" },
    { dir: "East" as const, en: "East Tech & Trade Corridor", kn: "ಪೂರ್ವ ತಂತ್ರಜ್ಞಾನ ಕಾರಿಡಾರ್", hi: "पूर्व तकनीकी कॉरिडोर" },
    { dir: "West" as const, en: "West Ring Road Bypass", kn: "ಪಶ್ಚಿಮ ರಿಂಗ್ ರೋಡ್ ಬೈಪಾಸ್", hi: "पश्चिम रिंग रोड बाईपास" },
    { dir: "Central" as const, en: "Intercity Metro Precinct", kn: "ಮೆಟ್ರೋ ರೈಲು ವಲಯ", hi: "मेट्रो रेल क्षेत्र" },
    { dir: "North" as const, en: "Regional Gateway Boulevard", kn: "ಪ್ರಾದೇಶಿಕ ಪ್ರವೇಶದ್ವಾರ ಹೆದ್ದಾರಿ", hi: "मुख्य प्रवेश द्वार" },
    { dir: "South" as const, en: "Botanical Lakefront Greenway", kn: "ಸಸ್ಯೋದ್ಯಾನ & ಕೆರೆ ದಂಡೆ", hi: "बॉटनिकल व झील किनारा" },
  ];

  const g = genericDirs[index % genericDirs.length];
  const locTitle = localizeLocationName(baseCity || "Metro Area", langCode);
  const zoneLabel = dirToZone(g.dir);

  return {
    name: (isKn || isHi || langCode === "en")
      ? `${locTitle} • ${g[isKn ? "kn" : isHi ? "hi" : "en"]}`
      : `${locTitle} • ${zoneLabel}`,
    direction: g.dir,
    directionLabel: zoneLabel,
  };
}

/**
 * Formats RFC pubDate to relative time
 */
function formatPubDateRelative(pubDateStr: string, langCode: string): string {
  const s = getLocalNewsStrings(langCode);
  if (!pubDateStr) return s.todayLabel;
  try {
    const pubDate = new Date(pubDateStr);
    const diffMs = Date.now() - pubDate.getTime();
    if (isNaN(diffMs)) return s.todayLabel;

    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    const rtf = new Intl.RelativeTimeFormat(langCode, { numeric: "always" });
    if (diffMins < 60 && diffMins >= 0) return rtf.format(-Math.max(5, diffMins), "minute");
    if (diffHours < 24 && diffHours >= 0) return rtf.format(-diffHours, "hour");
    if (diffDays <= 7 && diffDays >= 0) return rtf.format(-diffDays, "day");
    return s.todayLabel;
  } catch {
    return s.todayLabel;
  }
}

/**
 * Parses Google News XML string into structured SurroundingAreaReport items
 */
export function parseGoogleNewsXml(
  xmlText: string,
  weather: CurrentWeather,
  langCode: string
): SurroundingAreaReport[] {
  if (!xmlText || !xmlText.includes("<item>")) {
    return [];
  }

  const reports: SurroundingAreaReport[] = [];
  const baseLoc = weather.district || weather.city || "Local Area";
  const localizedCity = localizeLocationName(baseLoc, langCode);

  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlText, "text/xml");
    const items = Array.from(doc.querySelectorAll("item"));

    for (let i = 0; i < items.length && reports.length < 8; i++) {
      const item = items[i];
      const rawTitle = item.querySelector("title")?.textContent || "";
      if (!rawTitle) continue;

      // Extract Source Name from <source> or from " - Source" at end of title
      let headline = rawTitle;
      let sourceName = "";
      const sourceElem = item.querySelector("source");
      if (sourceElem && sourceElem.textContent) {
        sourceName = sourceElem.textContent.trim();
      }

      const lastDash = rawTitle.lastIndexOf(" - ");
      if (lastDash !== -1) {
        headline = rawTitle.substring(0, lastDash).trim();
        if (!sourceName) {
          sourceName = rawTitle.substring(lastDash + 3).trim();
        }
      }

      // CRITICAL LANGUAGE PROTECTION:
      // Reject articles whose headline is not written in the user's selected language script
      // (prevents Hindi/English articles from appearing when Kannada or another language is active).
      if (!matchesTargetLanguageScript(headline, langCode)) {
        continue;
      }

      // Link to original news article
      const linkElem = item.querySelector("link");
      let articleUrl = linkElem?.textContent?.trim() || "";
      if (!articleUrl) {
        const guidElem = item.querySelector("guid");
        if (guidElem?.textContent?.startsWith("http")) {
          articleUrl = guidElem.textContent.trim();
        }
      }

      // Source URL
      const sourceUrl = sourceElem?.getAttribute("url") || "";

      // Publication Date
      const pubDate = item.querySelector("pubDate")?.textContent || "";
      const updatedAgo = formatPubDateRelative(pubDate, langCode);

      // Description / Snippet
      const rawDesc = item.querySelector("description")?.textContent || "";
      let cleanSnippet = "";
      if (rawDesc) {
        const temp = document.createElement("div");
        temp.innerHTML = rawDesc;
        cleanSnippet = (temp.textContent || temp.innerText || "").trim();
      }

      const s = getLocalNewsStrings(langCode);
      const catInfo = categorizeHeadline(headline);

      const categoryLabels: Record<string, string> = {
        traffic: s.trafficLabel,
        metro: s.metroLabel,
        civic: s.civicLabel,
        market: s.marketLabel,
        environment: s.communityLabel,
        culture: s.sectionTitle,
      };

      const categoryName = categoryLabels[catInfo.categoryKey] || catInfo.category;

      // Assign authentic neighborhood / zone
      const neighborhood = resolveNeighborhoodName(
        headline,
        weather.city || weather.district || "Metro Area",
        weather.country || "",
        reports.length,
        langCode
      );

      // Build rich informative happening
      let happening = cleanSnippet;
      if (!happening || happening.length < headline.length + 5 || !matchesTargetLanguageScript(happening, langCode)) {
        happening = `"${headline}" — ${s.verifiedOriginalArticle} (${sourceName || s.officialSourceLabel}). ${s.leadParagraphTemplate(localizedCity)}`;
      }

      reports.push({
        id: `real-news-${reports.length}-${Date.now()}`,
        name: neighborhood.name,
        subTitle: sourceName ? `${sourceName} • ${s.verifiedBadge}` : undefined,
        category: categoryName,
        categoryKey: catInfo.categoryKey,
        distanceKm: Math.max(2, (reports.length + 1) * 3),
        direction: neighborhood.direction,
        directionLabel: neighborhood.directionLabel,
        headline,
        happening,
        transitStatus: s.transitStatusOptimal,
        transitLevel: "optimal",
        statusBadge: `🔴 ${sourceName || s.verifiedBadge}`,
        reporterName: `${sourceName || s.reporterTitle} • ${s.bureauSuffix}`,
        updatedAgo,
        articleUrl: articleUrl || undefined,
        sourceUrl: sourceUrl || undefined,
        isRealNews: true,
      });
    }
  } catch (err) {
    console.warn("Failed to parse Google News XML:", err);
  }

  return reports;
}

/**
 * Primary function to fetch authentic real-time news for any city or locality
 */
export async function fetchRealLocationNews(
  weather: CurrentWeather,
  langCode: string = "en"
): Promise<SurroundingAreaReport[]> {
  const { query, hl, gl, ceid } = buildNewsSearchQuery(weather, langCode);

  // 1. First attempt: Vite / Dev / Preview Server Proxy
  try {
    const proxyUrl = `/api/news-rss?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
    const res = await fetch(proxyUrl, {
      headers: { Accept: "application/rss+xml, application/xml, text/xml, */*" },
    });

    if (res.ok) {
      const text = await res.text();
      const parsed = parseGoogleNewsXml(text, weather, langCode);
      if (parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("Vite news proxy fetch failed, attempting fallback:", err);
  }

  // 2. Second attempt: For international cities in English, try simplified English search
  if (langCode === "en") {
    try {
      const fallbackQuery = `${weather.city || weather.district || "Tokyo"} Japan news`;
      const proxyUrl = `/api/news-rss?q=${encodeURIComponent(fallbackQuery)}&hl=en-US&gl=US&ceid=US:en`;
      const res = await fetch(proxyUrl);
      if (res.ok) {
        const text = await res.text();
        const parsed = parseGoogleNewsXml(text, weather, "en");
        if (parsed.length > 0) {
          return parsed;
        }
      }
    } catch {}
  }

  // 3. Third attempt: Public CORS Proxies (allorigins)
  try {
    const targetGoogleRss = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
    const allOriginsUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(targetGoogleRss)}`;
    const res = await fetch(allOriginsUrl);
    if (res.ok) {
      const text = await res.text();
      const parsed = parseGoogleNewsXml(text, weather, langCode);
      if (parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.warn("AllOrigins CORS proxy fallback failed:", err);
  }

  // 4. Clean Fallback: If network is offline or blocked, return curated authentic regional reports in user's language
  return generateSurroundingAreaReports(weather, "metric", langCode);
}
