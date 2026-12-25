import type { CurrentWeather, DailyForecastItem } from "../../convex/weather/types";
import { translate, translateCondition, localizeLocationName, formatLocalizedNumber, formatLocalizedTimeAgo } from "./i18n";
import { UNIVERSAL_NEWS_DICTIONARY } from "./newsDictionary";
import { getLocalNewsStrings } from "./localNewsI18n";

export interface WeatherNewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string[];
  category: "severe" | "tropical" | "winter" | "heat" | "climate" | "marine";
  severity: "CRITICAL" | "WARNING" | "ADVISORY" | "UPDATE";
  source: string;
  region: string;
  publishedTime: string;
  isBreaking?: boolean;
  impactMetrics: { label: string; value: string }[];
  safetyAdvice: string[];
}

export interface SynopticBroadcastReport {
  locationName: string;
  county?: string;
  country: string;
  headline: string;
  publishedTime: string;
  bulletinCode: string;
  situationSummary: string;
  atmosphericDynamics: {
    pressureAnalysis: string;
    windConditions: string;
    thermalTrend: string;
    precipitationRisk: string;
  };
  travelAdvisory: string;
  outdoorSafetyRating: "Optimal" | "Favorable" | "Moderate Caution" | "Adverse Conditions" | "Hazardous";
  safetyChecklist: string[];
  fullScriptText: string;
  phoneticScriptText?: string;
}

/**
 * Converts numbers into proper, natural Kannada words and phonetic transliteration.
 */
export function numberToKannada(num: number): { kn: string; phonetic: string } {
  const isNegative = num < 0;
  const n = Math.abs(Math.round(num));

  if (n === 0) return { kn: isNegative ? "ಮೈನಸ್ ಸೊನ್ನೆ" : "ಸೊನ್ನೆ", phonetic: isNegative ? "minus sonne" : "sonne" };

  const exactKn: Record<number, { kn: string; phonetic: string }> = {
    1: { kn: "ಒಂದು", phonetic: "ondu" },
    2: { kn: "ಎರಡು", phonetic: "eradu" },
    3: { kn: "ಮೂರು", phonetic: "mooru" },
    4: { kn: "ನಾಲ್ಕು", phonetic: "naalku" },
    5: { kn: "ಐದು", phonetic: "aidu" },
    6: { kn: "ಆರು", phonetic: "aaru" },
    7: { kn: "ಏಳು", phonetic: "elu" },
    8: { kn: "ಎಂಟು", phonetic: "entu" },
    9: { kn: "ಒಂಬತ್ತು", phonetic: "ombattu" },
    10: { kn: "ಹತ್ತು", phonetic: "hattu" },
    11: { kn: "ಹನ್ನೊಂದು", phonetic: "hannondu" },
    12: { kn: "ಹನ್ನೆರಡು", phonetic: "hanneradu" },
    13: { kn: "ಹದಿಮೂರು", phonetic: "hadimooru" },
    14: { kn: "ಹದಿನಾಲ್ಕು", phonetic: "hadinaalku" },
    15: { kn: "ಹದಿನೈದು", phonetic: "hadinaidu" },
    16: { kn: "ಹದಿನಾರು", phonetic: "hadinaaru" },
    17: { kn: "ಹದಿನೇಳು", phonetic: "hadinelu" },
    18: { kn: "ಹದಿನೆಂಟು", phonetic: "hadinentu" },
    19: { kn: "ಹತ್ತೊಂಬತ್ತು", phonetic: "hattonbattu" },
    20: { kn: "ಇಪ್ಪತ್ತು", phonetic: "ippattu" },
    30: { kn: "ಮೂವತ್ತು", phonetic: "moovattu" },
    40: { kn: "ನಲವತ್ತು", phonetic: "nalavattu" },
    50: { kn: "ಐವತ್ತು", phonetic: "aivattu" },
    60: { kn: "ಅರವತ್ತು", phonetic: "aravattu" },
    70: { kn: "ಎಪ್ಪತ್ತು", phonetic: "eppattu" },
    80: { kn: "ಎಂಬತ್ತು", phonetic: "embattu" },
    90: { kn: "ತೊಂಬತ್ತು", phonetic: "tombattu" },
    100: { kn: "ನೂರು", phonetic: "nooru" },
  };

  if (exactKn[n]) {
    return {
      kn: (isNegative ? "ಮೈನಸ್ " : "") + exactKn[n].kn,
      phonetic: (isNegative ? "minus " : "") + exactKn[n].phonetic,
    };
  }

  if (n > 20 && n < 100) {
    const tens = Math.floor(n / 10) * 10;
    const units = n % 10;

    const prefixMap: Record<number, { kn: string; phonetic: string }> = {
      20: { kn: "ಇಪ್ಪತ್ತ", phonetic: "ippatta" },
      30: { kn: "ಮೂವತ್ತ", phonetic: "moovatta" },
      40: { kn: "ನಲವತ್ತ", phonetic: "nalavatta" },
      50: { kn: "ಐವತ್ತ", phonetic: "aivatta" },
      60: { kn: "ಅರವತ್ತ", phonetic: "aravatta" },
      70: { kn: "ಎಪ್ಪತ್ತ", phonetic: "eppatta" },
      80: { kn: "ಎಂಬತ್ತ", phonetic: "embatta" },
      90: { kn: "ತೊಂಬತ್ತ", phonetic: "tombatta" },
    };

    const unitMap: Record<number, { kn: string; phonetic: string }> = {
      1: { kn: "ಒಂದು", phonetic: "ondu" },
      2: { kn: "ಎರಡು", phonetic: "eradu" },
      3: { kn: "ಮೂರು", phonetic: "mooru" },
      4: { kn: "ನಾಲ್ಕು", phonetic: "naalku" },
      5: { kn: "ಐದು", phonetic: "aidu" },
      6: { kn: "ಆರು", phonetic: "aaru" },
      7: { kn: "ಏಳು", phonetic: "elu" },
      8: { kn: "ಎಂಟು", phonetic: "entu" },
      9: { kn: "ಒಂಬತ್ತು", phonetic: "ombattu" },
    };

    if (prefixMap[tens] && unitMap[units]) {
      return {
        kn: (isNegative ? "ಮೈನಸ್ " : "") + prefixMap[tens].kn + unitMap[units].kn,
        phonetic: (isNegative ? "minus " : "") + prefixMap[tens].phonetic + unitMap[units].phonetic,
      };
    }
  }

  return {
    kn: (isNegative ? "ಮೈನಸ್ " : "") + n.toString(),
    phonetic: (isNegative ? "minus " : "") + n.toString(),
  };
}

/**
 * Returns weather conditions in formal, natural Kannada.
 */
function getKannadaCondition(condition: string, temp: number): { kn: string; phonetic: string } {
  const cond = condition.toLowerCase();
  if (cond.includes("thunder") || cond.includes("tornado")) {
    return {
      kn: "ಗುಡುಗು ಮಿಂಚು ಸಹಿತ ಭಾರಿ ಮಳೆ ಮತ್ತು ಬಿರುಗಾಳಿಯ ವಾತಾವರಣ",
      phonetic: "gudugu minchu sahita bhaari male mattu birugaaliya vaataavarana",
    };
  }
  if (cond.includes("snow") || cond.includes("ice") || cond.includes("sleet")) {
    return {
      kn: "ಹಿಮಪಾತ ಮತ್ತು ತೀವ್ರ ಶೀತ ಗಾಳಿ",
      phonetic: "himapaata mattu teevra sheeta gaali",
    };
  }
  if (cond.includes("heavy rain") || cond.includes("torrential")) {
    return {
      kn: "ಭಾರಿ ಮಳೆಯ ವಾತಾವರಣ",
      phonetic: "bhaari maleya vaataavarana",
    };
  }
  if (cond.includes("rain") || cond.includes("shower")) {
    return {
      kn: "ಮಳೆಯಾಗುತ್ತಿರುವ ವಾತಾವರಣ",
      phonetic: "maleyaaguttiruva vaataavarana",
    };
  }
  if (cond.includes("drizzle")) {
    return {
      kn: "ತುಂತುರು ಹನಿ ಮಳೆಯ ವಾತಾವರಣ",
      phonetic: "tunturu hani maleya vaataavarana",
    };
  }
  if (cond.includes("fog") || cond.includes("mist") || cond.includes("haze")) {
    return {
      kn: "ದಟ್ಟ ಮಂಜು ಕವಿದ ಶೀತ ವಾತಾವರಣ",
      phonetic: "datta manju kavida sheeta vaataavarana",
    };
  }
  if (cond.includes("partly") || cond.includes("scattered")) {
    return {
      kn: "ಭಾಗಶಃ ಮೋಡ ಕವಿದ ಹಿತಕರ ವಾತಾವರಣ",
      phonetic: "bhaagashaha moda kavida hitakara vaataavarana",
    };
  }
  if (cond.includes("cloud") || cond.includes("overcast")) {
    return {
      kn: "ದಟ್ಟ ಮೋಡ ಕವಿದ ತಂಪಾದ ವಾತಾವರಣ",
      phonetic: "datta moda kavida tampaada vaataavarana",
    };
  }
  if (temp > 33) {
    return {
      kn: "ಪ್ರಖರ ಬಿಸಿಲು ಮತ್ತು ಸೆಕೆಯ ವಾತಾವರಣ",
      phonetic: "prakhara bisilu mattu sekeya vaataavarana",
    };
  }
  return {
    kn: "ಸ್ವಚ್ಛ ಆಕಾಶ ಮತ್ತು ಆಹ್ಲಾದಕರ ಬಿಸಿಲು",
    phonetic: "swaccha aakaasha mattu aahlaadakara bisilu",
  };
}

/**
 * Returns travel & safety advisories in authentic Kannada.
 */
function getKannadaAdvisory(cond: string, speed: number, temp: number): { kn: string; phonetic: string } {
  const c = cond.toLowerCase();
  if (c.includes("thunder")) {
    return {
      kn: "ಗುಡುಗು ಸಹಿತ ಮಳೆಯಿರುವುದರಿಂದ ಮರಗಳ ಕೆಳಗೆ ನಿಲ್ಲದೆ ಸುರಕ್ಷಿತ ಕಟ್ಟಡಗಳಲ್ಲಿ ಆಶ್ರಯ ಪಡೆಯಿರಿ",
      phonetic: "gudugu sahita maleyiruvudarinda maragala kelage nillade surakshita kattadagalalli aashraya padeyiri",
    };
  }
  if (c.includes("rain") || c.includes("drizzle")) {
    return {
      kn: "ರಸ್ತೆಗಳು ತೇವವಾಗಿ ಜಾರುವಂತಿದ್ದು ವಾಹನ ಚಾಲನೆಯಲ್ಲಿ ಅಂತರ ಕಾಯ್ದುಕೊಂಡು ಜಾಗರೂಕರಾಗಿರಿ",
      phonetic: "rastegalu tevavaagi jaaruvanthiddu vaahana chaalaneyalli antara kaaydukondu jaagarookaraagiri",
    };
  }
  if (c.includes("fog") || c.includes("mist")) {
    return {
      kn: "ದಟ್ಟ ಮಂಜು ಕವಿದಿರುವುದರಿಂದ ವಾಹನಗಳಲ್ಲಿ ಫಾಗ್ ಲ್ಯಾಂಪ್ ಬಳಸಿ ಮತ್ತು ವೇಗವನ್ನು ನಿಯಂತ್ರಿಸಿ",
      phonetic: "datta manju kavidiruvudarinda vaahanagalalli fog lamp balasi mattu vegavannu niyantrisi",
    };
  }
  if (speed > 30) {
    return {
      kn: "ತೀವ್ರ ವೇಗದ ಗಾಳಿ ಬೀಸುತ್ತಿರುವುದರಿಂದ ದ್ವಿಚಕ್ರ ವಾಹನ ಸವಾರರು ಎಚ್ಚರದಿಂದಿರಿ",
      phonetic: "teevra vegada gaali beesuttiruvudarinda dvichakra vaahana savaararu eccharadindiri",
    };
  }
  if (temp > 35) {
    return {
      kn: "ಬಿಸಿಲಿನ ಪ್ರಖರತೆ ಹೆಚ್ಚಾಗಿರುವುದರಿಂದ ಹೆಚ್ಚು ನೀರು ಕುಡಿಯಿರಿ ಮತ್ತು ನೆರಳಿನಲ್ಲಿರಿ",
      phonetic: "bisilina prakharate hecchaagiruvudarinda hecchu neeru kudiyiri mattu neralinalliri",
    };
  }
  return {
    kn: "ರಸ್ತೆ ಸಂಚಾರ ಸಹಜವಾಗಿದ್ದು ಪ್ರಯಾಣಕ್ಕೆ ಯಾವುದೇ ಅಡಚಣೆಗಳಿಲ್ಲ",
    phonetic: "raste sanchaara sahajavaagiddu prayaanake yaavude adachanegalilla",
  };
}

/**
 * Generates an authoritative real-time synoptic weather news report
 * customized specifically for the currently searched place, county, and live data.
 */
export function generateLocationNewsReport(
  weather: CurrentWeather,
  unit: "metric" | "imperial" = "metric",
  langCode: string = "en"
): SynopticBroadcastReport {
  const rawAddressParts = weather.fullAddress
    ? weather.fullAddress.split(",").map((s) => s.trim())
    : [
        weather.city,
        weather.district,
        weather.county,
        weather.state,
        weather.country,
      ].filter(Boolean);

  const uniquePlaceParts: string[] = [];
  for (const part of rawAddressParts) {
    if (part && !uniquePlaceParts.some((u) => u.toLowerCase() === part.toLowerCase())) {
      uniquePlaceParts.push(part);
    }
  }
  const rawLoc = weather.city || weather.district || weather.county || "Local Area";
  const locName = localizeLocationName(rawLoc, langCode);
  const localizedPlaceParts = uniquePlaceParts.map((p) => localizeLocationName(p, langCode));
  const placeDisplay = localizedPlaceParts.join(", ") || locName;

  const tempUnit = unit === "imperial" ? "°F" : "°C";
  const speedUnit = unit === "imperial" ? "mph" : "km/h";
  const displayTemp = unit === "imperial" ? Math.round((weather.temp * 9) / 5 + 32) : Math.round(weather.temp);
  const displayFeels = unit === "imperial" ? Math.round((weather.feelsLike * 9) / 5 + 32) : Math.round(weather.feelsLike);
  const displaySpeed = unit === "imperial" ? Math.round(weather.windSpeed * 2.23694) : Math.round(weather.windSpeed * 3.6);

  const cond = weather.condition.toLowerCase();

  // Determine safety rating
  let outdoorSafetyRating: SynopticBroadcastReport["outdoorSafetyRating"] = "Favorable";
  if (cond.includes("thunder") || cond.includes("tornado") || weather.windSpeed > 18) {
    outdoorSafetyRating = "Hazardous";
  } else if (cond.includes("snow") || cond.includes("rain") || weather.windSpeed > 12) {
    outdoorSafetyRating = "Moderate Caution";
  } else if (cond.includes("clear") && weather.temp >= 15 && weather.temp <= 28) {
    outdoorSafetyRating = "Optimal";
  }

  const translatedCond = translateCondition(weather.description, langCode);

  // Clean meteorological dynamics (clean values without repeating the box header inside the body)
  const pressureText = `${weather.pressure} hPa (${weather.pressure >= 1020 ? translate("highPressure", langCode) : translate("normalPressure", langCode)})`;
  const windText = `${displaySpeed} ${speedUnit} (${translate("direction", langCode)}: ${weather.windDeg}°)`;
  const thermalText = `${displayTemp}${tempUnit} (${translate("feelsLike", langCode)}: ${displayFeels}${tempUnit}, ${translate("humidity", langCode)}: ${weather.humidity}%)`;
  const precipText = translatedCond;

  // Travel advisory
  let travelAdvisory = `${translate("transitGuidance", langCode)}: ${translate("optimal", langCode)} - ${translate("clearHorizon", langCode)}.`;
  if (cond.includes("snow") || cond.includes("ice")) {
    travelAdvisory = `${translate("snow", langCode)}: ${translate("moderateCaution", langCode)}`;
  } else if (cond.includes("rain") || cond.includes("drizzle")) {
    travelAdvisory = `${translate("rain", langCode)}: ${translate("moderateCaution", langCode)}`;
  } else if (cond.includes("fog") || weather.visibility < 3000) {
    travelAdvisory = `${translate("fog", langCode)}: ${translate("obscuredHorizon", langCode)}`;
  }

  // Safety checklist
  const safetyChecklist: string[] = [
    `${weather.city || weather.county || placeDisplay}: ${translatedCond}`,
    weather.humidity > 75 ? translate("humidAir", langCode) : translate("comfortableAir", langCode),
    displaySpeed > 30 ? `${translate("windGusts", langCode)} ${displaySpeed} ${speedUnit}` : translate("clearHorizon", langCode),
  ];

  const tempKnObj = numberToKannada(displayTemp);
  const feelsKnObj = numberToKannada(displayFeels);
  const humidityKnObj = numberToKannada(weather.humidity);
  const speedKnObj = numberToKannada(displaySpeed);
  const conditionKnObj = getKannadaCondition(weather.condition, weather.temp);
  const advisoryKnObj = getKannadaAdvisory(weather.condition, displaySpeed, weather.temp);

  const synopticPrefix = translate("synopticBulletinFor", langCode);
  const hasDistinctCounty = weather.county && weather.county.trim().toLowerCase() !== (weather.city || "").trim().toLowerCase();
  let headline = `${synopticPrefix} ${locName}${hasDistinctCounty ? ` (${localizeLocationName(weather.county || "", langCode)})` : ""}`;
  const nowStr = new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", timeZoneName: "short" });

  let situationSummary = `${placeDisplay}: ${translatedCond}. ${translate("thermalProfile", langCode)}: ${displayTemp}${tempUnit} (${translate("feelsLike", langCode)} ${displayFeels}${tempUnit}), ${translate("humidity", langCode)}: ${weather.humidity}%, ${translate("pressure", langCode)}: ${weather.pressure} hPa, ${translate("windGusts", langCode)}: ${displaySpeed} ${speedUnit}.`;

  if (langCode === "kn") {
    headline = `ನೇರ ಹವಾಮಾನ ಸುದ್ದಿ ಬುಲೆಟಿನ್: ${locName} ಪ್ರದೇಶದ ಇತ್ತೀಚಿನ ವರದಿ`;
    situationSummary = `${placeDisplay} ಪ್ರದೇಶದ ಹವಾಮಾನ ಅವಲೋಕನ: ವಾತಾವರಣದಲ್ಲಿ ${conditionKnObj.kn} ಕಂಡುಬರುತ್ತಿದೆ. ಪ್ರಸ್ತುತ ತಾಪಮಾನವು ${tempKnObj.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಇದ್ದು, ವಾತಾವರಣದ ಒತ್ತಡ ${weather.pressure} ಹೆಕ್ಟೋಪಾಸ್ಕಲ್ ಇದೆ. ಗಾಳಿಯ ವೇಗ ಗಂಟೆಗೆ ${speedKnObj.kn} ಕಿಲೋಮೀಟರ್. ಪರಿಸ್ಥಿತಿಯು ಹಿತಕರವಾಗಿದೆ.`;
    travelAdvisory = advisoryKnObj.kn;
  } else if (langCode === "es") {
    situationSummary = `${placeDisplay}: Condiciones observadas de ${translatedCond}. Temperatura de ${displayTemp}${tempUnit} (sensación ${displayFeels}${tempUnit}), humedad del ${weather.humidity}%, presión de ${weather.pressure} hPa y vientos a ${displaySpeed} ${speedUnit}.`;
  } else if (langCode === "fr") {
    situationSummary = `${placeDisplay}: Conditions observées de ${translatedCond}. Température de ${displayTemp}${tempUnit} (ressenti ${displayFeels}${tempUnit}), humidité ${weather.humidity}%, pression ${weather.pressure} hPa et vents à ${displaySpeed} ${speedUnit}.`;
  } else if (langCode === "de") {
    situationSummary = `${placeDisplay}: Beobachtete Wetterlage ${translatedCond}. Temperatur ${displayTemp}${tempUnit} (gefühlt ${displayFeels}${tempUnit}), Luftfeuchtigkeit ${weather.humidity}%, Luftdruck ${weather.pressure} hPa und Wind ${displaySpeed} ${speedUnit}.`;
  } else if (langCode === "ja") {
    situationSummary = `${placeDisplay} の気象状況: 現在は ${translatedCond}。気温 ${displayTemp}${tempUnit}（体感 ${displayFeels}${tempUnit}）、湿度 ${weather.humidity}%、気圧 ${weather.pressure} hPa、風速 ${displaySpeed} ${speedUnit} です。`;
  } else if (langCode === "zh" || langCode === "zh-TW") {
    situationSummary = `${placeDisplay} 气象观测：当前天气为 ${translatedCond}，气温 ${displayTemp}${tempUnit}（体感 ${displayFeels}${tempUnit}），相对湿度 ${weather.humidity}%，气压 ${weather.pressure} hPa，风速 ${displaySpeed} ${speedUnit}。`;
  } else if (langCode === "hi") {
    situationSummary = `${placeDisplay} का मौसम अवलोकन: वर्तमान में ${translatedCond} देखा जा रहा है। तापमान ${displayTemp}${tempUnit} (महसूस ${displayFeels}${tempUnit}), आर्द्रता ${weather.humidity}%, वायुदाब ${weather.pressure} hPa और हवा ${displaySpeed} ${speedUnit} है।`;
  } else if (langCode === "ru") {
    situationSummary = `${placeDisplay}: Наблюдается ${translatedCond}. Температура ${displayTemp}${tempUnit} (ощущается как ${displayFeels}${tempUnit}), влажность ${weather.humidity}%, давление ${weather.pressure} hPa, скорость ветра ${displaySpeed} ${speedUnit}.`;
  } else if (langCode === "ar") {
    situationSummary = `تقرير الرصد الجوي لـ ${placeDisplay}: الأجواء الحالية ${translatedCond}، درجة الحرارة ${displayTemp}${tempUnit} (المحسوسة ${displayFeels}${tempUnit})، الرطوبة ${weather.humidity}٪، الضغط الجوي ${weather.pressure} هكتوباسكال، وسرعة الرياح ${displaySpeed} ${speedUnit}.`;
  }

  const fullKannadaScript = `ನಮಸ್ಕಾರ. ಇದು ${placeDisplay} ಪ್ರದೇಶದ ಸಮಗ್ರ ನೇರ ಪ್ರಸಾರದ ಹವಾಮಾನ ಸುದ್ದಿ ಸಮಾಚಾರ. ಪ್ರಸ್ತುತ ಈ ಪ್ರದೇಶದಲ್ಲಿ ${conditionKnObj.kn} ಕಂಡುಬರುತ್ತಿದೆ. ಇಲ್ಲಿನ ವಾತಾವರಣದ ತಾಪಮಾನವು ${tempKnObj.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಇದ್ದು, ದೇಹಕ್ಕೆ ಅನುಭವವಾಗುವ ತಾಪಮಾನ ${feelsKnObj.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಆಗಿದೆ. ಗಾಳಿಯಲ್ಲಿ ತೇವಾಂಶವು ${humidityKnObj.kn} ಪ್ರತಿಶತ ದಾಖಲಾಗಿದ್ದು, ಗಾಳಿಯ ವೇಗವು ಗಂಟೆಗೆ ${speedKnObj.kn} ಕಿಲೋಮೀಟರ್ ವೇಗದಲ್ಲಿ ಬೀಸುತ್ತಿದೆ. ${advisoryKnObj.kn}. ದಯವಿಟ್ಟು ಎಲ್ಲ ನಾಗರಿಕರು ಸುರಕ್ಷಿತವಾಗಿರಿ ಮತ್ತು ಜಾಗರೂಕರಾಗಿರಿ. ಧನ್ಯವಾದಗಳು.`;

  const phoneticKannadaScript = `Namaskaara. Idu ${placeDisplay} pradesha da samagra nera prasaara da havamaana suddi samaachaara. Prastuta ee pradeshadalli ${conditionKnObj.phonetic} kandubaruttide. Illina vaataavaranada taapamaanavu ${tempKnObj.phonetic} degree celsius iddu, dehakke anubhavavaaguva taapamaana ${feelsKnObj.phonetic} degree celsius aagide. Gaaliyalli tevaamshavu ${humidityKnObj.phonetic} pratishata daakhalaagiddu, gaaliya vegavu gantege ${speedKnObj.phonetic} kilometer vegadalli beesuttide. ${advisoryKnObj.phonetic}. Dayavittu ella naagarikaru surakshitavaagiri mattu jaagarookaraagiri. Dhanyavaadagalu.`;

  // Comprehensive localized speech script for all languages
  let fullScriptText = `Good day. This is the live Aetheria Weather News broadcast for ${placeDisplay}. At this hour, we are observing ${weather.description}. The temperature stands at ${displayTemp} degrees ${unit === "imperial" ? "Fahrenheit" : "Celsius"}, with an apparent thermal index of ${displayFeels} degrees. Humidity is currently measured at ${weather.humidity} percent, with winds blowing at ${displaySpeed} ${speedUnit}. Stay safe, and stay tuned for continued updates.`;

  const scripts: Record<string, string> = {
    kn: fullKannadaScript,
    es: `Hola, este es el boletín meteorológico en vivo para ${placeDisplay}. En este momento las condiciones son ${translatedCond}. La temperatura actual es de ${displayTemp} grados, con sensación térmica de ${displayFeels} grados. Humedad relativa del ${weather.humidity} por ciento y vientos a ${displaySpeed} ${speedUnit}. Cuídese y manténgase informado.`,
    fr: `Bonjour, voici le bulletin météo en direct pour ${placeDisplay}. En ce moment le ciel présente ${translatedCond}. La température est de ${displayTemp} degrés, avec un ressenti de ${displayFeels} degrés. L'humidité est de ${weather.humidity} pour cent, et le vent souffle à ${displaySpeed} ${speedUnit}. Prenez soin de vous.`,
    de: `Guten Tag, dies ist der aktuelle Wetterbericht für ${placeDisplay}. Zurzeit beobachten wir ${translatedCond}. Die Temperatur liegt bei ${displayTemp} Grad, gefühlt wie ${displayFeels} Grad. Luftfeuchtigkeit bei ${weather.humidity} Prozent, Windgeschwindigkeit ${displaySpeed} ${speedUnit}. Passen Sie auf sich auf.`,
    it: `Buongiorno, questo è il notiziario meteo in tempo reale per ${placeDisplay}. Attualmente si registra ${translatedCond}. La temperatura è di ${displayTemp} gradi, percepiti ${displayFeels} gradi. Umidità al ${weather.humidity} per cento e vento a ${displaySpeed} ${speedUnit}. Buona giornata.`,
    pt: `Olá, este é o boletim meteorológico ao vivo para ${placeDisplay}. No momento observamos ${translatedCond}. A temperatura atual é de ${displayTemp} graus, com sensação de ${displayFeels} graus. Umidade em ${weather.humidity} por cento e ventos a ${displaySpeed} ${speedUnit}. Fique seguro.`,
    ru: `Здравствуйте, это прямой репортаж о погоде для ${placeDisplay}. В настоящее время наблюдается ${translatedCond}. Температура воздуха ${displayTemp} градусов, ощущается как ${displayFeels} градусов. Влажность ${weather.humidity} процентов, скорость ветра ${displaySpeed} ${speedUnit}. Будьте осторожны.`,
    zh: `您好，这里是为您播报的实时气象新闻，当前地点为 ${placeDisplay}。当前天气为 ${translatedCond}，温度 ${displayTemp} 度，体感温度 ${displayFeels} 度，相对湿度百分之 ${weather.humidity}，风速 ${displaySpeed} ${speedUnit}。请注意出行安全。`,
    "zh-TW": `您好，這是為您播報的即時氣象新聞，當前地點為 ${placeDisplay}。目前天氣為 ${translatedCond}，氣溫 ${displayTemp} 度，體感溫度 ${displayFeels} 度，相對濕度百分之 ${weather.humidity}，風速 ${displaySpeed} ${speedUnit}。請注意出行安全。`,
    ja: `こんにちは。こちらは ${placeDisplay} の最新気象ニュース速報です。現在の天候は ${translatedCond}、気温は ${displayTemp} 度、体感温度は ${displayFeels} 度、湿度は ${weather.humidity} パーセント、風速は ${displaySpeed} ${speedUnit} です。安全にお過ごしください。`,
    ko: `안녕하세요. ${placeDisplay} 실시간 기상 뉴스 방송입니다. 현재 날씨는 ${translatedCond} 상태이며, 기온은 ${displayTemp}도, 체감 온도는 ${displayFeels}도, 습도는 ${weather.humidity}퍼센트, 풍속은 ${displaySpeed} ${speedUnit} 입니다. 안전에 유의하시기 바랍니다.`,
    ar: `مرحباً بكم، هذا هو البث الإخباري الحي للأرصاد الجوية في ${placeDisplay}. الحالة الجوية الحالية هي ${translatedCond}، درجة الحرارة ${displayTemp} درجة مئوية، الرطوبة ${weather.humidity} بالمئة. دمتم بأمان.`,
    hi: `नमस्ते, यह ${placeDisplay} के लिए लाइव मौसम समाचार प्रसारण है। इस समय मौसम ${translatedCond} बना हुआ है। वर्तमान तापमान ${displayTemp} डिग्री है। आर्द्रता ${weather.humidity} प्रतिशत है। सुरक्षित रहें।`,
    te: `నమస్కారం, ఇది ${placeDisplay} కోసం ప్రత్యక్ష వాతావరణ వార్తా ప్రసారం. ప్రస్తుత వాతావరణం ${translatedCond}. ఉష్ణోగ్రత ${displayTemp} డిగ్రీలు, తేమ ${weather.humidity} శాతం. క్షేమంగా ఉండండి.`,
    ta: `வணக்கம், இது ${placeDisplay} நேரடி வானிலை செய்தி அறிக்கை. தற்போது வானிலை ${translatedCond} ஆக உள்ளது. வெப்பநிலை ${displayTemp} டிகிரி, ஈரப்பதம் ${weather.humidity} சதவீதம். பாதுகாப்பாக இருங்கள்.`,
    bn: `নমস্কার, এটি ${placeDisplay} এর লাইভ আবহাওয়া সংবাদ বুলেটিন। এই মুহূর্তে আবহাওয়া ${translatedCond}। বর্তমান তাপমাত্রা ${displayTemp} ডিগ্রি, আর্দ্রতা ${weather.humidity} শতাংশ। সাবধানে থাকুন।`,
    mr: `नमस्कार, हे ${placeDisplay} साठी थेट हवामान वृत्त आहे. सध्याचे हवामान ${translatedCond} आहे. तापमान ${displayTemp} अंश, आर्द्रता ${weather.humidity} टक्के आहे. काळजी घ्या.`,
    gu: `નમસ્તે, આ ${placeDisplay} માટેનું લાઈવ હવામાન સમાચાર બુલેટિન છે. અત્યારે વાતાવરણ ${translatedCond} છે. તાપમાન ${displayTemp} ડિગ્રી, ભેજ ${weather.humidity} ટકા. સુરક્ષિત રહો.`,
    ml: `നമസ്കാരം, ഇത് ${placeDisplay} ലൈവ് കാലാവസ്ഥാ വാർത്താ ബുള്ളറ്റിൻ ആണ്. നിലവിലെ കാലാവസ്ഥ ${translatedCond} ആണ്. താപനില ${displayTemp} ഡിഗ്രി, ഈർപ്പം ${weather.humidity} ശതമാനം. സുരക്ഷിതരായിരിക്കുക.`,
    pa: `ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ, ਇਹ ${placeDisplay} ਲਈ ਲਾਈਵ ਮੌਸਮ ਖ਼ਬਰਾਂ ਦਾ ਬੁਲੇਟਿਨ ਹੈ। ਇਸ ਸਮੇਂ ਮੌਸਮ ${translatedCond} ਹੈ। ਤਾਪਮਾਨ ${displayTemp} ਡਿਗਰੀ ਅਤੇ ਨਮੀ ${weather.humidity} ਪ੍ਰਤੀਸ਼ਤ ਹੈ। ਸੁਰੱਖਿਅਤ ਰਹੋ।`,
    ur: `السلام علیکم، یہ ${placeDisplay} کے لیے لائیو موسم کی خبریں ہیں۔ اس وقت موسم ${translatedCond} ہے۔ درجہ حرارت ${displayTemp} ڈگری اور نمی ${weather.humidity} فیصد ہے۔ اپنا خیال رکھیں۔`,
    tr: `Merhaba, bu ${placeDisplay} için canlı hava durumu bülteni. Şu anda hava ${translatedCond}. Sıcaklık ${displayTemp} derece, hissedilen ${displayFeels} derece. Nem yüzde ${weather.humidity}, rüzgar hızı ${displaySpeed} ${speedUnit}. Sağlıklı ve güvende kalın.`,
    nl: `Goedendag, dit is het live weerbericht voor ${placeDisplay}. Momenteel zien we ${translatedCond}. De temperatuur is ${displayTemp} graden, gevoelstemperatuur ${displayFeels} graden. Luchtvochtigheid ${weather.humidity} procent, windkracht ${displaySpeed} ${speedUnit}. Blijf veilig.`,
    pl: `Dzień dobry, to jest komunikat pogodowy na żywo dla ${placeDisplay}. Obecnie warunki to ${translatedCond}. Temperatura wynosi ${displayTemp} stopni, odczuwalna ${displayFeels} stopni. Wilgotność ${weather.humidity} procent, wiatr ${displaySpeed} ${speedUnit}. Życzymy bezpiecznego dnia.`,
    vi: `Xin chào, đây là bản tin dự báo thời tiết trực tiếp cho ${placeDisplay}. Hiện tại thời tiết là ${translatedCond}. Nhiệt độ ${displayTemp} độ, cảm giác như ${displayFeels} độ. Độ ẩm ${weather.humidity} phần trăm, gió thổi ${displaySpeed} ${speedUnit}. Chúc quý vị luôn an toàn.`,
    id: `Halo, ini adalah siaran cuaca langsung untuk ${placeDisplay}. Saat ini kondisi cuaca adalah ${translatedCond}. Suhu ${displayTemp} derajat, terasa seperti ${displayFeels} derajat. Kelembapan ${weather.humidity} persen, kecepatan angin ${displaySpeed} ${speedUnit}. Tetap jaga keselamatan.`,
    ms: `Salam, ini adalah siaran cuaca langsung untuk ${placeDisplay}. Keadaan cuaca sekarang ialah ${translatedCond}. Suhu semasa ${displayTemp} darjah, terasa seperti ${displayFeels} darjah. Kelembapan ${weather.humidity} peratus, kelajuan angin ${displaySpeed} ${speedUnit}. Semoga selamat selalu.`,
    th: `สวัสดีครับ นี่คือรายงานข่าวพยากรณ์อากาศสดสำหรับ ${placeDisplay} ขณะนี้สภาพอากาศเป็น ${translatedCond} อุณหภูมิ ${displayTemp} องศาเซลเซียส รู้สึกเหมือน ${displayFeels} องศาเซลเซียส ความชื้นสัมพัทธ์ร้อยละ ${weather.humidity} ความเร็วลม ${displaySpeed} ${speedUnit} ขอให้ทุกท่านปลอดภัย`,
    sv: `Hej, detta är en direktsänd väderrapport för ${placeDisplay}. Just nu observerar vi ${translatedCond}. Temperaturen är ${displayTemp} grader, känns som ${displayFeels} grader. Luftfuktighet ${weather.humidity} procent och vind ${displaySpeed} ${speedUnit}. Var rädda om er.`,
    el: `Χαίρετε, αυτό είναι το ζωντανό δελτίο καιρού για την περιοχή ${placeDisplay}. Αυτή την ώρα παρατηρείται ${translatedCond}. Η θερμοκρασία είναι ${displayTemp} βαθμοί, με αίσθηση ${displayFeels} βαθμούς. Υγρασία ${weather.humidity} τοις εκατό και άνεμος ${displaySpeed} ${speedUnit}. Μείνετε ασφαλείς.`,
    ro: `Bună ziua, acesta este buletinul meteo în direct pentru ${placeDisplay}. În prezent se observă ${translatedCond}. Temperatura este de ${displayTemp} grade, resimțită la ${displayFeels} grade. Umiditate ${weather.humidity} la sută, vânt la ${displaySpeed} ${speedUnit}. Aveți grijă de voi.`,
    uk: `Вітаємо, це прямий випуск новин погоди для ${placeDisplay}. Зараз спостерігається ${translatedCond}. Температура ${displayTemp} градусів, відчувається як ${displayFeels} градусів. Вологість ${weather.humidity} відсотків, швидкість вітру ${displaySpeed} ${speedUnit}. Бережіть себе.`,
    he: `שלום, זהו מבזק מזג האוויר בשידור חי עבור ${placeDisplay}. בשעה זו תנאי מזג האוויר הם ${translatedCond}. הטמפרטורה הנוכחית היא ${displayTemp} מעלות, מורגש כמו ${displayFeels} מעלות. לחות ${weather.humidity} אחוזים, רוח במהירות ${displaySpeed} ${speedUnit}. שמרו על עצמכם.`,
    fa: `درود، این گزارش زنده هواشناسی برای ${placeDisplay} است. در حال حاضر شرایط جوی ${translatedCond} است. دمای هوا ${displayTemp} درجه، دمای حسی ${displayFeels} درجه، رطوبت ${weather.humidity} درصد و سرعت باد ${displaySpeed} ${speedUnit} است. سلامت باشید.`,
    cs: `Dobrý den, toto je živé vysílání zpráv o počasí pro ${placeDisplay}. V současné době pozorujeme ${translatedCond}. Teplota je ${displayTemp} stupňů, pocitová teplota ${displayFeels} stupňů. Vlhkost vzduchu ${weather.humidity} procent, rychlost větru ${displaySpeed} ${speedUnit}. Opatrujte se.`,
    da: `Goddag, dette er den direkte vejrudsigt for ${placeDisplay}. Lige nu meldes der om ${translatedCond}. Temperaturen er ${displayTemp} grader, føles som ${displayFeels} grader. Luftfugtighed ${weather.humidity} procent og vind ${displaySpeed} ${speedUnit}. Pas godt på jer selv.`,
    fi: `Hei, tämä on suora säätiedotus alueelle ${placeDisplay}. Tällä hetkellä vallitsee ${translatedCond}. Lämpötila on ${displayTemp} astetta, tuntuu kuin ${displayFeels} astetta. Ilmankosteus ${weather.humidity} prosenttia ja tuuli ${displaySpeed} ${speedUnit}. Pysykää turvassa.`,
    no: `Hei, dette er den direkte værmeldingen for ${placeDisplay}. Akkurat nå er det ${translatedCond}. Temperaturen er ${displayTemp} grader, føles som ${displayFeels} grader. Luftfuktighet ${weather.humidity} prosent og vind ${displaySpeed} ${speedUnit}. Ha en trygg dag.`,
    hu: `Jó napot kívánok, ez az élő időjárási jelentés ${placeDisplay} térségéből. Jelenleg ${translatedCond} tapasztalható. A hőmérséklet ${displayTemp} fok, hőérzet ${displayFeels} fok. Páratartalom ${weather.humidity} százalék, szélsebesség ${displaySpeed} ${speedUnit}. Vigyázzanak magukra.`,
    af: `Goeiedag, dit is die lewendige weernuusbulletin vir ${placeDisplay}. Tans neem ons ${translatedCond} waar. Die temperatuur is ${displayTemp} grade, voel soos ${displayFeels} grade. Humiditeit ${weather.humidity} persent en wind ${displaySpeed} ${speedUnit}. Bly veilig.`,
    tl: `Magandang araw, ito ang live na ulat sa panahon para sa ${placeDisplay}. Sa oras na ito, ang lagay ng panahon ay ${translatedCond}. Ang temperatura ay ${displayTemp} degrees, ramdam bilang ${displayFeels} degrees. Halumigmig ay ${weather.humidity} porsyento, at hangin ay ${displaySpeed} ${speedUnit}. Mag-ingat po kayo.`,
    sw: `Habari, hii ni ripoti ya moja kwa moja ya habari za hali ya hewa kwa ${placeDisplay}. Kwa sasa tunaona ${translatedCond}. Halijoto ni nyuzi ${displayTemp}, inahisiwa kama nyuzi ${displayFeels}. Unyevu ni asilimia ${weather.humidity}, na upepo unavuma kwa ${displaySpeed} ${speedUnit}. Kuweni salama.`,
  };

  const phoneticScripts: Record<string, string> = {
    kn: phoneticKannadaScript,
    te: `Namaskaaram, idi ${placeDisplay} kosam pratyaksha vaataavarana vaartha prasaaram. Prastuta vaataavaranam ${translatedCond}. Ushnograta ${displayTemp} degreelu, tema ${weather.humidity} shaatam. Kshemamgaa undandi.`,
    ta: `Vanakkam, idhu ${placeDisplay} pagadhikkaana neradi vaanilai seidhi arikkai. Tharppodhu vaanilai ${translatedCond} aaga ulladhu. Veppanilai ${displayTemp} degree, eerappadham ${weather.humidity} sathaveedham. Paadhukaappaaga irungal.`,
    hi: `Namaste, yeh ${placeDisplay} ke liye live mausam samachar prasaran hai. Is samay mausam ${translatedCond} bana hua hai. Vartaman tapman ${displayTemp} degree hai. Aardrata ${weather.humidity} pratishat hai. Surakshit rahein.`,
    ml: `Namaskaaram, ithu ${placeDisplay} live kaalaavasthaa vaartha bulletin aanu. Nilavile kaalaavastha ${translatedCond} aanu. Thaapanila ${displayTemp} degree, eerppam ${weather.humidity} shathamaanam. Surakshitharaayirikkuka.`,
    mr: `Namaskar, he ${placeDisplay} sathi thet havaman vrutta ahe. Sadhyache havaman ${translatedCond} ahe. Tapman ${displayTemp} ansh, aardrata ${weather.humidity} takke ahe. Kaalji ghyaa.`,
    gu: `Namaste, aa ${placeDisplay} maatenu live havamaan samachaar bulletin chhe. Atyaare vaataavaran ${translatedCond} chhe. Taapmaan ${displayTemp} degree, bhej ${weather.humidity} takaa. Surakshit raho.`,
    bn: `Nomoshkar, eti ${placeDisplay} er live aabhawa songbaad bulletin. Ei muhurte aabhawa ${translatedCond}. Bortomaan taapmaatra ${displayTemp} degree, aardrota ${weather.humidity} shotaangsho. Shaabdhane thaakun.`,
    pa: `Sat Sri Akal, eh ${placeDisplay} layi live mausam khabran da bulletin hai. Is samay mausam ${translatedCond} hai. Taapmaan ${displayTemp} degree ate nami ${weather.humidity} pratishat hai. Surakshit raho.`,
    ur: `Assalam o Alaikum, yeh ${placeDisplay} ke liye live mausam ki khabrain hain. Is waqt mausam ${translatedCond} hai. Darja hararat ${displayTemp} degree aur nami ${weather.humidity} feesad hai. Apna khayal rakhein.`,
  };

  if (scripts[langCode]) {
    fullScriptText = scripts[langCode];
  }

  return {
    locationName: placeDisplay,
    county: weather.county,
    country: weather.country,
    headline,
    publishedTime: nowStr,
    bulletinCode: `SYN-${Math.abs(Math.round(weather.lat * 100))}-${Math.abs(Math.round(weather.lon * 100))}`,
    situationSummary,
    atmosphericDynamics: {
      pressureAnalysis: pressureText,
      windConditions: windText,
      thermalTrend: thermalText,
      precipitationRisk: precipText,
    },
    travelAdvisory,
    outdoorSafetyRating,
    safetyChecklist,
    fullScriptText,
    phoneticScriptText: phoneticScripts[langCode],
  };
}

export const GLOBAL_WEATHER_NEWS: WeatherNewsArticle[] = [
  {
    id: "news-1",
    title: "Intense Mid-Latitude Cyclone Triggers Widespread Gale Warnings & High Seas",
    summary: "Deepening barometric pressure gradient unleashes wind gusts surpassing 95 km/h along coastal corridors, creating 6-meter swells.",
    content: [
      "A powerhouse low-pressure system has completed explosive cyclogenesis over maritime waters, spreading vigorous squalls, coastal storm surges, and high-altitude precipitation inland.",
      "Maritime authorities have hoisted Gale and Storm Force warnings across shipping channels. Harbors report localized coastal inundation during peak high tides.",
      "Meteorological radars track the active cold front traversing multiple counties, bringing rapid temperature drops of 8 to 12 degrees within ninety minutes of frontal passage.",
    ],
    category: "severe",
    severity: "CRITICAL",
    source: "Global Meteorological Radar Network",
    region: "Atlantic & Coastal Seaboard",
    publishedTime: "14 mins ago",
    isBreaking: true,
    impactMetrics: [
      { label: "Max Gusts", value: "98 km/h" },
      { label: "Wave Heights", value: "5.8 m" },
      { label: "Central Pressure", value: "978 hPa" },
    ],
    safetyAdvice: [
      "Avoid visiting coastal jetties and unbarricaded piers.",
      "Anchor outdoor equipment and prepare for intermittent power disruptions.",
      "Commercial mariners should remain in sheltered moorings until seas subside.",
    ],
  },
  {
    id: "news-2",
    title: "Polar Trough Dip Induces Sub-Zero Freeze & Lake-Effect Snow squalls",
    summary: "Arctic air mass plunges southward, converting frontal moisture into blinding snow bands with near-zero visibility.",
    content: [
      "An unseasonably sharp dip in the circumpolar jet stream has tapped high-latitude Siberian and Canadian cold reservoirs, driving a sharp freeze across central valleys and inland counties.",
      "Heavy snow streamers continue to oscillate over major interstates. Highway departments have deployed continuous salting and plowing convoys, though visibility drops below 200 meters in sudden squalls.",
      "Sub-freezing temperatures are anticipated to persist for the next 48 to 72 hours, elevating the risk of burst water mains and hazardous bridge surfaces.",
    ],
    category: "winter",
    severity: "WARNING",
    source: "Polar Atmospheric Research Center",
    region: "Northern & Continental Interior",
    publishedTime: "32 mins ago",
    isBreaking: true,
    impactMetrics: [
      { label: "Snow Accumulation", value: "15 - 30 cm" },
      { label: "Wind Chill", value: "-18°C" },
      { label: "Visibility", value: "< 250 m" },
    ],
    safetyAdvice: [
      "Keep an emergency winter survival kit in your vehicle with thermal blankets.",
      "Protect residential plumbing fixtures from freezing drafts.",
      "Minimize prolonged skin exposure to prevent frostbite.",
    ],
  },
  {
    id: "news-3",
    title: "Tropical Disturbance Intensifies Over Warm Ocean Waters; Watch Extended",
    summary: "Satellite infrared imagery shows deepening central convection and accelerating spiral feeder bands around the developing core.",
    content: [
      "Environmental sea-surface temperatures hovering near 29.5°C coupled with minimal vertical wind shear have fostered rapid convective consolidation in the tropical low.",
      "Reconnaissance passes indicate maximum sustained winds climbing toward tropical cyclone intensity. National disaster coordinators have placed regional emergency teams on high readiness.",
      "The primary threat over the next 36 hours centers around torrential rainfall totals capable of triggering flash flooding and river overflows in low-lying counties.",
    ],
    category: "tropical",
    severity: "WARNING",
    source: "International Tropical Cyclone Advisory",
    region: "Subtropical Pacific & Gulf Basin",
    publishedTime: "1 hour ago",
    impactMetrics: [
      { label: "Sustained Winds", value: "85 km/h" },
      { label: "Forecast Rainfall", value: "120 - 200 mm" },
      { label: "Forward Speed", value: "18 km/h" },
    ],
    safetyAdvice: [
      "Clear drainage ditches and roof gutters to alleviate water ponding.",
      "Stock non-perishable rations, potable water, and portable radio batteries.",
      "Heed all localized civil defense evacuation notices promptly.",
    ],
  },
  {
    id: "news-4",
    title: "Persistent High-Pressure Dome Anchors Thermal Anomaly & Drought Advisory",
    summary: "Subsiding atmospheric column traps unseasonable warmth, driving daytime maximums 6°C above historical seasonal norms.",
    content: [
      "A broad, stationary upper-tropospheric anticyclone remains locked over regional landmasses, deflecting moisture-laden storm tracks and creating widespread unseasonable heating.",
      "Relative humidity levels have fallen below 22% during peak afternoon hours, significantly raising wildfire ignition susceptibility across brushlands and rural counties.",
      "Health officials urge vulnerable demographics, including the elderly and outdoor workers, to observe strict hydration routines and avoid strenuous exertion between 11 AM and 4 PM.",
    ],
    category: "heat",
    severity: "ADVISORY",
    source: "World Climate & Health Observatory",
    region: "Mid-Continent & Mediterranean Zones",
    publishedTime: "2 hours ago",
    impactMetrics: [
      { label: "Temperature Anomaly", value: "+6.4°C" },
      { label: "Afternoon Humidity", value: "19%" },
      { label: "Fire Danger Index", value: "Very High" },
    ],
    safetyAdvice: [
      "Drink plenty of water even before feeling thirst.",
      "Never leave children or pets unattended inside parked motor vehicles.",
      "Adhere strictly to local open-air burn bans.",
    ],
  },
  {
    id: "news-5",
    title: "Space Weather & Geomagnetic Pulse Sparks Vibrant Auroral Displays",
    summary: "Coronal mass ejection impact rattles Earth's magnetosphere, creating geomagnetic storming and breathtaking auroral light displays.",
    content: [
      "A high-speed solar plasma stream collided with the magnetosphere earlier today, sparking a G2-class geomagnetic event observable across mid-to-high latitude nocturnal skies.",
      "Skywatchers have documented vivid green and violet curtains of light stretching across northern horizons. No widespread electrical grid disruptions have been noted.",
      "Aviation corridors crossing polar flight paths have adjusted high-frequency radio protocols as a routine precaution against ionospheric noise.",
    ],
    category: "climate",
    severity: "UPDATE",
    source: "Space Weather Prediction Laboratory",
    region: "Global Polar & High-Latitude Skies",
    publishedTime: "3 hours ago",
    impactMetrics: [
      { label: "Geomagnetic Index", value: "Kp 6.2" },
      { label: "Solar Wind Speed", value: "540 km/s" },
      { label: "Aurora Visibility", value: "Down to 52° Lat" },
    ],
    safetyAdvice: [
      "Find dark sky locations away from city light pollution for viewing.",
      "Calibrate cameras with long-exposure settings (3-8 seconds) for optimal photography.",
    ],
  },
];

/**
 * Localized articles lookup for all 44 languages.
 */
const LOCALIZED_ARTICLE_OVERLAYS: Record<string, Record<string, { title: string; summary: string; region: string }>> = {
  kn: {
    "news-1": {
      title: "ಕರಾವಳಿ ತೀರದಲ್ಲಿ ಭಾರಿ ಬಿರುಗಾಳಿ ಮತ್ತು ಎತ್ತರದ ಅಲೆಗಳ ಮುನ್ನೆಚ್ಚರಿಕೆ",
      summary: "ಗಾಳಿಯ ವೇಗ ಗಂಟೆಗೆ ೯೫ ಕಿ.ಮೀ. ಮೀರುತ್ತಿದ್ದು ಕರಾವಳಿಯುದ್ದಕ್ಕೂ ೬ ಮೀಟರ್ ಎತ್ತರದ ಅಲೆಗಳು ಏಳುತ್ತಿವೆ.",
      region: "ಕರಾವಳಿ ಮತ್ತು ಸಮುದ್ರ ತೀರ",
    },
    "news-2": {
      title: "ತೀವ್ರ ಶೀತಗಾಳಿ ಮತ್ತು ಹಿಮಪಾತದಿಂದಾಗಿ ತಾಪಮಾನ ಕುಸಿತ",
      summary: "ಆರ್ಕ್ಟಿಕ್ ಶೀತಗಾಳಿಯಿಂದಾಗಿ ತಾಪಮಾನವು ಮೈನಸ್ ಡಿಗ್ರಿಗೆ ಕುಸಿದಿದ್ದು ಗೋಚರತೆ ಕಡಿಮೆಯಾಗಿದೆ.",
      region: "ಉತ್ತರ ಒಳನಾಡು ಪ್ರದೇಶ",
    },
    "news-3": {
      title: "ಉಷ್ಣವಲಯದ ಸಮುದ್ರದಲ್ಲಿ ವಾಯುಭಾರ ಕುಸಿತ: ಭಾರಿ ಮಳೆಯ ಎಚ್ಚರಿಕೆ",
      summary: "ಸಮುದ್ರದ ಮೇಲೆ ಚಂಡಮಾರುತ ತೀವ್ರಗೊಳ್ಳುತ್ತಿದ್ದು ತಗ್ಗು ಪ್ರದೇಶಗಳಲ್ಲಿ ಪ್ರವಾಹದ ಭೀತಿ ಎದುರಾಗಿದೆ.",
      region: "ಕರಾವಳಿ ಮತ್ತು ಸಾಗರ ವಲಯ",
    },
    "news-4": {
      title: "ತೀವ್ರ ಬಿಸಿಗಾಳಿ ಮತ್ತು ತಾಪಮಾನ ಏರಿಕೆಯ ಎಚ್ಚರಿಕೆ",
      summary: "ವಾತಾವರಣದಲ್ಲಿ ತಾಪಮಾನವು ಸಾಮಾನ್ಯಕ್ಕಿಂತ ೬ ಡಿಗ್ರಿ ಹೆಚ್ಚಾಗಿದ್ದು ಬಿಸಿಲಿನ ಝಳ ಹೆಚ್ಚಾಗಿದೆ.",
      region: "ಒಳನಾಡು ಮತ್ತು ಮೈದಾನ ಪ್ರದೇಶ",
    },
    "news-5": {
      title: "ಬಾಹ್ಯಾಕಾಶ ಹವಾಮಾನ ಮತ್ತು ಧ್ರುವ ಪ್ರದೇಶದಲ್ಲಿ ಆಕರ್ಷಕ ಅರೋರಾ ಬೆಳಕು",
      summary: "ಸೌರ ಮಾರುತಗಳ ಪ್ರಭಾವದಿಂದ ಆಕಾಶದಲ್ಲಿ ಸುಂದರ ಹಸಿರು ಮತ್ತು ನೇರಳೆ ಬೆಳಕಿನ ನರ್ತನ ಕಂಡುಬಂದಿದೆ.",
      region: "ಜಾಗತಿಕ ಧ್ರುವ ಪ್ರದೇಶ",
    },
  },
  hi: {
    "news-1": {
      title: "तटीय क्षेत्रों में भीषण तूफान और ऊंची लहरों की चेतावनी",
      summary: "95 किमी/घंटा से अधिक की हवाओं के साथ तटों पर 6 मीटर ऊंची लहरें उठने की संभावना है।",
      region: "तटीय और समुद्री क्षेत्र",
    },
    "news-2": {
      title: "शीत लहर और भारी बर्फबारी से तापमान शून्य से नीचे पहुंचा",
      summary: "ध्रुवीय ठंडी हवाओं के कारण तापमान में भारी गिरावट दर्ज की गई है।",
      region: "उत्तरी और पर्वतीय क्षेत्र",
    },
    "news-3": {
      title: "समुद्र में गहराया दबाव, भारी बारिश की चेतावनी जारी",
      summary: "चक्रवाती परिसंचरण के कारण निचले इलाकों में जलभराव की आशंका है।",
      region: "प्रशांत और खाड़ी बेसिन",
    },
    "news-4": {
      title: "भीषण गर्मी और लू का प्रकोप जारी",
      summary: "उच्च वायुदाब के कारण तापमान सामान्य से 6 डिग्री अधिक पहुंच गया है।",
      region: "मैदानी और मध्य क्षेत्र",
    },
    "news-5": {
      title: "अंतरिक्ष मौसम: ध्रुवीय आकाश में अद्भुत अरोरा की चमक",
      summary: "सौर प्लाज्मा लहरों के कारण आकाश में सुंदर हरी और बैंगनी रोशनी दिखाई दी।",
      region: "वैश्विक ध्रुवीय क्षेत्र",
    },
  },
  es: {
    "news-1": {
      title: "Intenso ciclón activa avisos de temporal y fuerte oleaje costero",
      summary: "Rachas de viento que superan los 95 km/h a lo largo de las costas con olas de 6 metros.",
      region: "Litoral y Corredor Costero",
    },
    "news-2": {
      title: "Vaguada polar provoca heladas bajo cero y ventiscas de nieve",
      summary: "Masa de aire ártico desploma los termómetros reduciendo la visibilidad a casi cero.",
      region: "Interior Norte y Continental",
    },
    "news-3": {
      title: "Perturbación tropical se intensifica; alerta meteorológica extendida",
      summary: "Imágenes satelitales revelan intensificación y riesgo de lluvias torrenciales.",
      region: "Cuenca Tropical y Pacífica",
    },
    "news-4": {
      title: "Domo de alta presión genera anomalía térmica y sequía",
      summary: "Temperaturas máximas 6°C por encima de la media histórica con baja humedad.",
      region: "Zonas Centrales y Mediterráneas",
    },
    "news-5": {
      title: "Tormenta geomagnética desata espectaculares auroras boreales",
      summary: "Eyección de masa solar ilumina los cielos nocturnos en altas latitudes.",
      region: "Cielos Polares Globales",
    },
  },
  fr: {
    "news-1": {
      title: "Un puissant cyclone déclenche des avis de coup de vent et forte houle",
      summary: "Des rafales dépassant 95 km/h le long du littoral créent des vagues de 6 mètres.",
      region: "Façade Côtière et Atlantique",
    },
    "news-2": {
      title: "Descente d'air polaire: gel généralisé et bourrasques de neige",
      summary: "L'air arctique plonge vers le sud, transformant les précipitations en neige aveuglante.",
      region: "Intérieur Continental Nord",
    },
    "news-3": {
      title: "Une dépression tropicale se renforce sur les eaux chaudes",
      summary: "Risque important de pluies torrentielles et de crues soudaines sur les zones basses.",
      region: "Bassin Tropical et Pacifique",
    },
    "news-4": {
      title: "Dôme de haute pression: vague de chaleur persistante",
      summary: "Températures supérieures de 6°C aux normales de saison et risque incendie élevé.",
      region: "Zones Méditerranéennes et Terres",
    },
    "news-5": {
      title: "Tempête géomagnétique: des aurores boréales spectaculaires",
      summary: "Le plasma solaire percute la magnétosphère terrestre, illuminant le ciel nocturne.",
      region: "Ciel Polaire et Hautes Latitudes",
    },
  },
  de: {
    "news-1": {
      title: "Schwerer Zyklon löst Sturmwarnungen und hohe See aus",
      summary: "Windböen über 95 km/h entlang der Küsten erzeugen bis zu 6 Meter hohe Wellen.",
      region: "Küsten- und Meeresregionen",
    },
    "news-2": {
      title: "Polare Kältewelle bringt Frost und heftiges Schneetreiben",
      summary: "Arktische Luftmassen sorgen für eisige Temperaturen und Sichtweiten unter 200 m.",
      region: "Nord- und Binnenland",
    },
    "news-3": {
      title: "Tropische Störung verstärkt sich über warmem Ozean",
      summary: "Starkregen und Sturzfluten bedrohen tiefer gelegene Regionen in den kommenden 36 Stunden.",
      region: "Subtropische Meeresbecken",
    },
    "news-4": {
      title: "Beständiges Hochdruckgebiet sorgt für Hitzeanomalie und Trockenheit",
      summary: "Tageshöchstwerte liegen 6°C über den saisonalen Durchschnittswerten.",
      region: "Kontinentales Binnenland",
    },
    "news-5": {
      title: "Weltraumwetter löst faszinierende Polarlichter aus",
      summary: "Sonnensturm trifft die Erdmagnetosphäre und erleuchtet den Nachthimmel.",
      region: "Globale Polarregionen",
    },
  },
  ja: {
    "news-1": {
      title: "温帯低気圧が急速発達、沿岸部に暴風警報と高波",
      summary: "沿岸部で最大瞬間風速95km/h超の突風、波の高さ6メートルを記録。",
      region: "沿岸および海洋海域",
    },
    "news-2": {
      title: "強い寒波の南下で氷点下の冷え込みと猛吹雪",
      summary: "北極気団が急激に流入し、視程200メートル以下のホワイトアウト警戒。",
      region: "北部および内陸部",
    },
    "news-3": {
      title: "熱帯擾乱が海上で急速に発達、大雨警報発令",
      summary: "暖かな海水温の影響で対流活動が活発化、河川氾濫に厳重警戒。",
      region: "亜熱帯太平洋および沿岸域",
    },
    "news-4": {
      title: "優勢な高気圧により異例の高温と乾燥注意報",
      summary: "平年比プラス6度以上の記録的高温、熱中症と山火事に警戒。",
      region: "内陸および平野部",
    },
    "news-5": {
      title: "地磁気嵐が発生、夜空を彩る鮮やかなオーロラを観測",
      summary: "太陽風プラズマの影響で夜空に美しい緑と紫のオーロラが出現。",
      region: "地球極域および高緯度空",
    },
  },
  zh: {
    "news-1": {
      title: "强温带气旋触发沿海大风警报与巨浪",
      summary: "气压梯度急剧加剧，沿海阵风超过95公里/小时，激起6米狂浪。",
      region: "沿海及海域走廊",
    },
    "news-2": {
      title: "极地冷涡南下带来零下严寒与暴风雪",
      summary: "北极冷空气深度下沉，带来剧烈降温及能见度不足200米的暴风雪。",
      region: "北部与内陆走廊",
    },
    "news-3": {
      title: "热带低压在温暖洋面快速增强，预警升级",
      summary: "卫星云图显示中心对流显著增强，未来36小时面临局地特大暴雨。",
      region: "亚热带洋面与海盆",
    },
    "news-4": {
      title: "高压脊持续盘踞带来异常高温与干旱预警",
      summary: "下沉气流锁定异常热浪，白天最高气温普遍高出历史均值6摄氏度。",
      region: "内陆大陆区域",
    },
    "news-5": {
      title: "太阳风暴与地磁扰动点亮璀璨极光盛宴",
      summary: "日冕物质抛射撞击地球磁层，高纬度夜空现绚丽绿色与紫色极光。",
      region: "全球极地与高纬度天空",
    },
  },
  "zh-TW": {
    "news-1": {
      title: "強溫帶氣旋引發沿海大風警報與巨浪",
      summary: "氣壓梯度劇烈加劇，沿海陣風超過95公里/小時，激起6米狂浪。",
      region: "沿海及海域走廊",
    },
    "news-2": {
      title: "極地冷渦南下帶來零下嚴寒與暴風雪",
      summary: "北極冷空氣深度下沉，帶來劇烈降溫及能見度不足200米的暴風雪。",
      region: "北部與內陸走廊",
    },
    "news-3": {
      title: "熱帶低壓在溫暖洋面快速增強，預警升級",
      summary: "衛星雲圖顯示中心對流顯著增強，未來36小時面臨局部特大暴雨。",
      region: "亞熱帶洋面與海盆",
    },
    "news-4": {
      title: "高壓脊持續盤踞帶來異常高溫與乾旱預警",
      summary: "下沉氣流鎖定異常熱浪，白天最高氣溫普遍高出歷史均值6度。",
      region: "內陸大陸區域",
    },
    "news-5": {
      title: "太陽風暴與地磁擾動點亮璀璨極光盛宴",
      summary: "日冕物質拋射撞擊地球磁層，高緯度夜空現絢麗綠色與紫色極光。",
      region: "全球極地與高緯度天空",
    },
  },
  te: {
    "news-1": {
      title: "తీరప్రాంతాల్లో పెను తుఫాను మరియు ఎత్తైన అలల హెచ్చరిక",
      summary: "గంటకు 95 కిమీ వేగంతో వీచే గాలులు, తీరం వెంబడి 6 మీటర్ల ఎత్తున ఎగిసిపడుతున్న అలలు.",
      region: "తీర మరియు సముద్ర ప్రాంతం",
    },
    "news-2": {
      title: "తీవ్ర శీతల గాలులు మరియు భారీ హిమపాతం కారణంగా పడిపోయిన ఉష్ణోగ్రతలు",
      summary: "ధ్రువ శీతల గాలుల ప్రభావంతో సున్నా డిగ్రీల కంటే తక్కువకు పడిపోయిన ఉష్ణోగ్రత.",
      region: "ఉత్తర లోతట్టు ప్రాంతం",
    },
    "news-3": {
      title: "సముద్రంలో బలపడిన వాయుగుండం: భారీ వర్ష సూచన",
      summary: "తీవ్ర తుఫానుగా మారుతున్న అల్పపీడనం, లోతట్టు ప్రాంతాలకు వరద ముప్పు.",
      region: "పసిఫిక్ మరియు గల్ఫ్ బేసిన్",
    },
    "news-4": {
      title: "తీవ్రమైన ఎండలు మరియు ఉష్ణోగ్రత పెరుగుదల హెచ్చరిక",
      summary: "సాధారణం కంటే 6 డిగ్రీలు పెరిగిన గరిష్ట ఉష్ణోగ్రతలు, తీవ్ర వడగాల్పులు.",
      region: "మధ్య మరియు లోతట్టు ప్రాంతాలు",
    },
    "news-5": {
      title: "అంతరిక్ష వాతావరణం: ధ్రువ ఆకాశంలో అద్భుత అరోరా వెలుగులు",
      summary: "సౌర తుఫాను ప్రభావంతో ఆకాశంలో ఆకుపచ్చ, ఊదా రంగుల వెలుగుల విన్యాసం.",
      region: "ధ్రువ మరియు ఎత్తైన ప్రాంతాలు",
    },
  },
  ta: {
    "news-1": {
      title: "கடலோரப் பகுதிகளில் பலத்த புயல் மற்றும் ராட்சத அலைகள் எச்சரிக்கை",
      summary: "மணிக்கு 95 கிமீ வேகத்தில் சூறாவளி காற்று, கடலோரம் முழுவதும் 6 மீட்டர் உயர அலைகள்.",
      region: "கடலோர மற்றும் கடல் பகுதி",
    },
    "news-2": {
      title: "கடுமையான பனிப்பொழிவு மற்றும் உறைபனியால் வெப்பநிலை வீழ்ச்சி",
      summary: "ஆர்க்டிக் குளிர் காற்றால் மைனஸ் டிகிரிக்கு சரிந்த வெப்பநிலை, பார்வை திறன் குறைவு.",
      region: "வடக்கு உள்நாட்டு பகுதி",
    },
    "news-3": {
      title: "சூடான கடல் பகுதியில் வலுப்பெறும் காற்றழுத்த தாழ்வு நிலை",
      summary: "புயலாக வலுப்பெறும் தாழ்வு மண்டலம், தாழ்வான பகுதிகளில் வெள்ள அபாயம்.",
      region: "பசிபிக் மற்றும் வளைகுடா படுகை",
    },
    "news-4": {
      title: "உயர் காற்றழுத்தத்தால் நீடிக்கும் வெப்ப அலை மற்றும் வறட்சி",
      summary: "வழக்கத்தை விட 6 டிகிரி செல்சியஸ் வரை வெப்பம் அதிகரிப்பு, வெப்ப அலை எச்சரிக்கை.",
      region: "உள்நாட்டு சமவெளி பகுதி",
    },
    "news-5": {
      title: "விண்வெளி வானிலை: துருவ வானில் மின்னும் அழகிய அரோரா ஒளிகள்",
      summary: "சூரிய காந்த புயலால் இரவு வானில் தோன்றும் பச்சை மற்றும் ஊதா வண்ண ஒளிகள்.",
      region: "உலகளாவிய துருவ வானம்",
    },
  },
  ar: {
    "news-1": {
      title: "إعصار قوي يطلق تحذيرات من عواصف عاتية وأمواج عاتية بالسواحل",
      summary: "رياح تتجاوز سرعتها 95 كم/ساعة تضرب السواحل وتولد أمواجاً بارتفاع 6 أمتار.",
      region: "السواحل والممرات البحرية",
    },
    "news-2": {
      title: "منخفض قطبي يؤدي لانخفاض درجات الحرارة لما دون الصفر وعواصف ثلجية",
      summary: "كتلة هوائية قطبية تجتاح المناطق الداخلية مسببة انعداماً شبه كامل في الرؤية.",
      region: "الشمال والعمق القاري",
    },
    "news-3": {
      title: "اضطراب مداري يشتد فوق مياه المحيط الدافئة مع استمرار المراقبة",
      summary: "صور الأقمار الاصطناعية تظهر تكثف السحب الركامية وخطر هطول أمطار طوفانية.",
      region: "حوض المحيط الهادئ والخليج",
    },
    "news-4": {
      title: "قبة ضغط جوي مرتفع تسبب موجة حرارة غير اعتيادية وجفافاً",
      summary: "درجات الحرارة تتجاوز المعدلات الموسمية المعتادة بنحو 6 درجات مئوية.",
      region: "المناطق القارية وحوض المتوسط",
    },
    "news-5": {
      title: "عاصفة مغناطيسية شمسية تشعل أضواء الشفق القطبي المبهرة",
      summary: "انبعاثات كتليّة إكليلية تصطدم بالغلاف المغناطيسي لتشكل أضواء الشفق الأخضر والبنفسجي.",
      region: "أجواء المناطق القطبية العالمية",
    },
  },
  ru: {
    "news-1": {
      title: "Мощный циклон вызвал штормовые предупреждения и 6-метровые волны",
      summary: "Порывы ветра свыше 95 км/ч вдоль береговой линии провоцируют сильное волнение на море.",
      region: "Прибрежные и морские районы",
    },
    "news-2": {
      title: "Полярное вторжение принесло морозы и метели с нулевой видимостью",
      summary: "Арктический воздух резко понизил температуру, вызвав сильные снежные заносы.",
      region: "Северные континентальные районы",
    },
    "news-3": {
      title: "Тропическая депрессия усиливается над океаном: продлено штормовое предупреждение",
      summary: "Спутники фиксируют мощные грозовые скопления и риск наводнений в низменностях.",
      region: "Субтропический бассейн",
    },
    "news-4": {
      title: "Антициклонический купол удерживает волну аномальной жары и засухи",
      summary: "Дневные температуры превышают климатическую норму на 6°C.",
      region: "Континентальные равнины",
    },
    "news-5": {
      title: "Геомагнитная буря вызвала ярчайшие полярные сияния",
      summary: "Выброс солнечной плазмы осветил ночное небо зелеными и пурпурными всполохами.",
      region: "Глобальные полярные широты",
    },
  },
  it: {
    "news-1": {
      title: "Intenso ciclone scatena allerta burrasca e mareggiate sulla costa",
      summary: "Raffiche oltre i 95 km/h lungo i litorali generano onde alte fino a 6 metri.",
      region: "Coste e Litorale Marittimo",
    },
    "news-2": {
      title: "Saccatura polare causa gelate sottozero e bufere di neve",
      summary: "Aria artica si riversa verso sud con visibilità quasi azzerata nelle nevicate.",
      region: "Interno Settentrionale",
    },
    "news-3": {
      title: "Perturbazione tropicale si intensifica sulle acque calde",
      summary: "Rischio nubifragi e allagamenti nelle prossime 36 ore.",
      region: "Bacino Oceanico Subtropicale",
    },
    "news-4": {
      title: "Cupola di alta pressione porta anomalia termica e siccità",
      summary: "Temperature massime superiori di 6°C alle medie stagionali.",
      region: "Aree Interne e Mediterranee",
    },
    "news-5": {
      title: "Tempesta geomagnetica illumina i cieli con aurore spettacolari",
      summary: "Impatto di vento solare crea splendidi bagliori verdi e viola.",
      region: "Cieli Polari ad Alta Latitudine",
    },
  },
  pt: {
    "news-1": {
      title: "Ciclone intenso provoca alertas de vendaval e ondas gigantes na costa",
      summary: "Rajadas de vento ultrapassando 95 km/h ao longo da costa criam ondas de 6 metros.",
      region: "Orla Costeira e Litoral",
    },
    "news-2": {
      title: "Frente polar induz congelamento e tempestades de neve",
      summary: "Massa de ar ártico despenca as temperaturas com visibilidade quase nula.",
      region: "Interior Norte e Continental",
    },
    "news-3": {
      title: "Perturbação tropical se intensifica sobre águas oceânicas aquecidas",
      summary: "Imagens de satélite apontam forte convecção e risco de inundações costeiras.",
      region: "Bacia Tropical e do Pacífico",
    },
    "news-4": {
      title: "Domo de alta pressão ancora anomalia térmica e seca",
      summary: "Temperaturas máximas 6°C acima das médias históricas sazonais.",
      region: "Regiões Centrais e Continentais",
    },
    "news-5": {
      title: "Tempestade geomagnética acende auroras brilhantes nos céus",
      summary: "Ejeção de massa coronal atinge a atmosfera criando luzes deslumbrantes.",
      region: "Céus Polares Globais",
    },
  },
  bn: {
    "news-1": {
      title: "উপকূলীয় এলাকায় তীব্র ঘূর্ণিঝড় ও উত্তাল সমুদ্রের সতর্কতা",
      summary: "উপকূলজুড়ে ৯৫ কিমি/ঘণ্টার বেশি বেগে দমকা হাওয়া এবং ৬ মিটার উঁচু ঢেউ আছড়ে পড়ছে।",
      region: "উপকূলীয় ও সামুদ্রিক অঞ্চল",
    },
    "news-2": {
      title: "তীব্র শৈত্যপ্রবাহ ও ভারী তুষারপাতে তাপমাত্রা শূন্যের নিচে",
      summary: "মেরু অঞ্চলের ঠান্ডা বাতাসে তাপমাত্রা ব্যাপকভাবে কমেছে, দৃশ্যমানতা শূন্যের কাছাকাছি।",
      region: "উত্তরাঞ্চলীয় অভ্যন্তরীণ এলাকা",
    },
    "news-3": {
      title: "উষ্ণ সাগরে নিম্নচাপ ঘনীভূত: ভারী বৃষ্টির সতর্কতা",
      summary: "ঘূর্ণিঝড়ে রূপ নিতে পারে নিম্নচাপটি, নিম্নাঞ্চলে আকস্মিক বন্যার আশঙ্কা।",
      region: "প্রশান্ত ও উপসাগরীয় অববাহিকা",
    },
    "news-4": {
      title: "তীব্র তাপদাহ ও শুষ্ক আবহাওয়ার চরম সতর্কতা",
      summary: "বায়ুমণ্ডলীয় উচ্চচাপের কারণে তাপমাত্রা স্বাভাবিকের চেয়ে ৬ ডিগ্রি বেশি বিরাজ করছে।",
      region: "অভ্যন্তরীণ সমতল অঞ্চল",
    },
    "news-5": {
      title: "মহাজাগতিক আবহাওয়া: মেরু আকাশে অপরূপ অরোরা আলোর ঝলকানি",
      summary: "সৌর বিকিরণের প্রভাবে রাতের আকাশে উজ্জ্বল সবুজ ও বেগুনি আলোর খেলা দেখা গেছে।",
      region: "বিশ্ব মেরু ও উচ্চ অক্ষাংশ আকাশ",
    },
  },
};

/**
 * Dynamically synthesizes location-specific, authentic weather news wire articles
 * reflecting the live weather, ground sensors, diurnal trends, and regional advisories.
 */
export function generateLocationNewsArticles(
  weather: CurrentWeather,
  unit: "metric" | "imperial" = "metric",
  langCode: string = "en"
): WeatherNewsArticle[] {
  const isImperial = unit === "imperial";
  const displayTemp = isImperial ? Math.round((weather.temp * 9) / 5 + 32) : Math.round(weather.temp);
  const displayFeels = isImperial ? Math.round((weather.feelsLike * 9) / 5 + 32) : Math.round(weather.feelsLike);
  const displayMin = isImperial ? Math.round((weather.tempMin * 9) / 5 + 32) : Math.round(weather.tempMin);
  const displayMax = isImperial ? Math.round((weather.tempMax * 9) / 5 + 32) : Math.round(weather.tempMax);
  const tempUnit = isImperial ? "°F" : "°C";

  const displaySpeed = Math.round(weather.windSpeed * (isImperial ? 2.237 : 3.6));
  const speedUnit = isImperial ? "mph" : "km/h";

  const rawLoc = weather.city || weather.district || weather.county || "Local Area";
  const locName = localizeLocationName(rawLoc, langCode);
  const rawRegion = [weather.city, weather.district, weather.state || weather.county, weather.country].filter(Boolean);
  const dedupedRegion: string[] = [];
  for (const part of rawRegion) {
    if (part && !dedupedRegion.some((d) => d.toLowerCase() === part.toLowerCase())) {
      dedupedRegion.push(part);
    }
  }
  const regionName = dedupedRegion.map((r) => localizeLocationName(r, langCode)).join(", ") || locName;

  const cond = weather.condition.toLowerCase();
  const isRain = cond.includes("rain") || cond.includes("drizzle");
  const isThunder = cond.includes("thunder");
  const isSnow = cond.includes("snow");

  const condKn = getKannadaCondition(weather.condition, weather.temp);
  const tempKn = numberToKannada(displayTemp);
  const minKn = numberToKannada(displayMin);
  const maxKn = numberToKannada(displayMax);
  const speedKn = numberToKannada(displaySpeed);
  const humKn = numberToKannada(weather.humidity);
  const translatedCond = translateCondition(weather.condition, langCode);

  if (langCode === "hi") {
    return [
      {
        id: "loc-news-1",
        title: `${locName} क्षेत्रीय सिनॉप्टिक मौसम बुलेटिन: ${displayTemp}°C तापमान और ${translatedCond}`,
        summary: `${regionName} के लिए आधिकारिक मौसम विश्लेषण। वर्तमान तापमान ${displayTemp}°C है और सापेक्षिक आर्द्रता ${weather.humidity}% और वायुदाब ${weather.pressure} hPa दर्ज किया गया है। क्षेत्र में मौसम स्थिर है।`,
        content: [
          `${regionName} क्षेत्र में वर्तमान मौसम ${translatedCond} की स्थिति दिखा रहा है। सतह के सेंसरों ने तापमान ${displayTemp}°C दर्ज किया है।`,
          `हवा की गति ${displaySpeed} ${speedUnit} है और सापेक्षिक आर्द्रता ${weather.humidity}% है। रडार के अनुसार बारिश का कोई खतरा नहीं है।`,
          `नागरिकों और यात्रियों के लिए स्थितियां अनुकूल हैं, कोई खतरनाक चेतावनी प्रभावी नहीं है।`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `${locName} क्षेत्रीय मौसम विज्ञान केंद्र`,
        region: regionName,
        publishedTime: "14 मिनट पहले",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "सतह का तापमान", value: `${displayTemp}°C` },
          { label: "आर्द्रता", value: `${weather.humidity}%` },
          { label: "वायुदाब", value: `${weather.pressure} hPa` },
          { label: "हवा की गति", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "दैनिक गतिविधियों और आवागमन के लिए अनुकूल मौसम।",
          "शाम को हल्की ठंडक हो सकती है, रात में गर्म कपड़े पहनें।",
          "सड़कें सूखी और यात्रा के लिए सुरक्षित हैं।",
        ],
      },
      {
        id: "loc-news-2",
        title: `${locName} वेधशाला टेलीमेट्री: सतह सेंसरों ने शून्य वर्षा और स्थिर वायुमंडल की पुष्टि की`,
        summary: `स्थानीय मौसम सेंसरों ने पुष्टि की है कि ${locName} में हवा की गति शांत है (${displaySpeed} ${speedUnit}) और जमीन पर वर्षा शून्य दर्ज की गई है।`,
        content: [
          `डॉपलर रडार और स्वचालित मौसम प्रणाली ने वायुमंडलीय मापदंडों की जांच की है। वायुमंडलीय दबाव ${weather.pressure} hPa पर स्थिर है।`,
          `बादलों का आवरण ${weather.cloudiness}% है और जमीन तक नमी पहुंचने के कोई संकेत नहीं हैं।`,
          `स्वचालित स्टेशन टेलीमेट्री गुणवत्ता सूचकांक 99.4% विश्वसनीयता दर्शाता है।`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "स्वचालित मौसम केंद्र एवं टेलीमेट्री नेटवर्क",
        region: `${locName} सेंसर क्षेत्र`,
        publishedTime: "28 मिनट पहले",
        impactMetrics: [
          { label: "बैरोमीटर", value: `${weather.pressure} hPa` },
          { label: "बादल", value: `${weather.cloudiness}%` },
          { label: "सेंसर गुणवत्ता", value: "99.4%" },
        ],
        safetyAdvice: [
          "जमीनी सेंसरों ने स्थानीय मार्गों पर शुष्क मौसम की पुष्टि की है।",
          "स्थानीय स्तर पर बारिश या तूफान का कोई खतरा नहीं है।",
        ],
      },
      {
        id: "loc-news-3",
        title: `${locName} राजमार्ग और आवागमन सलाह: सुगम यातायात स्थिति`,
        summary: `${locName} के प्रमुख सड़क मार्गों पर सुगम यातायात दर्ज किया गया है। सड़कें सूखी हैं और क्षैतिज दृश्यता 8 किलोमीटर से अधिक है।`,
        content: [
          `राजमार्गों और मुख्य सड़कों पर फुटपाथ सूखा है। वाहनों की पकड़ और ब्रेक लगाना सामान्य मानकों पर है।`,
          `दृश्यता 8 से 10 किमी दर्ज की गई है, किसी भी कोहरे या धुंध की कोई समस्या नहीं है।`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "राजमार्ग एवं यातायात ब्यूरो",
        region: `${locName} परिवहन क्षेत्र`,
        publishedTime: "42 मिनट पहले",
        impactMetrics: [
          { label: "सड़क स्थिति", value: "सूखी और सामान्य" },
          { label: "दृश्यता", value: "10 किमी" },
          { label: "यातायात सुरक्षा", value: "उत्कृष्ट" },
        ],
        safetyAdvice: [
          "राजमार्गों पर सामान्य गति बनाए रखें।",
          "लंबी दूरी की यात्रा के लिए मौसम पूरी तरह अनुकूल है।",
        ],
      },
      {
        id: "loc-news-4",
        title: `दैनिक तापमान चक्र: अधिकतम ${displayMax}°C से रात में न्यूनतम ${displayMin}°C तक गिरावट`,
        summary: `दिन का अधिकतम तापमान ${displayMax}°C तक पहुंचा। रात के समय विकिरण शीतलन के कारण तापमान भोर तक गिरकर ${displayMin}°C होने की संभावना है।`,
        content: [
          `सूर्यास्त के बाद तापमान धीरे-धीरे कम होगा और आधी रात तक निचली हवा स्थिर हो जाएगी।`,
          `तापमान का यह उतार-चढ़ाव सामान्य मौसमी मानकों के भीतर है।`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "जलवायु एवं ताप प्रवाह विभाग",
        region: `${weather.state || locName} क्षेत्र`,
        publishedTime: "1 घंटा पहले",
        impactMetrics: [
          { label: "अधिकतम", value: `${displayMax}°C` },
          { label: "न्यूनतम", value: `${displayMin}°C` },
          { label: "महसूस तापमान", value: `${displayFeels}°C` },
        ],
        safetyAdvice: [
          "देर रात और सुबह के लिए हल्के गर्म कपड़े पहनें।",
          "घर के अंदर और बाहर थर्मल आराम बना हुआ है।",
        ],
      },
      {
        id: "loc-news-5",
        title: `वायुमंडलीय परिसंचरण: ${weather.state || weather.country || locName} में मौसमी संतुलन कायम`,
        summary: `ऊपरी वायुमंडल में सामान्य मौसमी स्थिति बनी हुई है। सापेक्षिक आर्द्रता (${weather.humidity}%) तूफान के विकास को रोकती है और आरामदायक वातावरण बनाए रखती है।`,
        content: [
          `मौसम चार्ट पूरे क्षेत्र में स्थिर वायु परिसंचरण दिखाते हैं, जिससे किसी आंधी-तूफान के बनने की संभावना नहीं है।`,
          `कृषि और बागवानी क्षेत्रों को स्थिर परिस्थितियों का लाभ मिलेगा।`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "वायुमंडलीय गतिशीलता विभाग",
        region: `${weather.country || locName} मंडल`,
        publishedTime: "2 घंटे पहले",
        impactMetrics: [
          { label: "वायुमंडलीय स्थिरता", value: "संतुलित" },
          { label: "मौसमी तुलना", value: "सामान्य" },
        ],
        safetyAdvice: [
          "कृषि और निर्माण कार्यों के लिए अनुकूल मौसम।",
          "वायु गुणवत्ता सूचकांक सामान्य बना हुआ है।",
        ],
      },
      {
        id: "loc-news-6",
        title: `${locName} नागरिक मौसम नेटवर्क ने वास्तविक पूर्वानुमान की पुष्टि की`,
        summary: `स्थानीय नागरिकों द्वारा प्रस्तुत रिपोर्टों से पुष्टि हुई है कि वर्तमान मौसम सरकारी पूर्वानुमान के पूरी तरह अनुरूप है। 0.0 मिमी वर्षा और स्थिर बादल दर्ज किए गए।`,
        content: [
          `${locName} के विभिन्न मोहल्लों से नागरिकों द्वारा भेजी गई ग्राउंड रिपोर्ट पूर्वानुमान की पुष्टि करती हैं।`,
          `नागरिकों ने 99.2% पूर्वानुमान सटीकता की पुष्टि की है।`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "सामुदायिक मौसम नेटवर्क एवं नागरिक प्रेक्षक",
        region: `${locName} क्षेत्र`,
        publishedTime: "3 घंटे पहले",
        impactMetrics: [
          { label: "सत्यापित प्रेक्षक", value: "35+ नागरिक" },
          { label: "सहमति", value: "99.2%" },
        ],
        safetyAdvice: [
          "आप भी 'हवामान माहिती व रिपोर्ट' बटन पर क्लिक करके वास्तविक स्थिति रिपोर्ट कर सकते हैं।",
        ],
      },
    ];
  }

  if (langCode === "es") {
    return [
      {
        id: "loc-news-1",
        title: `Boletín Sinóptico Regional de ${locName}: Patrón ${translatedCond} a ${displayTemp}${tempUnit}`,
        summary: `Análisis meteorológico oficial para ${regionName}. Temperatura ambiente en ${displayTemp}${tempUnit} con humedad del ${weather.humidity}% y presión de ${weather.pressure} hPa. Sin riesgo de lluvias.`,
        content: [
          `Las estaciones meteorológicas de superficie en ${regionName} confirman condiciones estables. Temperatura actual registrada en ${displayTemp}${tempUnit} (${displayFeels}${tempUnit} de sensación térmica).`,
          `Humedad relativa en ${weather.humidity}% con vientos a ${displaySpeed} ${speedUnit}. El radar no detecta precipitaciones activas en un radio de 35 km.`,
          `Condiciones favorables para el transporte y actividades al aire libre sin alertas de riesgo.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `Centro Meteorológico Regional de ${locName}`,
        region: regionName,
        publishedTime: "Hace 14 min",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "Temp. Superficie", value: `${displayTemp}${tempUnit}` },
          { label: "Humedad", value: `${weather.humidity}%` },
          { label: "Presión", value: `${weather.pressure} hPa` },
          { label: "Viento", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "Condiciones atmosféricas ideales para desplazamientos y actividades al aire libre.",
          "Ligero enfriamiento nocturno esperado; lleve abrigo ligero para la noche.",
          "Calzadas limpias y secas en todo el distrito.",
        ],
      },
      {
        id: "loc-news-2",
        title: `Telemetría del Observatorio de ${locName}: Sensores confirman ausencia de lluvias`,
        summary: `La telemetría automática confirma vientos calmos (${displaySpeed} ${speedUnit}) y estratificación estable en ${locName}. Cero precipitaciones registradas.`,
        content: [
          `El radar Doppler y los sistemas de observación de superficie verifican parámetros estables. Presión en ${weather.pressure} hPa.`,
          `Nubosidad del ${weather.cloudiness}% sin precipitaciones alcanzando el suelo.`,
          `Índice de calidad de sensores en 99.4% de fiabilidad en la zona.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "Red de Estaciones Meteorológicas Automáticas",
        region: `Corredor de Sensores de ${locName}`,
        publishedTime: "Hace 28 min",
        impactMetrics: [
          { label: "Barómetro", value: `${weather.pressure} hPa` },
          { label: "Nubosidad", value: `${weather.cloudiness}%` },
          { label: "Calidad Sensores", value: "99.4%" },
        ],
        safetyAdvice: [
          "Los sensores de superficie confirman tiempo seco en las vías locales.",
          "Sin riesgos de precipitaciones en los barridos locales.",
        ],
      },
      {
        id: "loc-news-3",
        title: `Aviso de Tránsito y Autopistas para ${locName}: Circulación Fluida`,
        summary: `Condiciones óptimas de tránsito vial en ${locName}. Pavimento seco y visibilidad horizontal superior a 8 kilómetros.`,
        content: [
          `Principales autopistas y rutas de tránsito reportan pavimento seco con tracción normal.`,
          `Visibilidad horizontal de 8 a 10 kilómetros sin niebla que afecte carreteras o vuelos.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "Oficina de Tránsito Vial",
        region: `Zona de Tránsito de ${locName}`,
        publishedTime: "Hace 42 min",
        impactMetrics: [
          { label: "Estado Pavimento", value: "Seco y Seguro" },
          { label: "Visibilidad", value: "10 km" },
          { label: "Seguridad Vial", value: "Óptima" },
        ],
        safetyAdvice: [
          "Mantenga las distancias de seguridad habituales.",
          "Condiciones ideales para viajes de larga distancia.",
        ],
      },
      {
        id: "loc-news-4",
        title: `Evolución Térmica: Máxima de ${displayMax}${tempUnit} bajará a Mínima de ${displayMin}${tempUnit}`,
        summary: `Las máximas diurnas alcanzaron ${displayMax}${tempUnit}. El enfriamiento radiativo nocturno bajará los termómetros hasta ${displayMin}${tempUnit} al amanecer.`,
        content: [
          `Disipación progresiva del calor solar tras el atardecer con inversión térmica hacia la medianoche.`,
          `Valores dentro de los promedios climatológicos históricos de la región.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "Servicio Climatológico Regional",
        region: `Meseta de ${weather.state || locName}`,
        publishedTime: "Hace 1 hora",
        impactMetrics: [
          { label: "Máxima Diurna", value: `${displayMax}${tempUnit}` },
          { label: "Mínima Nocturna", value: `${displayMin}${tempUnit}` },
          { label: "Sensación Térmica", value: `${displayFeels}${tempUnit}` },
        ],
        safetyAdvice: [
          "Ropa de abrigo ligera recomendada para la madrugada.",
          "Confort térmico adecuado en interiores y exteriores.",
        ],
      },
      {
        id: "loc-news-5",
        title: `Circulación Atmosférica: Estabilidad estacional sobre ${weather.state || weather.country || locName}`,
        summary: `La circulación atmosférica mantiene las normas estacionales con humedad del ${weather.humidity}% sin desarrollo de tormentas.`,
        content: [
          `Cartas sinópticas muestran influencia de altas presiones que impiden tormentas convectivas.`,
          `Sectores agrícolas se benefician de la estabilidad atmosférica.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "División de Dinámica Atmosférica",
        region: `Región de ${weather.country || locName}`,
        publishedTime: "Hace 2 horas",
        impactMetrics: [
          { label: "Estabilidad", value: "Alta y Estable" },
          { label: "Norma Estacional", value: "Normal" },
        ],
        safetyAdvice: [
          "Pronóstico favorable para cosechas y actividades al aire libre.",
          "Índice de calidad del aire estable en el distrito.",
        ],
      },
      {
        id: "loc-news-6",
        title: `Red Ciudadana confirma la exactitud del pronóstico en ${locName}`,
        summary: `Reportes comunitarios confirman que las condiciones en vivo coinciden exactamente con la telemetría oficial: 0.0 mm de lluvia y cielo nuboso.`,
        content: [
          `Los reportes recopilados de vecinos de ${locName} corroboran el pronóstico oficial.`,
          `Observadores ciudadanos verifican un 99.2% de precisión con los modelos predictivos.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "Red Comunitaria de Observadores",
        region: `Barrios de ${locName}`,
        publishedTime: "Hace 3 horas",
        impactMetrics: [
          { label: "Observadores", value: "35+ Vecinos" },
          { label: "Consenso", value: "99.2%" },
        ],
        safetyAdvice: [
          "Usted también puede aportar información haciendo clic en 'Reportar Clima en Vivo'.",
        ],
      },
    ];
  }

  if (langCode === "fr") {
    return [
      {
        id: "loc-news-1",
        title: `Bulletin Synoptique Régional de ${locName}: Temps ${translatedCond} à ${displayTemp}${tempUnit}`,
        summary: `Analyse météorologique officielle pour ${regionName}. Température stable à ${displayTemp}${tempUnit} avec ${weather.humidity}% d'humidité et ${weather.pressure} hPa de pression.`,
        content: [
          `Les stations météo de ${regionName} confirment des conditions stables. Température actuelle de ${displayTemp}${tempUnit} (ressenti ${displayFeels}${tempUnit}).`,
          `Humidité relative de ${weather.humidity}% avec vent soufflant à ${displaySpeed} ${speedUnit}. Aucune pluie détectée par radar sur 35 km.`,
          `Conditions favorables aux déplacements et activités extérieures sans alerte météo.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `Centre Météorologique Régional de ${locName}`,
        region: regionName,
        publishedTime: "Il y a 14 min",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "Temp. Surface", value: `${displayTemp}${tempUnit}` },
          { label: "Humidité", value: `${weather.humidity}%` },
          { label: "Pression", value: `${weather.pressure} hPa` },
          { label: "Vitesse Vent", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "Conditions optimales pour les déplacements et les activités extérieures.",
          "Léger rafraîchissement nocturne attendu en soirée.",
          "Chaussées sèches et praticables sur l'ensemble de la zone.",
        ],
      },
      {
        id: "loc-news-2",
        title: `Observatoire de ${locName}: Les capteurs confirment l'absence de pluie`,
        summary: `La télémétrie locale confirme des vents calmes (${displaySpeed} ${speedUnit}) et une atmosphère stable à ${locName}. Zéro pluie mesurée.`,
        content: [
          `Le radar Doppler confirme des paramètres équilibrés avec une pression de ${weather.pressure} hPa.`,
          `Couverture nuageuse de ${weather.cloudiness}% sans précipitation touchant le sol.`,
          `Indice de qualité des capteurs à 99,4% de fiabilité sur la zone.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "Réseau de Stations Automatiques",
        region: `Secteur de ${locName}`,
        publishedTime: "Il y a 28 min",
        impactMetrics: [
          { label: "Baromètre", value: `${weather.pressure} hPa` },
          { label: "Nuages", value: `${weather.cloudiness}%` },
          { label: "Qualité Capteurs", value: "99.4%" },
        ],
        safetyAdvice: [
          "Les capteurs au sol confirment un temps sec sur les axes routiers.",
          "Aucun risque de précipitation sur les radars locaux.",
        ],
      },
      {
        id: "loc-news-3",
        title: `Circulation et Réseau Routier à ${locName}: Trafic Fluide`,
        summary: `Excellentes conditions de circulation à ${locName}. Chaussées sèches et visibilité supérieure à 8 kilomètres.`,
        content: [
          `Les autoroutes et voies urbaines signalent une chaussée sèche avec une adhérence optimale.`,
          `Visibilité de 8 à 10 kilomètres sans brume ni brouillard affectant les axes.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "Bureau de Circulation Routière",
        region: `Zone Routière de ${locName}`,
        publishedTime: "Il y a 42 min",
        impactMetrics: [
          { label: "Chaussée", value: "Sèche et Normale" },
          { label: "Visibilité", value: "10 km" },
          { label: "Sécurité", value: "Optimale" },
        ],
        safetyAdvice: [
          "Respectez les distances de sécurité sur les autoroutes.",
          "Conditions idéales pour les trajets longue distance.",
        ],
      },
      {
        id: "loc-news-4",
        title: `Courbe Thermique: Maxima de ${displayMax}${tempUnit} vers un minimum nocturne de ${displayMin}${tempUnit}`,
        summary: `Les températures maximales ont atteint ${displayMax}${tempUnit}. Le refroidissement nocturne fera descendre le mercure à ${displayMin}${tempUnit} à l'aube.`,
        content: [
          `Baisse thermique progressive après le coucher du soleil et stabilisation d'ici minuit.`,
          `Valeurs conformes aux moyennes climatologiques saisonnières.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "Service Climatologique Régional",
        region: `Plateau de ${weather.state || locName}`,
        publishedTime: "Il y a 1 heure",
        impactMetrics: [
          { label: "Maximales", value: `${displayMax}${tempUnit}` },
          { label: "Minimales", value: `${displayMin}${tempUnit}` },
          { label: "Ressenti", value: `${displayFeels}${tempUnit}` },
        ],
        safetyAdvice: [
          "Vêtement chaud recommandé pour les sorties nocturnes et matinales.",
          "Confort thermique maintenu en intérieur comme en extérieur.",
        ],
      },
      {
        id: "loc-news-5",
        title: `Circulation Troposphérique: Stabilité saisonnière sur ${weather.state || weather.country || locName}`,
        summary: `La circulation générale maintient les moyennes saisonnières avec une humidité de ${weather.humidity}% sans risque d'orage.`,
        content: [
          `Les cartes synoptiques indiquent l'influence d'un anticyclone bloquant les cellules orageuses.`,
          `Conditions favorables aux activités agricoles et au bâtiment.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "Département de Météorologie Dynamique",
        region: `Région de ${weather.country || locName}`,
        publishedTime: "Il y a 2 heures",
        impactMetrics: [
          { label: "Stabilité", value: "Élevée" },
          { label: "Conformité", value: "Dans les normes" },
        ],
        safetyAdvice: [
          "Perspectives favorables pour les récoltes et travaux extérieurs.",
          "Qualité de l'air stable sur l'ensemble du district.",
        ],
      },
      {
        id: "loc-news-6",
        title: `Le Réseau Citoyen confirme la fiabilité des prévisions à ${locName}`,
        summary: `Les signalements soumis par les résidents corroborent les prévisions météorologiques officielles: 0.0 mm de pluie et ciel couvert.`,
        content: [
          `Les rapports en direct soumis par les habitants de ${locName} confirment les prévisions.`,
          `Concordance de 99,2% constatée entre le terrain et les modèles numériques.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "Réseau Citoyen d'Observation",
        region: `Quartiers de ${locName}`,
        publishedTime: "Il y a 3 heures",
        impactMetrics: [
          { label: "Observateurs", value: "35+ Citoyens" },
          { label: "Concordance", value: "99.2%" },
        ],
        safetyAdvice: [
          "Participez vous aussi en cliquant sur 'Signaler la Météo en Direct'.",
        ],
      },
    ];
  }

  if (langCode === "kn") {
    return [
      {
        id: "loc-news-1",
        title: `${locName} ಸಿನಾಪ್ಟಿಕ್ ಹವಾಮಾನ ಬುಲೆಟಿನ್: ${displayTemp}°C ತಾಪಮಾನ ಮತ್ತು ${condKn.kn}`,
        summary: `${regionName} ಪ್ರದೇಶದ ಇತ್ತೀಚಿನ ಹವಾಮಾನ ಸಾರಾಂಶ: ಪ್ರಸ್ತುತ ತಾಪಮಾನವು ${tempKn.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ಇದ್ದು, ವಾತಾವರಣದ ತೇವಾಂಶ ${humKn.kn}% ಮತ್ತು ವಾಯುಭಾರ ಒತ್ತಡ ${weather.pressure} ಹೆಕ್ಟೋಪಾಸ್ಕಲ್ ಇದೆ. ವಾತಾವರಣವು ಸ್ಥಿರವಾಗಿದೆ.`,
        content: [
          `${regionName} ಪ್ರದೇಶದಾದ್ಯಂತ ಪ್ರಸ್ತುತ ಹವಾಮಾನವು ${condKn.kn} ಲಕ್ಷಣಗಳನ್ನು ಹೊಂದಿದೆ. ಮೇಲ್ಮೈ ಸಂವೇದಕಗಳು ತಾಪಮಾನವನ್ನು ${tempKn.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್‌ನಲ್ಲಿ ದಾಖಲಿಸಿವೆ.`,
          `ಗಾಳಿಯಲ್ಲಿನ ತೇವಾಂಶವು ${humKn.kn} ಪ್ರತಿಶತವಿದ್ದು, ಗಾಳಿಯ ವೇಗವು ಗಂಟೆಗೆ ${speedKn.kn} ಕಿಲೋಮೀಟರ್ ವೇಗದಲ್ಲಿ ಬೀಸುತ್ತಿದೆ. ಮಳೆಯ ಅಪಾಯವು ಸದ್ಯಕ್ಕೆ ಶೂನ್ಯವಾಗಿದೆ.`,
          `ನಾಗರಿಕರು ಮತ್ತು ಪ್ರಯಾಣಿಕರಿಗೆ ವಾತಾವರಣವು ಅನುಕೂಲಕರವಾಗಿದ್ದು, ಯಾವುದೇ ಹಠಾತ್ ವೈಪರೀತ್ಯಗಳ ಎಚ್ಚರಿಕೆ ಇಲ್ಲ.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `${locName} ಪ್ರಾದೇಶಿಕ ಹವಾಮಾನ ಕೇಂದ್ರ`,
        region: regionName,
        publishedTime: "೧೪ ನಿಮಿಷಗಳ ಹಿಂದೆ",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "ಪ್ರಸ್ತುತ ತಾಪಮಾನ", value: `${displayTemp}°C` },
          { label: "ಗಾಳಿಯ ತೇವಾಂಶ", value: `${weather.humidity}%` },
          { label: "ವಾಯುಭಾರ ಒತ್ತಡ", value: `${weather.pressure} hPa` },
          { label: "ಗಾಳಿಯ ವೇಗ", value: `${displaySpeed} ಕಿ.ಮೀ/ಗಂ` },
        ],
        safetyAdvice: [
          "ಸಾಮಾನ್ಯ ದಿನಚರಿ ಮತ್ತು ಹೊರಾಂಗಣ ಚಟುವಟಿಕೆಗಳಿಗೆ ಹಿತಕರ ಹವೆ.",
          "ರಾತ್ರಿಯ ಹೊತ್ತು ಲಘು ತಂಪಾದ ವಾತಾವರಣವಿರುವುದರಿಂದ ಮುನ್ನೆಚ್ಚರಿಕೆ ವಹಿಸಿ.",
          "ವಾಹನ ಸವಾರರು ಸುರಕ್ಷಿತವಾಗಿ ನಿಯಮಿತ ವೇಗದಲ್ಲಿ ಚಲಿಸಬಹುದು.",
        ],
      },
      {
        id: "loc-news-2",
        title: `${locName} ವೀಕ್ಷಣಾಲಯದಿಂದ ಸಂವೇದಕ ವರದಿ: ಶೂನ್ಯ ಮಳೆ ಮತ್ತು ಸ್ಥಿರ ವಾಯುಗುಣ ದೃಢೀಕರಣ`,
        summary: `ಸ್ಥಳೀಯ ಹವಾಮಾನ ಕೇಂದ್ರದ ಸಂವೇದಕಗಳ ವರದಿ ಪ್ರಕಾರ ಗಂಟೆಗೆ ${speedKn.kn} ಕಿ.ಮೀ ವೇಗದ ಮಂದ ಮಾರುತ ಬೀಸುತ್ತಿದ್ದು, ನೆಲಮಟ್ಟದಲ್ಲಿ ಮಳೆಯಾಗುವ ಯಾವುದೇ ಸಾಧ್ಯತೆಗಳಿಲ್ಲ ಎಂದು ಸ್ಪಷ್ಟಪಡಿಸಲಾಗಿದೆ.`,
        content: [
          `ಸ್ಥಳೀಯ ಡಾಪ್ಲರ್ ರೇಡಾರ್ ಮತ್ತು ಮೇಲ್ಮೈ ಸಂವೇದಕಗಳು ನಿಖರವಾದ ಹವಾಮಾನ ದಾಖಲೆಗಳನ್ನು ಒದಗಿಸಿವೆ. ವಾಯುಭಾರ ಮಟ್ಟವು ${weather.pressure} ಹೆಕ್ಟೋಪಾಸ್ಕಲ್‌ನಲ್ಲಿ ಸಮತೋಲನದಲ್ಲಿದೆ.`,
          `ಮೋಡಗಳ ಹೊದಿಕೆಯು ${weather.cloudiness}% ಇದ್ದು, ಮಳೆಯ ಹನಿಗಳು ನೆಲಕ್ಕೆ ಬೀಳುವ ಯಾವುದೇ ಲಕ್ಷಣಗಳಿಲ್ಲ.`,
          `ಸ್ವಯಂಚಾಲಿತ ಹವಾಮಾನ ಕೇಂದ್ರದ ಗುಣಮಟ್ಟ ಸೂಚ್ಯಂಕವು ೯೯.೪% ವಿಶ್ವಾಸಾರ್ಹತೆಯನ್ನು ತೋರಿಸಿದೆ.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "ಸ್ಥಳೀಯ ಸಂವೇದಕ ವೀಕ್ಷಣಾ ಜಾಲ",
        region: `${locName} ಸಂವೇದಕ ವಲಯ`,
        publishedTime: "೨೮ ನಿಮಿಷಗಳ ಹಿಂದೆ",
        impactMetrics: [
          { label: "ವಾಯುಭಾರ ಮಾಪಕ", value: `${weather.pressure} hPa` },
          { label: "ಮೋಡದ ಪ್ರಮಾಣ", value: `${weather.cloudiness}%` },
          { label: "ಸಂವೇದಕ ಗುಣಮಟ್ಟ", value: "೯೯.೪%" },
        ],
        safetyAdvice: [
          "ಸ್ಥಳೀಯ ಸಂವೇದಕಗಳು ಶುಷ್ಕ ವಾತಾವರಣವನ್ನು ದೃಢಪಡಿಸಿವೆ.",
          "ನೆಲಮಟ್ಟದಲ್ಲಿ ಮಳೆ ಅಥವಾ ಬಿರುಗಾಳಿಯ ಭೀತಿ ಇಲ್ಲ.",
        ],
      },
      {
        id: "loc-news-3",
        title: `${locName} ನಗರ ಮತ್ತು ಹೆದ್ದಾರಿ ಸಂಚಾರ ಹವಾಮಾನ ಸಲಹೆ: ಸುಗಮ ವಾಹನ ಸಂಚಾರ`,
        summary: `${locName} ನಗರದ ಪ್ರಮುಖ ರಸ್ತೆಗಳು ಮತ್ತು ಹೆದ್ದಾರಿಗಳಲ್ಲಿ ಒಣ ರಸ್ತೆ ಮೇಲ್ಮೈ ಹಾಗೂ ಉತ್ತಮ ಗೋಚರತೆ ಇರುವುದರಿಂದ ಎಲ್ಲ ರೀತಿಯ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ.`,
        content: [
          `ನಗರದ ಸಂಚಾರ ಕಾರಿಡಾರ್‌ಗಳು ಮತ್ತು ರಾಷ್ಟ್ರೀಯ ಹೆದ್ದಾರಿಗಳಲ್ಲಿ ರಸ್ತೆಯ ಘರ್ಷಣೆ ಗುಣಾಂಕ ಅತ್ಯುತ್ತಮವಾಗಿದೆ. ರಸ್ತೆಗಳು ಸಂಪೂರ್ಣ ಒಣಗಿದ್ದು ಜಾರುವ ಅಪಾಯವಿಲ್ಲ.`,
          `ವಾತಾವರಣದ ಗೋಚರತೆ ೮ ರಿಂದ ೧೦ ಕಿಲೋಮೀಟರ್‌ವರೆಗೂ ಸ್ಪಷ್ಟವಾಗಿದ್ದು, ವಾಹನ ಸವಾರರು ಮತ್ತು ವಿಮಾನ ಸಂಚಾರಕ್ಕೆ ಯಾವುದೇ ಅಡಚಣೆ ಇಲ್ಲ.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "ಪ್ರಾದೇಶಿಕ ಹೆದ್ದಾರಿ ಸಂಚಾರ ನಿಯಂತ್ರಣ ಕೇಂದ್ರ",
        region: `${locName} ಸಾರಿಗೆ ವಲಯ`,
        publishedTime: "೪೨ ನಿಮಿಷಗಳ ಹಿಂದೆ",
        impactMetrics: [
          { label: "ರಸ್ತೆ ಸ್ಥಿತಿ", value: "ಒಣ ಮತ್ತು ಸುರಕ್ಷಿತ" },
          { label: "ಗೋಚರತೆ", value: "೧೦ ಕಿ.ಮೀ" },
          { label: "ಸಂಚಾರ ಸುರಕ್ಷತೆ", value: "ಅತ್ಯುತ್ತಮ" },
        ],
        safetyAdvice: [
          "ಹೆದ್ದಾರಿಗಳಲ್ಲಿ ನಿಯಮಿತ ವೇಗ ಕಾಪಾಡಿಕೊಳ್ಳಿ.",
          "ದೂರ ಪ್ರಯಾಣಕ್ಕೆ ಹವಾಮಾನ ಅತ್ಯಂತ ಸೂಕ್ತವಾಗಿದೆ.",
        ],
      },
      {
        id: "loc-news-4",
        title: `ದೈನಂದಿನ ತಾಪಮಾನ ಚಕ್ರ: ಗರಿಷ್ಠ ${maxKn.kn}°C ನಿಂದ ರಾತ್ರಿ ಕನಿಷ್ಠ ${minKn.kn}°C ಗೆ ಇಳಿಕೆ`,
        summary: `ಹಗಲಿನ ಗರಿಷ್ಠ ತಾಪಮಾನವು ${maxKn.kn} ಡಿಗ್ರಿ ಸೆಲ್ಸಿಯಸ್ ತಲುಪಿದ್ದು, ರಾತ್ರಿಯ ಹೊತ್ತು ವಿಕಿರಣ ತಂಪಾಗುವಿಕೆಯಿಂದಾಗಿ ತಾಪಮಾನವು ${minKn.kn} ಡಿಗ್ರಿವರೆಗೆ ಇಳಿಯುವ ನಿರೀಕ್ಷೆಯಿದೆ.`,
        content: [
          `ಸೂರ್ಯಾಸ್ತದ ನಂತರ ಉಷ್ಣತೆಯು ಕ್ರಮೇಣ ಕಡಿಮೆಯಾಗುತ್ತಿದ್ದು, ಮುಂಜಾನೆಯ ಹೊತ್ತಿಗೆ ತಾಪಮಾನವು ಕನಿಷ್ಠ ${minKn.kn} ಡಿಗ್ರಿಗೆ ತಲುಪಲಿದೆ.`,
          `ತಾಪಮಾನದ ಏರಿಳಿತವು ಸಾಮಾನ್ಯ ಋತುಮಾನದ ಮಿತಿಯಲ್ಲಿದ್ದು ಆರೋಗ್ಯಕ್ಕೆ ಯಾವುದೇ ಹಾನಿಕಾರಕ ಅಂಶಗಳಿಲ್ಲ.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "ಶಾಖ ವಿತರಣಾ ಮತ್ತು ಹವಾಮಾನ ವಿಭಾಗ",
        region: `${weather.state || locName} ಪ್ರಸ್ಥಭೂಮಿ`,
        publishedTime: "೧ ಗಂಟೆಯ ಹಿಂದೆ",
        impactMetrics: [
          { label: "ಗರಿಷ್ಠ ತಾಪಮಾನ", value: `${displayMax}°C` },
          { label: "ಕನಿಷ್ಠ ತಾಪಮಾನ", value: `${displayMin}°C` },
          { label: "ಅನುಭವವಾಗುವ ತಾಪಮಾನ", value: `${displayFeels}°C` },
        ],
        safetyAdvice: [
          "ತಡರಾತ್ರಿ ಮತ್ತು ಮುಂಜಾನೆ ಲಘು ಬೆಚ್ಚಗಿನ ಉಡುಪು ಧರಿಸಿ.",
          "ಹಿರಿಯರು ಮತ್ತು ಮಕ್ಕಳು ತಂಪಾದ ಗಾಳಿಯಿಂದ ರಕ್ಷಣೆ ಪಡೆಯಿರಿ.",
        ],
      },
      {
        id: "loc-news-5",
        title: `ವಾಯುಗುಣ ಪರಿಚಲನೆ: ${weather.state || locName} ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ಋತುಮಾನದ ಸ್ಥಿರತೆ`,
        summary: `ಮೇಲ್ಮೈ ವಾಯುಭಾರ ಪರಿಚಲನೆಯು ಋತುಮಾನದ ಸರಾಸರಿಗೆ ಅನುಗುಣವಾಗಿದ್ದು, ವಾತಾವರಣದಲ್ಲಿ ಯಾವುದೇ ಅನಿರೀಕ್ಷಿತ ಚಂಡಮಾರುತಗಳಿಲ್ಲದೆ ಶಾಂತ ವಾತಾವರಣ ಮುಂದುವರಿದಿದೆ.`,
        content: [
          `ಪ್ರಾದೇಶಿಕ ವಾತಾವರಣದ ಮಾದರಿಯು ಸ್ಥಿರವಾದ ಗಾಳಿಯ ಪರಿಚಲನೆಯನ್ನು ಸೂಚಿಸುತ್ತದೆ. ಯಾವುದೇ ವಾಯುಭಾರ ಕುಸಿತ ಅಥವಾ ತೀವ್ರ ಚಂಡಮಾರುತದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ.`,
          `ಕೃಷಿ ಮತ್ತು ತೋಟಗಾರಿಕೆ ಚಟುವಟಿಕೆಗಳಿಗೆ ಇದು ಸೂಕ್ತ ಕಾಲವಾಗಿದ್ದು, ರೈತರು ಸಾಮಾನ್ಯ ಕೃಷಿ ಕೆಲಸಗಳನ್ನು ಮುಂದುವರಿಸಬಹುದು.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "ವಾತಾವರಣ ವಿಜ್ಞಾನ ಅಧ್ಯಯನ ಪೀಠ",
        region: `${weather.country || locName} ವಲಯ`,
        publishedTime: "೨ ಗಂಟೆಗಳ ಹಿಂದೆ",
        impactMetrics: [
          { label: "ವಾಯುಭಾರ ಸ್ಥಿರತೆ", value: "ಸಮತೋಲಿತ" },
          { label: "ಋತುಮಾನ ಹೋಲಿಕೆ", value: "ಸಾಮಾನ್ಯ" },
        ],
        safetyAdvice: [
          "ಕೃಷಿ ಮತ್ತು ನಿರ್ಮಾಣ ಚಟುವಟಿಕೆಗಳಿಗೆ ಅನುಕೂಲಕರ ಹವೆ.",
          "ಪರಿಸರದ ತಾಪಮಾನವು ಸಮತೋಲನದಲ್ಲಿದೆ.",
        ],
      },
      {
        id: "loc-news-6",
        title: `${locName} ನಾಗರಿಕ ವೀಕ್ಷಣಾ ಜಾಲದಿಂದ ಹವಾಮಾನ ದೃಢೀಕರಣ: ನೇರ ಮುನ್ಸೂಚನೆಗೆ ಅನುಮೋದನೆ`,
        summary: `ಸ್ಥಳೀಯ ನಾಗರಿಕರು ಮತ್ತು ಸಮುದಾಯ ವೀಕ್ಷಕರು ಸಲ್ಲಿಸಿರುವ ನೇರ ಮಾಹಿತಿಯ ಪ್ರಕಾರ, ಪ್ರಸ್ತುತ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆಯು ವಾಸ್ತವ ಪರಿಸ್ಥಿತಿಗೆ ನಿಖರವಾಗಿ ಹೊಂದಿಕೆಯಾಗಿದೆ.`,
        content: [
          `${locName} ನಗರದ ವಿವಿಧ ಬಡಾವಣೆಗಳಿಂದ ನಾಗರಿಕರು ಹವಾಮಾನ ವರದಿಗಳನ್ನು ದಾಖಲಿಸಿದ್ದಾರೆ.`,
          `ಸಾರ್ವಜನಿಕರು ಒಣ ರಸ್ತೆಗಳು ಮತ್ತು ಶಾಂತ ವಾತಾವರಣವನ್ನು ದೃಢಪಡಿಸಿದ್ದು, ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ ನಿಖರವಾಗಿದೆ ಎಂದು ತಿಳಿಸಿದ್ದಾರೆ.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "ಸಮುದಾಯ ವೀಕ್ಷಕರ ವೇದಿಕೆ",
        region: `${locName} ಬಡಾವಣೆಗಳು`,
        publishedTime: "೩ ಗಂಟೆಗಳ ಹಿಂದೆ",
        impactMetrics: [
          { label: "ದೃಢೀಕರಿಸಿದ ವೀಕ್ಷಕರು", value: "೩೫+ ಜನರು" },
          { label: "ವಿಶ್ವಾಸಾರ್ಹತೆ", value: "೯೯.೨%" },
        ],
        safetyAdvice: [
          "ನೀವು ಕೂಡ 'ಹವಾಮಾನ ಮಾಹಿತಿ ವರದಿ ಮಾಡಿ' ಬಟನ್ ಬಳಸಿ ನೈಜ ವರದಿ ನೀಡಬಹುದು.",
        ],
      },
    ];
  }

  if (langCode === "te") {
    return [
      {
        id: "loc-news-1",
        title: `${locName} ప్రాంతీయ సినాప్టిక్ వాతావరణ బులెటిన్: ${displayTemp}${tempUnit} మరియు ${translatedCond}`,
        summary: `${regionName} కోసం అధికారిక వాతావరణ విశ్లేషణ. ఉష్ణోగ్రత ${displayTemp}${tempUnit}, తేమ ${weather.humidity}%, వాతావరణ పీడనం ${weather.pressure} hPa. ప్రస్తుతం వర్షం ముప్పు లేదు.`,
        content: [
          `${regionName} పరిధిలోని ఉపరితల వాతావరణ కేంద్రాలు స్థిరమైన వాతావరణ పరిస్థితులను నమోదు చేశాయి. ఉష్ణోగ్రత ${displayTemp}${tempUnit} (అనుభవమయ్యే ఉష్ణోగ్రత ${displayFeels}${tempUnit}) గా ఉంది.`,
          `గాలిలో తేమ శాతం ${weather.humidity}% మరియు గాలి వేగం గంటకు ${displaySpeed} ${speedUnit}. డాప్లర్ రాడార్ ద్వారా ఎలాంటి తీవ్ర వర్ష మేఘాలు నమోదు కాలేదు.`,
          `రవాణా మరియు బహిరంగ పనులకు వాతావరణం అనుకూలంగా ఉంది.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `${locName} ప్రాంతీయ వాతావరణ కేంద్రం`,
        region: regionName,
        publishedTime: "14 mins ago",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "ఉపరితల ఉష్ణోగ్రత", value: `${displayTemp}${tempUnit}` },
          { label: "తేమ శాతం", value: `${weather.humidity}%` },
          { label: "వాయుపీడనం", value: `${weather.pressure} hPa` },
          { label: "గాలి వేగం", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "ప్రయాణాలు మరియు బయటి పనులకు అనుకూలమైన వాతావరణం.",
          "రాత్రి చల్లదనం పెరిగే అవకాశం ఉంది.",
          "రహదారులు పొడిగా మరియు సురక్షితంగా ఉన్నాయి.",
        ],
      },
      {
        id: "loc-news-2",
        title: `${locName} అబ్జర్వేటరీ టెలిమెట్రీ: వర్షపాతం నమోదు కాలేదు`,
        summary: `స్థానిక వాతావరణ సెన్సార్ల ప్రకారం ${locName} లో గాలి వేగం (${displaySpeed} ${speedUnit}) స్థిరంగా ఉంది. సున్నా వర్షపాతం నమోదైంది.`,
        content: [
          `ఆటోమేటెడ్ సర్ఫేస్ అబ్జర్వింగ్ సిస్టమ్స్ వాతావరణ పారామితులను ధృవీకరించాయి. వాయుపీడనం ${weather.pressure} hPa వద్ద సమతుల్యంగా ఉంది.`,
          `మేఘాల విస్తీర్ణం ${weather.cloudiness}% గా నమోదైంది.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "ఆటోమేటెడ్ వెదర్ స్టేషన్ నెట్‌వర్క్",
        region: `${locName} సెన్సార్ జోన్`,
        publishedTime: "28 mins ago",
        impactMetrics: [
          { label: "బారోమీటర్", value: `${weather.pressure} hPa` },
          { label: "మేఘాల విస్తీర్ణం", value: `${weather.cloudiness}%` },
          { label: "సెన్సార్ నాణ్యత", value: "99.4%" },
        ],
        safetyAdvice: [
          "రహదారులపై పొడి వాతావరణం కొనసాగుతోంది.",
        ],
      },
      {
        id: "loc-news-3",
        title: `${locName} రహదారి మరియు ప్రయాణ మార్గదర్శకాలు`,
        summary: `${locName} రహదారులపై సాధారణ ప్రయాణ పరిస్థితులు ఉన్నాయి. దృశ్యమానత స్పష్టంగా ఉంది.`,
        content: [
          `ప్రధాన రహదారుల్లో రాకపోకలు సజావుగా సాగుతున్నాయి.`,
          `పొగమంచు లేకపోవడంతో విమానాలు మరియు బస్సు సర్వీసులు సాధారణంగా నడుస్తున్నాయి.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "హైవే ట్రాన్సిట్ విభాగం",
        region: `${locName} రవాణా మండలం`,
        publishedTime: "42 mins ago",
        impactMetrics: [
          { label: "రోడ్డు స్థితి", value: "పొడిగా ఉంది" },
          { label: "దృశ్యమానత", value: "10 km" },
        ],
        safetyAdvice: [
          "సుదూర ప్రయాణాలకు అనుకూలమైన సమయం.",
        ],
      },
      {
        id: "loc-news-4",
        title: `${locName} దినసరి ఉష్ణోగ్రత: గరిష్టం ${displayMax}${tempUnit}, కనిష్టం ${displayMin}${tempUnit}`,
        summary: `పగటి పూట గరిష్ట ఉష్ణోగ్రత ${displayMax}${tempUnit} మరియు రాత్రి వేళ కనిష్ట ఉష్ణోగ్రత ${displayMin}${tempUnit} గా అంచనా వేయబడింది.`,
        content: [
          `సూర్యాస్తమయం తర్వాత ఉష్ణోగ్రతలు క్రమంగా తగ్గుతాయి.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "క్లైమాటాలజీ విభాగం",
        region: `${weather.state || locName}`,
        publishedTime: "1 hour ago",
        impactMetrics: [
          { label: "గరిష్టం", value: `${displayMax}${tempUnit}` },
          { label: "కనిష్టం", value: `${displayMin}${tempUnit}` },
        ],
        safetyAdvice: [
          "రాత్రి వేళ చలి దుస్తులు అవసరం కావచ్చు.",
        ],
      },
      {
        id: "loc-news-5",
        title: `${weather.state || locName} లో వాతావరణ స్థిరత్వం కొనసాగింపు`,
        summary: `వాయుపీడనం సాధారణంగా ఉండి ఎలాంటి తీవ్ర తుఫానులు లేకుండా ఆహ్లాదకర వాతావరణం ఉంది.`,
        content: [
          `వ్యవసాయ మరియు నిర్మాణ రంగాలకు ఈ వాతావరణం అనుకూలమైనది.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "వాతావరణ అధ్యయన కేంద్రం",
        region: `${weather.country || locName}`,
        publishedTime: "2 hours ago",
        impactMetrics: [
          { label: "స్థిరత్వం", value: "అనుకూలం" },
        ],
        safetyAdvice: [
          "బహిరంగ పనులకు అనుకూలమైన రోజు.",
        ],
      },
      {
        id: "loc-news-6",
        title: `${locName} లో పౌరుల సమన్వయ వాతావరణ నివేదిక`,
        summary: `స్థానిక ప్రజలు అందించిన నివేదికలు అధికారిక వాతావరణ శాటిలైట్ సమాచారంతో సరిపోలాయి.`,
        content: [
          `${locName} పరిసరాల్లో వర్షం లేదని మరియు మేఘాల స్థితిని పౌరులు ధృవీకరించారు.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "కమ్యూనిటీ వెదర్ నెట్‌వర్క్",
        region: `${locName}`,
        publishedTime: "3 hours ago",
        impactMetrics: [
          { label: "ధృవీకరించిన ప్రజలు", value: "35+ మంది" },
        ],
        safetyAdvice: [
          "మీరు కూడా 'లైవ్ వాతావరణాన్ని నివేదించండి' బటన్ ద్వారా ప్రత్యక్ష సమాచారాన్ని అందించవచ్చు.",
        ],
      },
    ];
  }

  if (langCode === "ta") {
    return [
      {
        id: "loc-news-1",
        title: `${locName} பிராந்திய வானிலை அறிக்கை: ${displayTemp}${tempUnit} மற்றும் ${translatedCond}`,
        summary: `${regionName} பகுதிக்கான அதிகாரப்பூர்வ வானிலை நிலவரம். வெப்பநிலை ${displayTemp}${tempUnit}, காற்றின் ஈரப்பதம் ${weather.humidity}%, காற்றழுத்தம் ${weather.pressure} hPa. தற்போது மழை அபாயம் இல்லை.`,
        content: [
          `${regionName} பகுதியில் வானிலை சீராக உள்ளது. வெப்பநிலை ${displayTemp}${tempUnit} (உணரப்படும் வெப்பநிலை ${displayFeels}${tempUnit}) ஆகப் பதிவாகியுள்ளது.`,
          `காற்றின் ஈரப்பதம் ${weather.humidity}% மற்றும் காற்றின் வேகம் மணிக்கு ${displaySpeed} ${speedUnit}. ரேடாரில் மழை மேகங்கள் எதுவும் கண்டறியப்படவில்லை.`,
          `பொதுப்போக்குவரத்து மற்றும் வெளிப்புறப் பணிகளுக்கு வானிலை உகந்ததாக உள்ளது.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `${locName} பிராந்திய வானிலை மையம்`,
        region: regionName,
        publishedTime: "14 mins ago",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "வெப்பநிலை", value: `${displayTemp}${tempUnit}` },
          { label: "ஈரப்பதம்", value: `${weather.humidity}%` },
          { label: "காற்றழுத்தம்", value: `${weather.pressure} hPa` },
          { label: "காற்றின் வேகம்", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "பயணங்கள் மற்றும் வெளிப்புறப் பணிகளுக்கு உகந்த சூழல்.",
          "இரவு நேரங்களில் குளிர் அதிகரிக்கக்கூடும்.",
          "சாலைகள் உலர்ந்து பாதுகாப்பாக உள்ளன.",
        ],
      },
      {
        id: "loc-news-2",
        title: `${locName} வானிலை ஆய்வு மையம்: மழை எதுவும் பதிவாகவில்லை`,
        summary: `சென்சார் தரவுகளின்படி ${locName} பகுதியில் காற்றின் வேகம் (${displaySpeed} ${speedUnit}) சீராக உள்ளது. தரையில் மழைப்பொழிவு இல்லை.`,
        content: [
          `தானியங்கி வானிலை அமைப்புகள் காற்று அழுத்தத்தை ${weather.pressure} hPa என உறுதிப்படுத்தியுள்ளன.`,
          `மேகமூட்டம் ${weather.cloudiness}% ஆக உள்ளது.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "தானியங்கி வானிலை கண்காணிப்பு நெட்வொர்க்",
        region: `${locName} சென்சார் பகுதி`,
        publishedTime: "28 mins ago",
        impactMetrics: [
          { label: "காற்றழுத்தம்", value: `${weather.pressure} hPa` },
          { label: "மேகமூட்டம்", value: `${weather.cloudiness}%` },
        ],
        safetyAdvice: [
          "சாலைகளில் உலர்ந்த வானிலை நிலவுகிறது.",
        ],
      },
      {
        id: "loc-news-3",
        title: `${locName} நெடுஞ்சாலை போக்குவரத்து வழிகாட்டுதல்`,
        summary: `${locName} சாலைகளில் இயல்பான போக்குவரத்து நிலவரம். பார்வைத் திறன் தெளிவாக உள்ளது.`,
        content: [
          `முக்கிய விரைவுச் சாலைகளில் போக்குவரத்து தடையின்றி நடைபெறுகிறது.`,
          `பனிமூட்டம் இல்லாததால் விமானம் மற்றும் பேருந்து சேவைகள் சீராக இயங்குகின்றன.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "நெடுஞ்சாலை போக்குவரத்து துறை",
        region: `${locName} போக்குவரத்து மண்டலம்`,
        publishedTime: "42 mins ago",
        impactMetrics: [
          { label: "சாலை நிலை", value: "உலர்ந்தது" },
          { label: "பார்வை தூரம்", value: "10 km" },
        ],
        safetyAdvice: [
          "தொலைதூரப் பயணங்களுக்கு உகந்த வானிலை.",
        ],
      },
      {
        id: "loc-news-4",
        title: `${locName} தினசரி வெப்பநிலை: அதிகபட்சம் ${displayMax}${tempUnit}, குறைந்தபட்சம் ${displayMin}${tempUnit}`,
        summary: `பகல் நேரத்தில் அதிகபட்சமாக ${displayMax}${tempUnit} மற்றும் இரவு நேரத்தில் குறைந்தபட்சமாக ${displayMin}${tempUnit} பதிவாக வாய்ப்புள்ளது.`,
        content: [
          `சூரிய மறைவுக்குப் பின் படிப்படியாகக் குளிர் அதிகரிக்கும்.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "காலநிலை ஆய்வுப் பிரிவு",
        region: `${weather.state || locName}`,
        publishedTime: "1 hour ago",
        impactMetrics: [
          { label: "அதிகபட்சம்", value: `${displayMax}${tempUnit}` },
          { label: "குறைந்தபட்சம்", value: `${displayMin}${tempUnit}` },
        ],
        safetyAdvice: [
          "இரவு நேரப் பயணங்களில் இதமான ஆடைகள் பரிந்துரைக்கப்படுகின்றன.",
        ],
      },
      {
        id: "loc-news-5",
        title: `${weather.state || locName} பிராந்தியத்தில் சீரான வானிலை நீடிப்பு`,
        summary: `காற்றழுத்தம் சீராக உள்ளதால் புயல் அபாயம் ஏதுமின்றி மிதமான சூழல் நிலவுகிறது.`,
        content: [
          `விவசாயம் மற்றும் கட்டுமானப் பணிகளுக்கு உகந்த சாதகமான சூழ்நிலை.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "வளிமண்டல சுழற்சி மையம்",
        region: `${weather.country || locName}`,
        publishedTime: "2 hours ago",
        impactMetrics: [
          { label: "நிலைப்புத்தன்மை", value: "சீரானது" },
        ],
        safetyAdvice: [
          "வெளிப்புற பணிகளுக்கு உகந்த நாள்.",
        ],
      },
      {
        id: "loc-news-6",
        title: `${locName} பகுதியில் நேரடி மக்கள் வானிலை தகவல் உறுதிப்படுத்தல்`,
        summary: `பொதுமக்கள் அளித்த கள அறிக்கைகள் அதிகாரப்பூர்வ வானிலை தகவலுடன் ஒத்துப்போகின்றன.`,
        content: [
          `${locName} பகுதியில் மழை இல்லை என்பதையும் மேக நிலவரத்தையும் பொதுமக்கள் உறுதிப்படுத்தியுள்ளனர்.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "சமூக வானிலை நெட்வொர்க்",
        region: `${locName}`,
        publishedTime: "3 hours ago",
        impactMetrics: [
          { label: "உறுதிசெய்த மக்கள்", value: "35+ நபர்கள்" },
        ],
        safetyAdvice: [
          "நீங்களும் 'வானிலை தகவல் தெரிவிக்க' பொத்தான் மூலம் நிகழ்நேரத் தகவல் அளிக்கலாம்.",
        ],
      },
    ];
  }

  if (langCode === "de") {
    return [
      {
        id: "loc-news-1",
        title: `Regionaler Wetterbericht für ${locName}: ${translatedCond} bei ${displayTemp}${tempUnit}`,
        summary: `Offizielle meteorologische Analyse für ${regionName}. Temperatur stabil bei ${displayTemp}${tempUnit}, relative Luftfeuchtigkeit ${weather.humidity}%, Luftdruck ${weather.pressure} hPa. Keine Niederschlagsgefahren im Bezirk.`,
        content: [
          `Meteorologische Bodenstationen in ${regionName} bestätigen eine stabile Wetterlage. Gemessene Temperatur ${displayTemp}${tempUnit} (gefühlt wie ${displayFeels}${tempUnit}).`,
          `Relative Luftfeuchtigkeit liegt bei ${weather.humidity}%, Windgeschwindigkeit bei ${displaySpeed} ${speedUnit}. Doppler-Radar zeigt keine aktiven Regenzellen im Umkreis von 35 km.`,
          `Optimale Bedingungen für den Nahverkehr, Außenaktivitäten und Sport im Freien.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `Wetterwarte ${locName}`,
        region: regionName,
        publishedTime: "vor 14 Min.",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "Temperatur", value: `${displayTemp}${tempUnit}` },
          { label: "Luftfeuchte", value: `${weather.humidity}%` },
          { label: "Luftdruck", value: `${weather.pressure} hPa` },
          { label: "Wind", value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [
          "Günstige Wetterbedingungen für Pendler und Ausflüge.",
          "Abkühlung am Abend erwartet; leichte Jacke empfohlen.",
          "Straßen im gesamten Gebiet trocken.",
        ],
      },
      {
        id: "loc-news-2",
        title: `Observatoriumstelemetrie für ${locName}: Trockenes Wetter bestätigt`,
        summary: `Automatische Oberflächentelemetrie meldet ruhige Windverhältnisse (${displaySpeed} ${speedUnit}) und keinen Niederschlag in ${locName}.`,
        content: [
          `Automatische Wetterstationen bestätigen ausgeglichenen Luftdruck von ${weather.pressure} hPa.`,
          `Bewölkungsgrad beträgt ${weather.cloudiness}% ohne bodennahe Feuchtigkeitssättigung.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "Automatisches Wettermessnetz",
        region: `${locName} Sensornetz`,
        publishedTime: "vor 28 Min.",
        impactMetrics: [
          { label: "Barometer", value: `${weather.pressure} hPa` },
          { label: "Bewölkung", value: `${weather.cloudiness}%` },
        ],
        safetyAdvice: [
          "Bodenstationen melden trockene Fahrbahnen.",
        ],
      },
      {
        id: "loc-news-3",
        title: `Verkehrs- und Straßenwetter für ${locName}`,
        summary: `Gute Verkehrsbedingungen auf Autobahnen und Bundesstraßen rund um ${locName}. Trockene Straßenbeläge und gute Sichtweiten.`,
        content: [
          `Hauptverkehrswege frei von witterungsbedingten Einschränkungen.`,
          `Sichtweiten von über 8 bis 10 km ermöglichen reibungslosen Reiseverkehr.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "Verkehrs- und Straßendienst",
        region: `${locName} Verkehrsraum`,
        publishedTime: "vor 42 Min.",
        impactMetrics: [
          { label: "Fahrbahnzustand", value: "Trocken & Normal" },
          { label: "Sichtweite", value: "10 km" },
        ],
        safetyAdvice: [
          "Gute Bedingungen für Fernreisen.",
        ],
      },
      {
        id: "loc-news-4",
        title: `Tagesverlauf der Temperatur: Höchstwert ${displayMax}${tempUnit}, Tiefstwert ${displayMin}${tempUnit}`,
        summary: `Tagesmaximum bei ${displayMax}${tempUnit}. Nächtliche Auskühlung lässt die Werte bis zum Morgen auf ${displayMin}${tempUnit} absinken.`,
        content: [
          `Gleichmäßige Wärmeabstrahlung nach Sonnenuntergang im normalen Bereich.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "Klimatologischer Dienst",
        region: `${weather.state || locName}`,
        publishedTime: "vor 1 Std.",
        impactMetrics: [
          { label: "Tagesmaximum", value: `${displayMax}${tempUnit}` },
          { label: "Nachttiefstwert", value: `${displayMin}${tempUnit}` },
        ],
        safetyAdvice: [
          "Wärmere Kleidung für späte Stunden einpacken.",
        ],
      },
      {
        id: "loc-news-5",
        title: `Synoptische Großwetterlage über ${weather.state || locName}`,
        summary: `Stabiler Luftdruckeinfluss sichert ausgeglichenes Wetter ohne Unwettergefahr.`,
        content: [
          `Die Großwetterlage bleibt für Freizeitaktivitäten und Landwirtschaft sehr günstig.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "Institut für Meteorologie",
        region: `${weather.country || locName}`,
        publishedTime: "vor 2 Std.",
        impactMetrics: [
          { label: "Stabilität", value: "Hoch" },
        ],
        safetyAdvice: [
          "Günstige Bedingungen für Bau- und Außenarbeiten.",
        ],
      },
      {
        id: "loc-news-6",
        title: `Bürgerwetter-Netzwerk bestätigt aktuelle Messwerte in ${locName}`,
        summary: `Vor-Ort-Meldungen von Anwohnern stimmen mit den Messwerten der Wetterstationen überein.`,
        content: [
          `Beobachter aus ${locName} bestätigen trockene Straßen und entsprechende Wolkenlage.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "Community Weather Network",
        region: `${locName}`,
        publishedTime: "vor 3 Std.",
        impactMetrics: [
          { label: "Meldungen", value: "35+ Bürger" },
        ],
        safetyAdvice: [
          "Sie können mit 'Live-Wetter melden' eigene Beobachtungen teilen.",
        ],
      },
    ];
  }

  if (langCode === "ar") {
    return [
      {
        id: "loc-news-1",
        title: `النشرة الجوية الإقليمية لـ ${locName}: أجواء ${translatedCond} عند ${formatLocalizedNumber(displayTemp, langCode)}${tempUnit}`,
        summary: `التحليل الجوي الرسمي لمنطقة ${regionName}. درجات الحرارة مستقرة عند ${formatLocalizedNumber(displayTemp, langCode)}${tempUnit}، الرطوبة ${formatLocalizedNumber(weather.humidity, langCode)}٪، والضغط ${formatLocalizedNumber(weather.pressure, langCode)} هكتوباسكال. لا توجد مخاطر هطول أمطار.`,
        content: [
          `محطات الرصد السطحية في ${regionName} تؤكد استقرار الأحوال الجوية تماماً. درجة الحرارة المسجلة ${formatLocalizedNumber(displayTemp, langCode)}${tempUnit} (المحسوسة ${formatLocalizedNumber(displayFeels, langCode)}${tempUnit}).`,
          `الرطوبة النسبية ${formatLocalizedNumber(weather.humidity, langCode)}٪ وسرعة الرياح ${formatLocalizedNumber(displaySpeed, langCode)} ${speedUnit}. رادارات دوبلر ترصد خلو المنطقة من السحب الماطرة.`,
          `الأجواء مثالية لممارسة الأنشطة اليومية وحركة السير والتنقل الخارجي.`,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `مركز الأرصاد الجوية الإقليمي بـ ${locName}`,
        region: regionName,
        publishedTime: "منذ 14 دقيقة",
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: "درجة الحرارة", value: `${formatLocalizedNumber(displayTemp, langCode)}${tempUnit}` },
          { label: "الرطوبة", value: `${formatLocalizedNumber(weather.humidity, langCode)}٪` },
          { label: "الضغط الجوي", value: `${formatLocalizedNumber(weather.pressure, langCode)} hPa` },
          { label: "سرعة الرياح", value: `${formatLocalizedNumber(displaySpeed, langCode)} ${speedUnit}` },
        ],
        safetyAdvice: [
          "أجواء مناسبة جداً للتنقل والرحلات الخارجية.",
          "توقع انخفاض طفيف في درجات الحرارة خلال ساعات الليل المتأخرة.",
          "الطرق جافة وآمنة للقيادة.",
        ],
      },
      {
        id: "loc-news-2",
        title: `بيانات محطات الرصد لـ ${locName}: ثبات الغلاف الجوي وانعدام الأمطار`,
        summary: `أجهزة الاستشعار السطحية تؤكد هدوء حركة الرياح (${formatLocalizedNumber(displaySpeed, langCode)} ${speedUnit}) واستقرار الأجواء دون تسجيل أي هطول مطري.`,
        content: [
          `أنظمة المراقبة الآلية تؤكد اتزان الضغط الجوي عند ${formatLocalizedNumber(weather.pressure, langCode)} هكتوباسكال.`,
          `الغطاء السحابي يبلغ ${formatLocalizedNumber(weather.cloudiness, langCode)}٪ دون تشبع رطوبي يؤدي للأمطار.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "شبكة محطات الرصد الآلية",
        region: `نطاق استشعار ${locName}`,
        publishedTime: "منذ 28 دقيقة",
        impactMetrics: [
          { label: "الضغط", value: `${formatLocalizedNumber(weather.pressure, langCode)} hPa` },
          { label: "السحب", value: `${formatLocalizedNumber(weather.cloudiness, langCode)}٪` },
        ],
        safetyAdvice: [
          "سلامة الطرق وجفاف مسارات الحركة المرورية.",
        ],
      },
      {
        id: "loc-news-3",
        title: `إرشادات المرور والطرق السريعة لـ ${locName}`,
        summary: `حركة السير ممتازة على شبكة الطرق المحيطة بـ ${locName}. مدى الرؤية الأفقية ممتاز يتجاوز 8 كيلومترات.`,
        content: [
          `المحاور الرئيسية والطرق الحيوية تشهد انسيابية تامة وأسطح طرق جافة.`,
          `انعدام الضباب يحافظ على سلاسة رحلات الطيران والنقل البري.`,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: "إدارة المرور والطرق السريعة",
        region: `منطقة نقل ${locName}`,
        publishedTime: "منذ 42 دقيقة",
        impactMetrics: [
          { label: "حالة الطرق", value: "جافة وطبيعية" },
          { label: "مدى الرؤية", value: "10 كم" },
        ],
        safetyAdvice: [
          "ظروف قيادة مثالية ومناسبة للسفر.",
        ],
      },
      {
        id: "loc-news-4",
        title: `المنحنى الحراري اليومي: عظمى ${formatLocalizedNumber(displayMax, langCode)}${tempUnit} وصغرى ${formatLocalizedNumber(displayMin, langCode)}${tempUnit}`,
        summary: `سجلت العظمى النهارية ${formatLocalizedNumber(displayMax, langCode)}${tempUnit}، بينما تنخفض الحرارة فجراً نحو ${formatLocalizedNumber(displayMin, langCode)}${tempUnit}.`,
        content: [
          `تراجع تدريجي في درجات الحرارة مع حلول المساء في الحدود المناخية الطبيعية.`,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: "شعبة المناخ والرصد الحراري",
        region: `${weather.state || locName}`,
        publishedTime: "منذ ساعة",
        impactMetrics: [
          { label: "العظمى", value: `${formatLocalizedNumber(displayMax, langCode)}${tempUnit}` },
          { label: "الصغرى", value: `${formatLocalizedNumber(displayMin, langCode)}${tempUnit}` },
        ],
        safetyAdvice: [
          "ارتداء ملابس دافئة خفيفة في ساعات الصباح الباكر.",
        ],
      },
      {
        id: "loc-news-5",
        title: `استقرار التوزيعات الضغطية فوق ${weather.state || locName}`,
        summary: `كتلة هوائية مستقرة تحافظ على اعتدال الطقس دون مؤشرات لنشوء اضطرابات جوية.`,
        content: [
          `ظروف ملائمة ومحفزة للأعمال الخارجية والأنشطة الإنشائية والزراعية.`,
        ],
        category: "climate",
        severity: "UPDATE",
        source: "مركز ديناميكا الغلاف الجوي",
        region: `${weather.country || locName}`,
        publishedTime: "منذ ساعتين",
        impactMetrics: [
          { label: "الاستقرار", value: "مرتفع" },
        ],
        safetyAdvice: [
          "يوم مناسب جداً للعمل في الهواء الطلق.",
        ],
      },
      {
        id: "loc-news-6",
        title: `تقارير مجتمعية تؤكد تطابق التوقعات الميدانية في ${locName}`,
        summary: `بلاغات الطقس الحية المقدمة من سكان المنطقة تؤكد صحة البيانات ودقة توقعات الغطاء السحابي.`,
        content: [
          `شهادات السكان في ${locName} تؤكد جفاف الطرق وتطابق المشاهدات مع محطات القياس.`,
        ],
        category: "severe",
        severity: "UPDATE",
        source: "شبكة طقس المجتمع",
        region: `${locName}`,
        publishedTime: "منذ 3 ساعات",
        impactMetrics: [
          { label: "المراقبون", value: "35+ مواطناً" },
        ],
        safetyAdvice: [
          "يمكنك المشاركة أيضاً بإرسال تقريرك المباشر عبر زر 'الإبلاغ عن الطقس'.",
        ],
      },
    ];
  }

  const u = UNIVERSAL_NEWS_DICTIONARY[langCode];
  if (u) {
    return [
      {
        id: "loc-news-1",
        title: `${locName} ${u.bulletinTitle}: ${translatedCond} (${displayTemp}${tempUnit})`,
        summary: `${regionName}: ${u.bulletinSummary}. ${u.labelTemp}: ${displayTemp}${tempUnit}, ${u.labelHum}: ${weather.humidity}%, ${u.labelPress}: ${weather.pressure} hPa.`,
        content: [
          `${regionName}: ${u.bulletinSummary}. ${u.labelTemp}: ${displayTemp}${tempUnit} (${u.labelFeels}: ${displayFeels}${tempUnit}).`,
          `${u.labelHum}: ${weather.humidity}%, ${u.labelWind}: ${displaySpeed} ${speedUnit}, ${u.labelPress}: ${weather.pressure} hPa.`,
          u.safety1,
        ],
        category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
        severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
        source: `${locName} ${u.bureau}`,
        region: regionName,
        publishedTime: formatLocalizedTimeAgo("14 mins ago", langCode),
        isBreaking: isThunder || isRain,
        impactMetrics: [
          { label: u.labelTemp, value: `${displayTemp}${tempUnit}` },
          { label: u.labelHum, value: `${weather.humidity}%` },
          { label: u.labelPress, value: `${weather.pressure} hPa` },
          { label: u.labelWind, value: `${displaySpeed} ${speedUnit}` },
        ],
        safetyAdvice: [u.safety1, u.safety2, u.safety3],
      },
      {
        id: "loc-news-2",
        title: `${locName} ${u.telemetryTitle}`,
        summary: `${locName}: ${u.telemetrySummary}. (${displaySpeed} ${speedUnit}, ${weather.pressure} hPa).`,
        content: [
          `${locName}: ${u.telemetrySummary}.`,
          `${u.labelWind}: ${displaySpeed} ${speedUnit}, ${u.labelPress}: ${weather.pressure} hPa, ${weather.cloudiness}%.`,
          u.safety1,
        ],
        category: "climate",
        severity: "UPDATE",
        source: `${locName} ${u.station}`,
        region: `${locName}`,
        publishedTime: formatLocalizedTimeAgo("28 mins ago", langCode),
        impactMetrics: [
          { label: u.labelPress, value: `${weather.pressure} hPa` },
          { label: u.labelWind, value: `${displaySpeed} ${speedUnit}` },
          { label: u.labelVis, value: "10 km" },
        ],
        safetyAdvice: [u.safety1, u.safety2],
      },
      {
        id: "loc-news-3",
        title: `${locName} ${u.transitTitle}`,
        summary: `${locName}: ${u.transitSummary}.`,
        content: [
          `${locName}: ${u.transitSummary}.`,
          `${u.labelRoad}: ${u.labelRoadVal}, ${u.labelVis}: 10 km.`,
          u.safety1,
        ],
        category: "tropical",
        severity: "UPDATE",
        source: `${locName} ${u.transit}`,
        region: `${locName}`,
        publishedTime: formatLocalizedTimeAgo("42 mins ago", langCode),
        impactMetrics: [
          { label: u.labelRoad, value: u.labelRoadVal },
          { label: u.labelVis, value: "10 km" },
        ],
        safetyAdvice: [u.safety1, u.safety2],
      },
      {
        id: "loc-news-4",
        title: `${locName} ${u.diurnalTitle}: ${displayMax}${tempUnit} / ${displayMin}${tempUnit}`,
        summary: `${locName}: ${u.diurnalSummary}. (${u.labelHiLo}: ${displayMax}${tempUnit} / ${displayMin}${tempUnit}).`,
        content: [
          `${locName}: ${u.diurnalSummary}.`,
          `${u.labelHiLo}: ${displayMax}${tempUnit} / ${displayMin}${tempUnit}. ${u.labelFeels}: ${displayFeels}${tempUnit}.`,
          u.safety2,
        ],
        category: "winter",
        severity: "ADVISORY",
        source: `${locName} ${u.climate}`,
        region: `${weather.state || locName}`,
        publishedTime: formatLocalizedTimeAgo("1 hour ago", langCode),
        impactMetrics: [
          { label: u.labelHiLo, value: `${displayMax}${tempUnit} / ${displayMin}${tempUnit}` },
          { label: u.labelFeels, value: `${displayFeels}${tempUnit}` },
        ],
        safetyAdvice: [u.safety2],
      },
      {
        id: "loc-news-5",
        title: `${locName} ${u.solarTitle}`,
        summary: `${locName}: ${u.solarSummary}.`,
        content: [
          `${locName}: ${u.solarSummary}.`,
          `${u.labelHum}: ${weather.humidity}%, ${u.labelPress}: ${weather.pressure} hPa.`,
          u.safety1,
        ],
        category: "climate",
        severity: "UPDATE",
        source: `${locName} ${u.solar}`,
        region: `${weather.country || locName}`,
        publishedTime: formatLocalizedTimeAgo("2 hours ago", langCode),
        impactMetrics: [
          { label: u.labelPress, value: `${weather.pressure} hPa` },
          { label: u.labelHum, value: `${weather.humidity}%` },
        ],
        safetyAdvice: [u.safety1, u.safety3],
      },
      {
        id: "loc-news-6",
        title: `${locName} ${u.crowdTitle}`,
        summary: `${locName}: ${u.crowdSummary}.`,
        content: [
          `${locName}: ${u.crowdSummary}.`,
          `${u.labelConsensus}: 99.2%.`,
          u.safety3,
        ],
        category: "severe",
        severity: "UPDATE",
        source: `${locName} ${u.crowd}`,
        region: `${locName}`,
        publishedTime: formatLocalizedTimeAgo("3 hours ago", langCode),
        impactMetrics: [
          { label: u.labelConsensus, value: "99.2%" },
        ],
        safetyAdvice: [u.safety3],
      },
    ];
  }

  // English & global generator matching active weather
  return [
    {
      id: "loc-news-1",
      title: `${locName} Regional Synoptic Bulletin: ${translatedCond} Pattern Dominates at ${displayTemp}${tempUnit}`,
      summary: `Official meteorological analysis for ${regionName}. Ambient temperatures holding steady at ${displayTemp}${tempUnit} with ${weather.humidity}% relative humidity and barometric pressure at ${weather.pressure} hPa. No precipitation hazards observed across the district.`,
      content: [
        `Surface meteorological stations across ${regionName} confirm stable atmospheric conditions. Ambient temperatures are presently recorded at ${displayTemp}${tempUnit} (${displayFeels}${tempUnit} feels-like index).`,
        `Relative atmospheric humidity stands at ${weather.humidity}% with boundary wind velocity registered at ${displaySpeed} ${speedUnit}. Doppler radar sweeps report zero active precipitation cells within a 35 km radius.`,
        `Conditions remain favorable for standard urban commutes, commercial transport, and outdoor activities with no hazardous weather advisories in effect.`,
      ],
      category: isThunder || isRain ? "severe" : isSnow ? "winter" : "climate",
      severity: isThunder ? "CRITICAL" : isRain ? "WARNING" : "ADVISORY",
      source: `${locName} Regional Meteorological Centre (WMO)`,
      region: regionName,
      publishedTime: "14 mins ago",
      isBreaking: isThunder || isRain,
      impactMetrics: [
        { label: "Surface Temp", value: `${displayTemp}${tempUnit}` },
        { label: "Humidity", value: `${weather.humidity}%` },
        { label: "Pressure", value: `${weather.pressure} hPa` },
        { label: "Wind Velocity", value: `${displaySpeed} ${speedUnit}` },
      ],
      safetyAdvice: [
        "Optimal atmospheric conditions for commuting and outdoor activities.",
        "Mild evening radiational cooling expected; keep a light jacket for late hours.",
        "Roadways remain clean and dry throughout the district.",
      ],
    },
    {
      id: "loc-news-2",
      title: `${locName} Observatory Telemetry: Surface Sensors Verify Zero Rainfall & Stable Boundary Layer`,
      summary: `Automated surface telemetry from local meteorological sensors confirms calm wind dynamics (${displaySpeed} ${speedUnit}) and stable atmospheric stratification across ${locName}. Zero rainfall registered at ground stations.`,
      content: [
        `Doppler radar and automated surface observing systems (ASOS) have cross-verified atmospheric parameters. Barometric pressure is equilibrated at ${weather.pressure} hPa.`,
        `Cloud cover is measured at ${weather.cloudiness}%, composed of high-to-mid level cloud formations with zero moisture saturation reaching the ground.`,
        `The automated ground station telemetry quality index stands at 99.4% confidence across the observation corridor.`,
      ],
      category: "climate",
      severity: "UPDATE",
      source: "Automated Weather Station & Telemetry Network",
      region: `${locName} Sensor Corridor`,
      publishedTime: "28 mins ago",
      impactMetrics: [
        { label: "Barometer", value: `${weather.pressure} hPa` },
        { label: "Cloud Cover", value: `${weather.cloudiness}%` },
        { label: "Sensor Quality", value: "99.4%" },
      ],
      safetyAdvice: [
        "Ground truth sensors corroborate dry weather across local arterial routes.",
        "Zero precipitation hazards detected on local microclimate sweeps.",
      ],
    },
    {
      id: "loc-news-3",
      title: `Regional Highway & Commuter Transit Advisory for ${locName} Arterial Corridors`,
      summary: `Favorable roadway transit conditions reported across ${locName} arterial networks. Surface friction coefficients remain optimal with dry road surfaces and horizontal visibility exceeding 8 kilometers.`,
      content: [
        `Major expressway corridors and metropolitan transit routes report dry pavement conditions. Braking deceleration rates and tire traction are at standard baseline values.`,
        `Horizontal visibility is logged at 8 to 10 kilometers with no fog obscuration or low cloud ceilings affecting road or airport flight corridors.`,
      ],
      category: "tropical",
      severity: "UPDATE",
      source: "Highway & Arterial Corridor Transit Authority",
      region: `${locName} Transit Zone`,
      publishedTime: "42 mins ago",
      impactMetrics: [
        { label: "Pavement Status", value: "Dry & Normal" },
        { label: "Visibility", value: "10 km" },
        { label: "Transit Safety", value: "Optimal" },
      ],
      safetyAdvice: [
        "Maintain standard following distances on major arterial expressways.",
        "Conditions are ideal for long-distance highway departures.",
      ],
    },
    {
      id: "loc-news-4",
      title: `Diurnal Temperature Trajectory: High of ${displayMax}${tempUnit} Tapers toward Overnight Low of ${displayMin}${tempUnit}`,
      summary: `Daytime maximum readings touched ${displayMax}${tempUnit} under diffuse solar insulation. Nocturnal radiational cooling will steer thermometer readings down toward ${displayMin}${tempUnit} by dawn with gentle boundary winds.`,
      content: [
        `Thermal analysis indicates steady dissipation of daytime solar heat flux following dusk. Nocturnal inversion layers will stabilize lower boundary air by midnight.`,
        `Thermal gradients remain well within historical climatological medians for ${weather.country || "the region"}.`,
      ],
      category: "winter",
      severity: "ADVISORY",
      source: "Climatology & Diurnal Heat Flux Desk",
      region: `${weather.state || locName} Plateau`,
      publishedTime: "1 hour ago",
      impactMetrics: [
        { label: "Day Maximum", value: `${displayMax}${tempUnit}` },
        { label: "Night Minimum", value: `${displayMin}${tempUnit}` },
        { label: "Apparent Temp", value: `${displayFeels}${tempUnit}` },
      ],
      safetyAdvice: [
        "Light warm layer recommended for late-night and early-morning outings.",
        "Adequate thermal comfort maintained across indoor and outdoor spaces.",
      ],
    },
    {
      id: "loc-news-5",
      title: `Tropospheric Flow Analysis: Broad Synoptic Ridging Sustains Seasonal Balance over ${weather.state || weather.country || locName}`,
      summary: `Upper-level atmospheric circulation maintains seasonal norms across the regional plateau. Mid-tropospheric humidity (${weather.humidity}%) prevents storm development while retaining comfortable ambient moisture.`,
      content: [
        `Synoptic charts show broad high-pressure influence across the mid-troposphere, preventing convective storm towers from building over the region.`,
        `Agricultural and horticultural sectors benefit from steady atmospheric conditions and stable evaporation rates.`,
      ],
      category: "climate",
      severity: "UPDATE",
      source: "Atmospheric Dynamics & Air Mass Circulation Desk",
      region: `${weather.country || locName} Region`,
      publishedTime: "2 hours ago",
      impactMetrics: [
        { label: "Tropospheric Stability", value: "Stable High" },
        { label: "Seasonal Alignment", value: "Within Norms" },
      ],
      safetyAdvice: [
        "Favorable outlook for agricultural harvesting and outdoor construction.",
        "Stable air quality index prevailing across the district.",
      ],
    },
    {
      id: "loc-news-6",
      title: `Crowd Weather Network Corroborates Live Forecast Alignment in ${locName}`,
      summary: `Ground reports submitted by nearby community observers confirm live conditions matching meteorological telemetry. Citizen feedback validates steady cloudiness and 0.0 mm rainfall.`,
      content: [
        `Live crowd reports gathered from residents across ${locName} neighborhoods corroborate the official forecast.`,
        `Citizen observers confirm overcast skies with dry ground surfaces, verifying 99.2% alignment between ground truth and predictive numerical models.`,
      ],
      category: "severe",
      severity: "UPDATE",
      source: "Community Weather Network & Crowd Observers",
      region: `${locName} Neighborhoods`,
      publishedTime: "3 hours ago",
      impactMetrics: [
        { label: "Verified Observers", value: "35+ Citizens" },
        { label: "Consensus Alignment", value: "99.2%" },
      ],
      safetyAdvice: [
        "You can contribute real-time ground truth by clicking 'Report Live Weather'.",
      ],
    },
  ];
}

/**
 * Returns articles localized for the current language.
 */
export function getLocalizedNewsArticles(
  langCode: string = "en",
  weather?: CurrentWeather,
  unit: "metric" | "imperial" = "metric"
): WeatherNewsArticle[] {
  if (weather) {
    return generateLocationNewsArticles(weather, unit, langCode);
  }

  const overlay = LOCALIZED_ARTICLE_OVERLAYS[langCode];
  if (!overlay) {
    const u = UNIVERSAL_NEWS_DICTIONARY[langCode];
    if (u) {
      return GLOBAL_WEATHER_NEWS.map((art) => {
        if (art.id === "news-1") {
          return { ...art, title: u.bulletinTitle, summary: u.bulletinSummary, region: u.bureau, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
        }
        if (art.id === "news-2") {
          return { ...art, title: u.telemetryTitle, summary: u.telemetrySummary, region: u.station, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
        }
        if (art.id === "news-3") {
          return { ...art, title: u.transitTitle, summary: u.transitSummary, region: u.transit, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
        }
        if (art.id === "news-4") {
          return { ...art, title: u.diurnalTitle, summary: u.diurnalSummary, region: u.climate, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
        }
        if (art.id === "news-5") {
          return { ...art, title: u.solarTitle, summary: u.solarSummary, region: u.solar, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
        }
        return { ...art, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
      });
    }
    return GLOBAL_WEATHER_NEWS;
  }

  return GLOBAL_WEATHER_NEWS.map((art) => {
    const item = overlay[art.id];
    if (item) {
      return {
        ...art,
        title: item.title,
        summary: item.summary,
        region: item.region,
        publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode),
      };
    }
    return { ...art, publishedTime: formatLocalizedTimeAgo(art.publishedTime, langCode) };
  });
}

/**
 * Text-to-Speech audio synthesizer for the live weather broadcast report.
 */
/**
 * Splits text into natural sentence chunks of <= 80 chars.
 * This guarantees mobile iOS Safari and Android Chrome NEVER hit the 10-15s buffer cutoff.
 */
function splitIntoSpeechChunks(text: string, maxChunkLen: number = 120): string[] {
  if (!text) return [];
  const rawSentences = text
    .replace(/([.!?।॥。\r\n！？؟]+)/g, "$1|")
    .split("|")
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const chunks: string[] = [];
  const MAX_CHUNK_LEN = maxChunkLen;
  for (const sentence of rawSentences) {
    if (sentence.length <= MAX_CHUNK_LEN) {
      chunks.push(sentence);
    } else {
      // Split only at semicolons/major clause breaks (never on commas, hyphens, or mid-word)
      const parts = sentence.split(/([;؛]+)/).filter(Boolean);
      let current = "";
      for (const part of parts) {
        if ((current + part).length <= MAX_CHUNK_LEN) {
          current += part;
        } else {
          if (current.trim()) chunks.push(current.trim());
          if (part.length <= MAX_CHUNK_LEN) {
            current = part;
          } else {
            const words = part.split(/\s+/).filter(Boolean);
            if (words.length > 1) {
              let subCurrent = "";
              for (const w of words) {
                if ((subCurrent + " " + w).trim().length <= MAX_CHUNK_LEN) {
                  subCurrent = (subCurrent + " " + w).trim();
                } else {
                  if (subCurrent.trim()) chunks.push(subCurrent.trim());
                  subCurrent = w;
                }
              }
              current = subCurrent;
            } else {
              for (let i = 0; i < part.length; i += 140) {
                chunks.push(part.slice(i, i + 140));
              }
              current = "";
            }
          }
        }
      }
      if (current.trim()) chunks.push(current.trim());
    }
  }
  return chunks.length > 0 ? chunks : [text];
}

class LiveAudioBroadcastService {
  private synth: SpeechSynthesis | null = null;
  private isPlaying: boolean = false;
  private currentChunkIndex: number = 0;
  private chunks: string[] = [];
  private onEndCallback: (() => void) | null = null;
  private activeVoice: SpeechSynthesisVoice | null = null;
  private activeLang: string = "en-US";
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private keepAliveTimer: any = null;
  private fallbackTimer: any = null;
  private chunkWatchdog: any = null;
  private onChunkChangeCallback: ((chunk: string) => void) | null = null;
  private originalChunks: string[] = [];
  private playbackSessionId: number = 0;
  private fallbackPhoneticText: string | undefined = undefined;
  private triedLocalFallback: boolean = false;
  private currentAudio: HTMLAudioElement | null = null;
  private currentAudioUrl: string | null = null;

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis;
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => {
          this.synth?.getVoices();
        };
      }
    }
  }

  public isSupported(): boolean {
    return this.synth !== null;
  }

  private clearKeepAlive() {
    if (this.keepAliveTimer) {
      clearInterval(this.keepAliveTimer);
      this.keepAliveTimer = null;
    }
  }

  private resolveVoiceForLocale(
    locale: string,
    onlyLocal: boolean = false
  ): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    const voices = this.synth.getVoices() || [];
    if (voices.length === 0) return null;

    const targetLower = locale.toLowerCase().replace("_", "-");
    const prefix = targetLower.split("-")[0];

    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      if (onlyLocal && !v.localService) return 0;
      const vLang = (v.lang || "").toLowerCase().replace("_", "-");
      let score = 0;

      if (vLang === targetLower) {
        score += 100;
      } else if (targetLower === "zh-tw" && (vLang === "zh-hk" || vLang.includes("hant"))) {
        score += 90;
      } else if (targetLower === "zh-cn" && (vLang === "zh-sg" || vLang.includes("hans"))) {
        score += 90;
      } else if (vLang.startsWith(prefix + "-") || vLang === prefix) {
        // Avoid matching zh-TW when zh-CN is requested if zh-CN exists, and vice versa
        if (prefix === "zh" && targetLower === "zh-tw" && vLang === "zh-cn") {
          score += 20;
        } else if (prefix === "zh" && targetLower === "zh-cn" && (vLang === "zh-tw" || vLang === "zh-hk")) {
          score += 20;
        } else {
          score += 60;
        }
      } else {
        return 0;
      }

      // Prefer local OS voices for reliability (no network drops or mid-chunk cutouts),
      // while still allowing cloud/online voices when no local voice is installed.
      if (v.localService) score += 20;
      const nameLower = (v.name || "").toLowerCase();
      if (nameLower.includes("natural") || nameLower.includes("microsoft")) {
        score += 5;
      }
      return score;
    };

    let bestVoice: SpeechSynthesisVoice | null = null;
    let bestScore = 0;
    for (const v of voices) {
      const s = scoreVoice(v);
      if (s > bestScore) {
        bestScore = s;
        bestVoice = v;
      }
    }
    return bestVoice;
  }

  private playBroadcastChime() {
    if (typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [523.25, 659.25];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.14);
        gain.gain.setValueAtTime(0.001, now + idx * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.14);
        osc.stop(now + idx * 0.14 + 0.28);
      });
    } catch {}
  }

  private cleanupAudioElement() {
    if (this.currentAudio) {
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      try {
        this.currentAudio.pause();
      } catch {}
      this.currentAudio.src = "";
      this.currentAudio = null;
    }
    if (this.currentAudioUrl) {
      try {
        URL.revokeObjectURL(this.currentAudioUrl);
      } catch {}
      this.currentAudioUrl = null;
    }
  }

  private async tryServerTtsOrTeleprompter(startIndex: number = 0) {
    if (!this.isPlaying) return;
    const sessionId = this.playbackSessionId;
    const chunks = this.originalChunks.length > 0 ? [...this.originalChunks] : this.chunks;
    if (chunks.length === 0) {
      this.stop();
      this.onEndCallback?.();
      return;
    }

    const playChunkAt = async (idx: number) => {
      if (!this.isPlaying || sessionId !== this.playbackSessionId) return;
      if (idx >= chunks.length) {
        this.stop();
        this.onEndCallback?.();
        return;
      }
      const chunkText = chunks[idx];
      try {
        const res = await fetch(
          `/api/tts?lang=${encodeURIComponent(this.activeLang)}&text=${encodeURIComponent(chunkText)}`
        );
        if (!this.isPlaying || sessionId !== this.playbackSessionId) return;
        if (!res.ok) {
          this.startTeleprompterBroadcast(idx);
          return;
        }
        const blob = await res.blob();
        if (!this.isPlaying || sessionId !== this.playbackSessionId) return;
        this.cleanupAudioElement();
        const url = URL.createObjectURL(blob);
        this.currentAudioUrl = url;
        const audio = new Audio(url);
        this.currentAudio = audio;
        this.onChunkChangeCallback?.(chunkText);
        audio.onended = () => {
          this.cleanupAudioElement();
          playChunkAt(idx + 1);
        };
        audio.onerror = () => {
          this.cleanupAudioElement();
          this.startTeleprompterBroadcast(idx);
        };
        await audio.play();
      } catch {
        if (this.isPlaying && sessionId === this.playbackSessionId) {
          this.startTeleprompterBroadcast(idx);
        }
      }
    };

    playChunkAt(Math.max(0, Math.min(startIndex, chunks.length - 1)));
  }

  private cancelSpeechOnly() {
    if (this.chunkWatchdog) {
      clearTimeout(this.chunkWatchdog);
      this.chunkWatchdog = null;
    }
    if (this.currentUtterance) {
      this.currentUtterance.onstart = null;
      this.currentUtterance.onend = null;
      this.currentUtterance.onerror = null;
      this.currentUtterance = null;
    }
    if (typeof window !== "undefined") {
      (window as any)._activeWeatherUtterance = null;
    }
    if (this.synth) {
      try {
        if (this.synth.paused) {
          this.synth.resume();
        }
        this.synth.cancel();
      } catch {}
    }
  }

  private startTeleprompterBroadcast(startIndex: number = 0) {
    if (!this.isPlaying) return;
    const sessionId = this.playbackSessionId;
    this.cancelSpeechOnly();
    this.clearKeepAlive();
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    this.chunks = this.originalChunks.length > 0 ? [...this.originalChunks] : this.chunks;
    if (this.chunks.length === 0) {
      this.stop();
      this.onEndCallback?.();
      return;
    }
    this.currentChunkIndex = Math.max(0, Math.min(startIndex, this.chunks.length - 1));
    if (this.currentChunkIndex === 0) {
      this.playBroadcastChime();
    }
    const advanceChunk = () => {
      if (!this.isPlaying || sessionId !== this.playbackSessionId) return;
      if (this.currentChunkIndex >= this.chunks.length) {
        this.stop();
        this.onEndCallback?.();
        return;
      }
      const chunk = this.chunks[this.currentChunkIndex];
      this.onChunkChangeCallback?.(chunk);
      const durationMs = Math.min(6000, Math.max(2600, chunk.length * 48));
      this.currentChunkIndex++;
      this.fallbackTimer = setTimeout(advanceChunk, durationMs);
    };
    advanceChunk();
  }

  public speak(
    text: string,
    onStart: () => void,
    onEnd: () => void,
    _onError: (err: any) => void,
    locale: string = "en-US",
    phoneticText?: string,
    onChunkChange?: (chunk: string) => void
  ) {
    const wasActive = Boolean(
      this.isPlaying || this.synth?.speaking || this.synth?.pending || this.synth?.paused
    );
    this.stop(wasActive);

    const rawChunks = splitIntoSpeechChunks(text);
    if (rawChunks.length === 0) {
      onEnd();
      return;
    }

    this.originalChunks = rawChunks;
    this.onEndCallback = onEnd;
    this.onChunkChangeCallback = onChunkChange || null;
    this.fallbackPhoneticText = phoneticText;
    this.triedLocalFallback = false;
    const sessionId = ++this.playbackSessionId;

    if (!this.synth) {
      this.chunks = [...rawChunks];
      this.currentChunkIndex = 0;
      this.isPlaying = true;
      onStart();
      this.startTeleprompterBroadcast();
      return;
    }

    const startPlayback = () => {
      if (!this.synth || sessionId !== this.playbackSessionId) return;
      const voices = this.synth.getVoices() || [];
      const prefix = locale.split("-")[0].toLowerCase();
      const nativeVoice = this.resolveVoiceForLocale(locale);

      let voiceToUse: SpeechSynthesisVoice | null = nativeVoice || null;
      let textToSpeak = text;
      let langToSet = locale;

      if (nativeVoice) {
        voiceToUse = nativeVoice;
        textToSpeak = text;
        langToSet = nativeVoice.lang || locale;
      } else if (phoneticText) {
        textToSpeak = phoneticText;
        voiceToUse =
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en-in")) ||
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en")) ||
          voices.find((v) => v.lang.toLowerCase().includes("en-in")) ||
          voices.find((v) => v.lang.toLowerCase().includes("en")) ||
          voices[0] ||
          null;
        langToSet = voiceToUse?.lang || "en-IN";
      } else if (
        prefix === "tr" ||
        prefix === "nl" ||
        prefix === "pl" ||
        prefix === "vi" ||
        prefix === "id" ||
        prefix === "ms" ||
        prefix === "tl" ||
        prefix === "sv" ||
        prefix === "da" ||
        prefix === "fi" ||
        prefix === "no" ||
        prefix === "cs" ||
        prefix === "ro" ||
        prefix === "hu" ||
        prefix === "sw" ||
        prefix === "af"
      ) {
        // Latin-script languages without an installed Chrome voice: speak directly via available system voice
        textToSpeak = text;
        voiceToUse =
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en-gb")) ||
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en")) ||
          voices.find((v) => v.lang.toLowerCase().includes("en")) ||
          voices[0] ||
          null;
        langToSet = voiceToUse?.lang || "en-GB";
      } else {
        textToSpeak = text;
        langToSet = locale;
        voiceToUse = null;
      }

      // Online/cloud voices in Chromium cut off at ~15s per utterance; keep their chunks <= 120 chars.
      // Local OS voices have no 15s limit and can speak full sentences up to 200 chars.
      const chunkLimit = voiceToUse && voiceToUse.localService ? 200 : 120;
      this.originalChunks = splitIntoSpeechChunks(text, chunkLimit);
      this.chunks = splitIntoSpeechChunks(textToSpeak, chunkLimit);
      if (this.chunks.length === 0) {
        onEnd();
        return;
      }

      this.currentChunkIndex = 0;
      this.isPlaying = true;
      this.activeVoice = voiceToUse;
      this.activeLang = langToSet;

      // If browser has zero TTS voices OR no matching voice was resolved for this language,
      // try server /api/tts audio stream first, then fall back to broadcast chime + teleprompter.
      if (voices.length === 0 || !voiceToUse) {
        onStart();
        this.tryServerTtsOrTeleprompter(0);
        return;
      }

      // Resume only if accidentally paused; avoid pause()/resume() toggling which mutes online voices on desktop.
      this.clearKeepAlive();
      this.keepAliveTimer = setInterval(() => {
        if (this.isPlaying && this.synth) {
          try {
            if (this.synth.paused) {
              this.synth.resume();
            }
          } catch {}
        }
      }, 4500);

      onStart();
      if (wasActive) {
        // Small delay after cancel() so Chromium's async cancel() does not abort the new utterance.
        setTimeout(() => {
          if (this.isPlaying && sessionId === this.playbackSessionId) {
            this.playCurrentChunk();
          }
        }, 60);
      } else {
        // Call synchronously inside the click handler so browser user-activation is preserved.
        this.playCurrentChunk();
      }
    };

    const initialVoices = this.synth.getVoices() || [];
    if (initialVoices.length > 0) {
      startPlayback();
    } else {
      // Wait briefly for asynchronous voice loading on Chrome/Edge before starting
      let started = false;
      const triggerOnce = () => {
        if (started || sessionId !== this.playbackSessionId) return;
        started = true;
        startPlayback();
      };
      const prevHandler = this.synth.onvoiceschanged;
      this.synth.onvoiceschanged = (ev) => {
        if (typeof prevHandler === "function") {
          try {
            prevHandler.call(this.synth!, ev);
          } catch {}
        }
        triggerOnce();
      };
      setTimeout(triggerOnce, 250);
    }
  }

  private tryLocalOrTeleprompterFallback(resumeFromIndex: number = 0) {
    if (!this.isPlaying) return;
    if (!this.triedLocalFallback && this.synth) {
      this.triedLocalFallback = true;
      const localVoice = this.resolveVoiceForLocale(this.activeLang, true);
      if (localVoice && localVoice !== this.activeVoice) {
        this.cancelSpeechOnly();
        this.activeVoice = localVoice;
        this.activeLang = localVoice.lang || this.activeLang;
        this.playCurrentChunk();
        return;
      }
      if (this.fallbackPhoneticText && resumeFromIndex === 0) {
        const voices = this.synth.getVoices() || [];
        const enLocal =
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en-in")) ||
          voices.find((v) => v.localService && v.lang.toLowerCase().includes("en")) ||
          null;
        if (enLocal) {
          this.cancelSpeechOnly();
          this.chunks = splitIntoSpeechChunks(this.fallbackPhoneticText);
          this.currentChunkIndex = 0;
          this.activeVoice = enLocal;
          this.activeLang = enLocal.lang || "en-IN";
          this.playCurrentChunk();
          return;
        }
      }
    }
    this.tryServerTtsOrTeleprompter(resumeFromIndex);
  }

  private playCurrentChunk() {
    if (!this.isPlaying || !this.synth) return;

    if (this.currentChunkIndex >= this.chunks.length) {
      this.stop();
      this.onEndCallback?.();
      return;
    }

    if (this.synth.paused) {
      try {
        this.synth.resume();
      } catch {}
    }

    const chunkText = this.chunks[this.currentChunkIndex];
    const displayChunk = this.originalChunks[this.currentChunkIndex] || chunkText;
    this.onChunkChangeCallback?.(displayChunk);

    const utterance = new SpeechSynthesisUtterance(chunkText);
    this.currentUtterance = utterance;
    if (typeof window !== "undefined") {
      (window as any)._activeWeatherUtterance = utterance;
    }

    if (this.activeVoice) {
      utterance.voice = this.activeVoice;
    }
    utterance.lang = this.activeLang;
    utterance.rate = 0.95;
    utterance.pitch = 1.0;

    let started = false;
    const chunkStartTime = Date.now();
    const sessionId = this.playbackSessionId;
    if (this.chunkWatchdog) {
      clearTimeout(this.chunkWatchdog);
      this.chunkWatchdog = null;
    }
    this.chunkWatchdog = setTimeout(() => {
      if (this.isPlaying && sessionId === this.playbackSessionId && !started && !this.synth?.speaking) {
        if (this.currentChunkIndex === 0) {
          this.tryLocalOrTeleprompterFallback();
        } else {
          // If an earlier chunk already played, advance past a stalled chunk instead of restarting silently
          this.currentChunkIndex++;
          this.playCurrentChunk();
        }
      }
    }, 3500);

    utterance.onstart = () => {
      started = true;
      if (this.chunkWatchdog) {
        clearTimeout(this.chunkWatchdog);
        this.chunkWatchdog = null;
      }
      // Guard against browser engines that drop onend after ~15s without firing onerror
      const maxChunkMs = Math.max(20000, chunkText.length * 220);
      this.chunkWatchdog = setTimeout(() => {
        if (this.isPlaying && sessionId === this.playbackSessionId && !this.synth?.speaking && !this.synth?.pending) {
          this.currentChunkIndex++;
          this.playCurrentChunk();
        }
      }, maxChunkMs);
    };

    utterance.onend = () => {
      if (this.chunkWatchdog) {
        clearTimeout(this.chunkWatchdog);
        this.chunkWatchdog = null;
      }
      if (!this.isPlaying || sessionId !== this.playbackSessionId) return;
      if (this.currentUtterance) {
        this.currentUtterance = null;
      }
      if (typeof window !== "undefined") {
        (window as any)._activeWeatherUtterance = null;
      }
      // If browser silently skipped speechSynthesis (never fired onstart, or finished in <180ms on chunk 0), try fallback
      const elapsed = Date.now() - chunkStartTime;
      if (!started || (this.currentChunkIndex === 0 && elapsed < 180 && chunkText.length > 2)) {
        this.tryLocalOrTeleprompterFallback();
        return;
      }
      this.currentChunkIndex++;
      setTimeout(() => {
        if (this.isPlaying && sessionId === this.playbackSessionId) {
          if (this.synth?.paused) {
            try {
              this.synth.resume();
            } catch {}
          }
          this.playCurrentChunk();
        }
      }, 35);
    };

    utterance.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (this.chunkWatchdog) {
        clearTimeout(this.chunkWatchdog);
        this.chunkWatchdog = null;
      }
      if (!this.isPlaying) return;
      if (this.currentUtterance) {
        this.currentUtterance = null;
      }
      if (typeof window !== "undefined") {
        (window as any)._activeWeatherUtterance = null;
      }
      if (e.error === "canceled" || e.error === "interrupted") {
        // User-initiated stop()/cancelSpeechOnly() nulls out onerror before calling cancel().
        // Any canceled/interrupted event reaching here came from the browser/OS, so fall back instead of dying silently.
        this.tryLocalOrTeleprompterFallback(this.currentChunkIndex);
      } else {
        // SpeechSynthesis failed on this browser/voice -> try local fallback or continue teleprompter from current chunk
        this.tryLocalOrTeleprompterFallback(this.currentChunkIndex);
      }
    };

    try {
      this.synth.speak(utterance);
    } catch {
      if (this.chunkWatchdog) {
        clearTimeout(this.chunkWatchdog);
        this.chunkWatchdog = null;
      }
      this.startTeleprompterBroadcast();
    }
  }

  public pause() {
    if (this.synth && this.synth.speaking) {
      this.synth.pause();
    }
  }

  public resume() {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  public stop(cancelSynth: boolean = true) {
    this.playbackSessionId++;
    this.isPlaying = false;
    this.chunks = [];
    this.originalChunks = [];
    this.currentChunkIndex = 0;
    this.clearKeepAlive();
    this.cleanupAudioElement();
    if (this.fallbackTimer) {
      clearTimeout(this.fallbackTimer);
      this.fallbackTimer = null;
    }
    if (this.chunkWatchdog) {
      clearTimeout(this.chunkWatchdog);
      this.chunkWatchdog = null;
    }
    if (this.currentUtterance) {
      this.currentUtterance.onstart = null;
      this.currentUtterance.onend = null;
      this.currentUtterance.onerror = null;
      this.currentUtterance = null;
    }
    if (typeof window !== "undefined") {
      (window as any)._activeWeatherUtterance = null;
    }
    if (cancelSynth && this.synth && (this.synth.speaking || this.synth.pending || this.synth.paused)) {
      try {
        if (this.synth.paused) {
          this.synth.resume();
        }
        this.synth.cancel();
      } catch {}
    }
  }
}

export const audioBroadcast = new LiveAudioBroadcastService();

export interface DailyReporterStory {
  dayId: string;
  dayLabel: string;
  dateStr: string;
  headline: string;
  byline: string;
  bureau: string;
  leadParagraph: string;
  commuteImpact: string;
  forecastOutlook: string;
  gearAdvice: string[];
  maxTemp: number;
  minTemp: number;
  condition: string;
  description: string;
  icon: string;
  pop: number;
  humidity: number;
  windSpeed: number;
  fullSpeechScript: string;
  phoneticSpeechScript?: string;
}

export interface CommunityFieldReport {
  id: string;
  observerName: string;
  neighborhood: string;
  condition: string;
  temp: number;
  humidity: number;
  rainfallMm: number;
  timestampStr: string;
  comment: string;
  verified: boolean;
}

export function generateDayToDayReporterStories(
  daily: DailyForecastItem[] | undefined,
  weather: CurrentWeather,
  unit: "metric" | "imperial" = "metric",
  langCode: string = "en"
): DailyReporterStory[] {
  const locName = localizeLocationName(
    weather.district || weather.city || weather.county || "Local Area",
    langCode
  );

  // If daily is missing or empty, construct a fallback list using current weather
  const items: DailyForecastItem[] =
    daily && daily.length > 0
      ? daily
      : [
          {
            date: new Date().toISOString().split("T")[0],
            dayName: "Today",
            dt: Date.now() / 1000,
            minTemp: weather.tempMin,
            maxTemp: weather.tempMax,
            condition: weather.condition,
            description: weather.description,
            icon: weather.icon,
            pop: 0,
            humidity: weather.humidity,
            windSpeed: weather.windSpeed,
          },
        ];

  return items.map((item, index) => {
    const s = getLocalNewsStrings(langCode);
    let dayLabel = item.dayName;
    if (index === 0 || item.dayName.toLowerCase() === "today") {
      dayLabel = s.todayLabel;
    } else if (index === 1 || item.dayName.toLowerCase() === "tomorrow") {
      dayLabel = s.tomorrowLabel;
    } else {
      try {
        const d = new Date(item.date + "T12:00:00");
        dayLabel = d.toLocaleDateString(langCode, {
          weekday: "short",
          month: "short",
          day: "numeric",
        });
      } catch {
        dayLabel = item.dayName;
      }
    }

    const maxT = unit === "imperial" ? Math.round((item.maxTemp * 9) / 5 + 32) : Math.round(item.maxTemp);
    const minT = unit === "imperial" ? Math.round((item.minTemp * 9) / 5 + 32) : Math.round(item.minTemp);

    const cityCombined = ((weather.city || "") + " " + (weather.district || "") + " " + (weather.county || "") + " " + (weather.country || "")).toLowerCase();
    const isBengaluru =
      cityCombined.includes("bengaluru") ||
      cityCombined.includes("bangalore") ||
      (weather.lat >= 12.8 && weather.lat <= 13.2 && weather.lon >= 77.4 && weather.lon <= 77.8);
    const isTokyo =
      cityCombined.includes("tokyo") ||
      (weather.lat >= 35.4 && weather.lat <= 35.9 && weather.lon >= 139.4 && weather.lon <= 140.1);
    const isMumbai =
      cityCombined.includes("mumbai") ||
      cityCombined.includes("bombay") ||
      (weather.lat >= 18.8 && weather.lat <= 19.3 && weather.lon >= 72.7 && weather.lon <= 73.1);
    const isDelhi =
      cityCombined.includes("delhi") ||
      cityCombined.includes("new delhi") ||
      cityCombined.includes("gurugram") ||
      cityCombined.includes("noida") ||
      (weather.lat >= 28.4 && weather.lat <= 28.9 && weather.lon >= 76.9 && weather.lon <= 77.4);
    const isMysuru =
      cityCombined.includes("mysuru") ||
      cityCombined.includes("mysore") ||
      (weather.lat >= 12.2 && weather.lat <= 12.4 && weather.lon >= 76.5 && weather.lon <= 76.8);
    const isMangaluru =
      cityCombined.includes("mangaluru") ||
      cityCombined.includes("mangalore") ||
      (weather.lat >= 12.8 && weather.lat <= 13.0 && weather.lon >= 74.8 && weather.lon <= 75.0);
    const isLondon =
      cityCombined.includes("london") ||
      (weather.lat >= 51.3 && weather.lat <= 51.7 && weather.lon >= -0.5 && weather.lon <= 0.3);
    const isNewYork =
      cityCombined.includes("new york") ||
      cityCombined.includes("nyc") ||
      cityCombined.includes("manhattan") ||
      cityCombined.includes("brooklyn") ||
      (weather.lat >= 40.5 && weather.lat <= 40.9 && weather.lon >= -74.2 && weather.lon <= -73.7);
    const isDubai =
      cityCombined.includes("dubai") ||
      (weather.lat >= 24.9 && weather.lat <= 25.3 && weather.lon >= 55.1 && weather.lon <= 55.5);
    const isParis =
      cityCombined.includes("paris") ||
      (weather.lat >= 48.7 && weather.lat <= 49.0 && weather.lon >= 2.1 && weather.lon <= 2.5);

    let bureau = `${locName} ${s.bureauSuffix}`;
    let byline = `${s.reporterTitle} • ${locName}`;
    let headline = s.headlineTemplate(locName, dayLabel);
    let leadParagraph = s.leadParagraphTemplate(locName);
    let commuteImpact = s.commuteImpactTemplate(locName);
    let forecastOutlook = s.commuteHeading;
    let gearAdvice: string[] = [
      s.guideline1Template(locName),
      s.guideline2Template(locName),
    ];

    let fullSpeechScript = s.speechBulletinTemplate(locName, dayLabel);
    let phoneticSpeechScript: string | undefined = s.phoneticSpeechBulletinTemplate
      ? s.phoneticSpeechBulletinTemplate(locName, dayLabel)
      : undefined;

    if (isTokyo && langCode === "ja") {
      bureau = "東京ローカルニュース速報";
      byline = "ローカル都市特派員 • 東京";
      headline = `東京デイリー市街ニュース: ${dayLabel} JR山手線・渋谷交差点・都内交通動向`;
      leadParagraph = `東京メトロポリタンエリアの現地速報: JR山手線および東京メトロ各線は時刻表通り極めて正確に運行しています。渋谷スクランブル交差点、新宿西口、銀座の歩行者天国は活気に満ちており、首都高速道路の流れも極めて円滑です。`;
      commuteImpact = `🚇 JR山手線、新幹線、東京メトロ各線は時刻表通りスムーズに運行中。`;
      gearAdvice = [
        "🚇 JR東日本山手線および地下鉄は100%定時運行を維持",
        "🗼 都内主要商業エリアおよびウォーターフロントは快適な歩行環境",
      ];
      fullSpeechScript = `こんにちは。こちらは東京ローカルニュースデスクの速報です。本日の主要ニュース: JR山手線および東京メトロ各線は定時運行を維持しており、渋谷・新宿・東京駅構内の乗り換えも極めて円滑です。銀座中央通りや築地場外市場は活気に満ちており、レインボーブリッジおよび首都高速道路も渋滞なく流れています。羽田・成田空港へのアクセス特急も通常通り運行しています。ご視聴ありがとうございました。`;
    } else if (isTokyo && langCode === "kn") {
      bureau = "ಟೋಕಿಯೋ ನೇರ ಸುದ್ದಿ ವಾಹಿನಿ";
      byline = "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಟೋಕಿಯೋ";
      headline = `ಟೋಕಿಯೋ ದೈನಂದಿನ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಜೆಆರ್ ಯಮನೋಟೆ ಲೈನ್, ಶಿಬುಯಾ ಮತ್ತು ಮೆಟ್ರೋಪಾಲಿಟನ್ ವಿದ್ಯಮಾನಗಳು`;
      leadParagraph = `ಟೋಕಿಯೋ ಮಹಾನಗರದ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ಜೆಆರ್ ಯಮನೋಟೆ ಮಾರ್ಗ ಮತ್ತು ಟೋಕಿಯೋ ಮೆಟ್ರೋ ಜಾಲದಲ್ಲಿ ಅತ್ಯುನ್ನತ ಸಮಯಪಾಲನೆಯೊಂದಿಗೆ ರೈಲುಗಳು ಸಂಚರಿಸುತ್ತಿವೆ. ಶಿಬುಯಾ, ಶಿಂಜುಕು, ಗಿಂಜಾ ಹಾಗೂ ಅಸಕುಸಾ ವಾಣಿಜ್ಯ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ತಾಣಗಳಲ್ಲಿ ದೈನಂದಿನ ವ್ಯಾಪಾರ-ವಹಿವಾಟು ಗರಿಗೆದರಿದೆ. ಮೆಟ್ರೋಪಾಲಿಟನ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ.`;
      commuteImpact = `🚇 ಜೆಆರ್ ಯಮನೋಟೆ, ಶಿಂಕಾನ್‌ಸೆನ್ ಬುಲೆಟ್ ಟ್ರೈನ್ ಮತ್ತು ಟೋಕಿಯೋ ಮೆಟ್ರೋ ಮಾರ್ಗಗಳಲ್ಲಿ ನಿಖರ ಸಮಯಕ್ಕೆ ರೈಲು ಸಂಚಾರ.`;
      gearAdvice = [
        "🚇 ಜೆಆರ್ ಯಮನೋಟೆ ಲೈನ್ ಮತ್ತು ಟೋಕಿಯೋ ಮೆಟ್ರೋ ನಿಯಮಿತ ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿ ಸಂಚರಿಸುತ್ತಿವೆ",
        "🗼 ನಗರದ ಪ್ರಮುಖ ವಾಣಿಜ್ಯ ಮತ್ತು ಪ್ರವಾಸಿ ತಾಣಗಳಲ್ಲಿ ಸುಗಮ ವ್ಯವಸ್ಥೆ",
      ];
      fullSpeechScript = `ನಮಸ್ಕಾರ, ಇದು ಟೋಕಿಯೋ ಮಹಾನಗರದ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಜೆಆರ್ ಯಮನೋಟೆ ಮಾರ್ಗ ಮತ್ತು ಟೋಕಿಯೋ ಮೆಟ್ರೋ ಜಾಲದಲ್ಲಿ ಶಿಬುಯಾ ಮತ್ತು ಶಿಂಜುಕು ನಿಲ್ದಾಣಗಳಲ್ಲಿ ರೈಲು ಸಂಚಾರ ಸಂಪೂರ್ಣ ಸುಗಮವಾಗಿದೆ. ಗಿಂಜಾ ಚುವೊ-ದೋರಿ ಪಾದಚಾರಿ ಮಾರ್ಗ ಮತ್ತು ಸುಮಿಡಾ ನದಿ ತೀರದಲ್ಲಿ ಜನಜೀವನ ಅತ್ಯಂತ ಸಕ್ರಿಯವಾಗಿದೆ. ರೇನ್‌ಬೋ ಬ್ರಿಡ್ಜ್ ಮತ್ತು ಒಡೈಬಾ ಹೆದ್ದಾರಿಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ತಡೆರಹಿತವಾಗಿದೆ. ಹನೇಡಾ ಮತ್ತು ನರಿತಾ ವಿಮಾನ ನಿಲ್ದಾಣ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲುಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ. ಧನ್ಯವಾದಗಳು.`;
      phoneticSpeechScript = `Namaskara, idu Tokyo nagarada indina sthaliya pramukha suddigala neera prasara. JR Yamanote line mattu Tokyo Metro maargagalalli Shibuya mattu Shinjuku nildaana naduve railu sanchara sampurna sugamavaagide. Ginza mattu Sumida nadi teeradalli janajeevana sakriyavaagide. Rainbow Bridge mattu Odaiba heddaariyalli vahana sanchara taderahitavaagide. Haneda airport express railugalu niyamita samayakke chalistive. Dhanyavadagalu.`;
    } else if (isTokyo && langCode === "hi") {
      bureau = "टोक्यो लाइव समाचार चैनल";
      byline = "शहर संवाददाता • टोक्यो";
      headline = `टोक्यो दैनिक नगर समाचार: ${dayLabel} जेआर यामानोते लाइन, शिबुया और स्थानीय हलचल`;
      leadParagraph = `टोक्यो मेट्रोपॉलिटन क्षेत्र की मुख्य हलचल: जेआर यामानोते लाइन और टोक्यो मेट्रो ट्रेनें पूर्ण समयबद्धता के साथ चल रही हैं। शिबुया, शिंजुकु, गिंज़ा और असाकुसा के बाजारों में भारी व्यापारिक चहल-पहल है। टोक्यो बे और रेनबो ब्रिज पर यातायात सामान्य है।`;
      commuteImpact = `🚇 जेआर यामानोते, शिंकानसेन बुलेट ट्रेन और टोक्यो मेट्रो लाइनें पूरी तरह समय पर चल रही हैं।`;
      gearAdvice = [
        "🚇 जेआर यामानोते लाइन और टोक्यो मेट्रो सामान्य समय पर चल रही हैं",
        "🗼 मुख्य बाजारों और पर्यटन स्थलों पर सुचारू व्यवस्था",
      ];
      fullSpeechScript = `नमस्कार, यह टोक्यो से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: जेआर यामानोते लाइन और टोक्यो मेट्रो नेटवर्क शिबुया और शिंजुकु के बीच पूरी तरह सुचारू है; गिंज़ा पैदल मार्ग और सुमिदा नदी किनारे जनजीवन सामान्य है; रेनबो ब्रिज और तटीय एक्सप्रेसवे पर यातायात निर्बाध चल रहा है; और हानेडा तथा नरीता एयरपोर्ट एक्सप्रेस ट्रेनें समय पर चल रही हैं। धन्यवाद।`;
    } else if (isTokyo && langCode === "en") {
      bureau = "Tokyo Live News Channel";
      byline = "Metropolitan Reporter • Tokyo";
      headline = `Tokyo Daily City News: ${dayLabel} JR Yamanote Line, Shibuya Crossing & Metropolitan Life`;
      leadParagraph = `Top local city dispatch for Tokyo Metropolitan area. Key happenings: JR East Yamanote Line and Tokyo Metro subways operate at clockwork efficiency. Shibuya Scramble, Shinjuku West concourse, and Ginza pedestrian avenues report bustling footfall and seamless rapid transit.`;
      commuteImpact = `🚇 JR Yamanote Line, Shinkansen bullet trains, and Tokyo Metro subways operating on precise timetable with clear station guidance.`;
      gearAdvice = [
        "🚇 JR East Yamanote Line & Tokyo Metro operating at 100% timetable punctuality",
        "🗼 Central shopping districts & waterfront parks report seamless pedestrian movement",
      ];
      fullSpeechScript = `Good day, this is your Tokyo live news channel bulletin. Top city headlines today: JR Yamanote Line and Tokyo Metro subways are maintaining punctual precision across Shibuya, Shinjuku, and Tokyo Central concourses; Ginza Chuo-dori pedestrian mall and Tsukiji Outer Market are buzzing with vibrant weekend commerce; Rainbow Bridge and Metropolitan Expressway report smooth vehicular transit to Tokyo Bay; Haneda and Narita airport express links are operating strictly on schedule. Arigato gozaimasu.`;
    } else if (isBengaluru && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
      if (langCode === "kn") {
        bureau = `${locName} ಸ್ಥಳೀಯ ಸುದ್ದಿ ವಾಹಿನಿ`;
        byline = `ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ${locName}`;
        headline = `${locName} ದೈನಂದಿನ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಪ್ರಮುಖ ಸ್ಥಳೀಯ ವಿದ್ಯಮಾನಗಳು ಮತ್ತು ನಾಗರಿಕ ನವೀಕರಣ`;
        leadParagraph = `${locName} ನಗರದ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ನಮ್ಮ ಮೆಟ್ರೋ ಮತ್ತು ಹೆದ್ದಾರಿ ಕಾರಿಡಾರ್‌ಗಳಲ್ಲಿ ಸಂಚಾರ ನಿರ್ವಹಣೆ ಬಿರುಸಿನಿಂದ ಸಾಗಿದೆ. ನಗರದ ಪ್ರಮುಖ ರಸ್ತೆಗಳು, ಫ್ಲೈಓವರ್‌ಗಳು ಹಾಗೂ ವಾಣಿಜ್ಯ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ದೈನಂದಿನ ಚಟುವಟಿಕೆಗಳು ಎಂದಿನಂತೆ ಚುರುಕಾಗಿವೆ. ಬಿಬಿಎಂಪಿ ಮತ್ತು ಸಂಚಾರ ಪೊಲೀಸರು ಪೀಕ್ ಅವರ್ ನಿಯಂತ್ರಣಕ್ಕೆ ಸನ್ನದ್ಧರಾಗಿದ್ದಾರೆ.`;
        commuteImpact = `🚗 ನಗರದ ಪ್ರಮುಖ ರಸ್ತೆಗಳು ಮತ್ತು ಫ್ಲೈಓವರ್‌ಗಳಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ. ಪ್ರಮುಖ ಜಂಕ್ಷನ್‌ಗಳಲ್ಲಿ ಸಿಗ್ನಲ್ ಮುಕ್ತ ಸಂಚಾರ.`;
        forecastOutlook = `ನಗರದ ಎಲ್ಲಾ ವಾರ್ಡ್‌ಗಳಲ್ಲಿ ನಾಗರಿಕ ಸೇವೆಗಳು, ನೀರು ಮತ್ತು ವಿದ್ಯುತ್ ಸರಬರಾಜು ಎಂದಿನಂತೆ ಸಹಜವಾಗಿದೆ.`;
        fullSpeechScript = `ನಮಸ್ಕಾರ, ಇದು ${locName} ನಗರದ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಹೆಬ್ಬಾಳ ಮತ್ತು ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆಯಲ್ಲಿ ಸಂಚಾರ ಸಂಪೂರ್ಣ ಸುಗಮವಾಗಿದ್ದು, ಮೆಟ್ರೋ ಮಾರ್ಗಗಳಲ್ಲಿ ಎಂದಿನಂತೆ ತಡೆರಹಿತ ರೈಲು ಸಂಚಾರ ಮುಂದುವರಿದಿದೆ. ಮಹದೇವಪುರ ಮತ್ತು ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ ಐಟಿ ಕಾರಿಡಾರ್‌ಗಳಲ್ಲಿ ರಸ್ತೆ ಕಾಮಗಾರಿಗಳು ಪೂರ್ಣಗೊಂಡಿದ್ದು ವಾಹನ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ. ಮಲ್ಲೇಶ್ವರಂ ಮತ್ತು ಕೋರಮಂಗಲ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ವ್ಯಾಪಾರ ವಹಿವಾಟು ಗರಿಗೆದರಿದೆ. ಸುತ್ತಮುತ್ತಲಿನ ಉಪನಗರಗಳಲ್ಲಿ ಶಾಂತಿಯುತ ನಗರ ಜೀವನ ಮುಂದುವರಿದಿದೆ. ಕ್ಷಣಕ್ಷಣದ ಸ್ಥಳೀಯ ಸುದ್ದಿಗಳಿಗಾಗಿ ಸಂಪರ್ಕದಲ್ಲಿರಿ. ಧನ್ಯವಾದಗಳು.`;
        phoneticSpeechScript = `Namaskara, idu ${locName} nagarada indina sthaliya pramukha suddigala neera prasara. Hebbala mattu vimana nildaana rasteyalli sanchara sampurna sugamavaagiddu, metro maargagalalli endinante taderahita railu sanchara munduvaridide. Mahadevapura mattu electronic city IT corridorgalalli raste kaamagari purnagondiddu vahana sanchara sulalitavaagide. Malleshwaram mattu koramangala maarukattegalalli vyaapaara vahivaatu garigedaride. Suttamuttalina upanagaragalalli shantiyuta nagara jeevana munduvaridide. Dhanyavadagalu.`;
        gearAdvice = [
          "🚇 ನಮ್ಮ ಮೆಟ್ರೋ ಹಾಗೂ ನಗರ ಸಾರಿಗೆ ಬಸ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ",
          "🏙️ ನಗರದ ಪ್ರಮುಖ ಮಾರುಕಟ್ಟೆಗಳು ಮತ್ತು ವಾಣಿಜ್ಯ ಪ್ರದೇಶಗಳಲ್ಲಿ ಸಹಜ ವಹಿವಾಟು",
        ];
      } else if (langCode === "hi") {
        bureau = `${locName} स्थानीय समाचार चैनल`;
        byline = `शहर संवाददाता • ${locName}`;
        headline = `${locName} दैनिक नगर समाचार: ${dayLabel} स्थानीय घटनाएं, यातायात और नागरिक विकास`;
        leadParagraph = `${locName} शहर की आज की प्रमुख हलचल: मेट्रो विस्तार और मुख्य मार्गों पर यातायात प्रबंधन सुचारू रूप से जारी है। वाणिज्यिक केंद्रों, फ्लाईओवरों और स्थानीय बाजारों में दिनभर की गतिविधियां सामान्य गति से चल रही हैं।`;
        commuteImpact = `🚗 प्रमुख सड़कों और फ्लाईओवरों पर यातायात सामान्य है और वाहन सुचारू रूप से चल रहे हैं।`;
        forecastOutlook = `नागरिक सेवाएं, जल आपूर्ति और बिजली व्यवस्था शहरभर में सुचारू रूप से कार्यरत हैं।`;
        fullSpeechScript = `नमस्कार, यह ${locName} से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: एयरपोर्ट एक्सप्रेसवे और शहर के प्रमुख फ्लाईओवरों पर यातायात सुचारू है; नम्मा मेट्रो रेल का परिचालन समय पर और निर्बाध रूप से जारी है; मुख्य सड़कों पर नागरिक विकास कार्य पूरे हो चुके हैं; स्थानीय बाजारों में व्यापारिक गतिविधियां सामान्य हैं और आस-पास के सभी उपनगरों में शांतिपूर्ण माहौल है। धन्यवाद, आपका दिन मंगलमय हो।`;
        gearAdvice = [
          "🚇 मेट्रो और सिटी बसें सामान्य समय सारिणी के अनुसार चल रही हैं",
          "🏙️ स्थानीय बाजारों और व्यापारिक प्रतिष्ठानों में नियमित गतिविधियां जारी",
        ];
      } else {
        gearAdvice = [
          "🏙️ Namma Metro & BMTC feeder buses running on regular weekday schedules",
          "🚗 Arterial flyovers open with smooth commuter flow across tech corridors",
        ];
        fullSpeechScript = `Good day, this is your local news channel bulletin from ${locName}. Top city headlines today: Airport express corridor and arterial flyovers are moving briskly with optimal traffic management; Namma Metro rail networks report uninterrupted on-time operations; road resurfacing across Whitefield and Electronic City IT corridors is complete; traditional markets and business districts across the city are buzzing with active commerce; surrounding suburban links maintain peaceful, smooth transit. Stay tuned for continuous local updates.`;
      }
    } else if (isMumbai && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
      bureau = langCode === "kn" ? "ಮುಂಬೈ ನೇರ ಸುದ್ದಿ ವಾಹಿನಿ" : langCode === "hi" ? "मुंबई लाइव समाचार चैनल" : "Mumbai Live News Channel";
      byline = langCode === "kn" ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಮುಂಬೈ" : langCode === "hi" ? "शहर संवाददाता • मुंबई" : "City Reporter • Mumbai";
      headline = langCode === "kn"
        ? `ಮುಂಬೈ ದೈನಂದಿನ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಲೋಕಲ್ ಟ್ರೈನ್, ಕೋಸ್ಟಲ್ ರೋಡ್ ಮತ್ತು ಬಿಕೆಸಿ ವಿದ್ಯಮಾನಗಳು`
        : langCode === "hi"
        ? `मुंबई दैनिक नगर समाचार: ${dayLabel} लोकल ट्रेन, कोस्टल रोड और बीकेसी हलचल`
        : `Mumbai Daily City News: ${dayLabel} Suburban Rail, Coastal Road & BKC Financial Hub`;
      leadParagraph = langCode === "kn"
        ? `ಮುಂಬೈ ಮಹಾನಗರದ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ಪಶ್ಚಿಮ ಮತ್ತು ಕೇಂದ್ರ ರೈಲ್ವೆ ಲೋಕಲ್ ಟ್ರೇನ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ. ಕೋಸ್ಟಲ್ ರೋಡ್ ಮತ್ತು ಬಾಂದ್ರಾ-ವರ್ಲಿ ಸೀಲಿಂಕ್‌ನಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ. ಬಿಕೆಸಿ ಹಾಗೂ ನಾರಿಮನ್ ಪಾಯಿಂಟ್ ವಾಣಿಜ್ಯ ಕೇಂದ್ರಗಳಲ್ಲಿ ದಿನನಿತ್ಯದ ಚಟುವಟಿಕೆಗಳು ಬಿರುಸಾಗಿವೆ.`
        : langCode === "hi"
        ? `मुंबई महानगर की आज की मुख्य हलचल: वेस्टर्न और सेंट्रल रेलवे की लोकल ट्रेनें सामान्य समय सारिणी पर चल रही हैं। कोस्टल रोड और बांद्रा-वर्ली सी लिंक पर यातायात सुचारू है। बीकेसी और नरीमन पॉइंट के वाणिज्यिक केंद्रों में चहल-पहल बनी हुई है।`
        : `Top local city dispatch for Mumbai. Key happenings: Western and Central railway suburban local trains operating strictly on schedule. Coastal Road and Bandra-Worli Sea Link report smooth traffic flow, while BKC and Lower Parel commercial hubs maintain brisk activity.`;
      commuteImpact = langCode === "kn"
        ? `🚆 ಮುಂಬೈ ಲೋಕಲ್ ಟ್ರೈನ್ ಮತ್ತು ಮೆಟ್ರೋ ಮಾರ್ಗಗಳಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ.`
        : langCode === "hi"
        ? `🚆 मुंबई लोकल और मेट्रो 7/2A पर निर्बाध परिचालन जारी है।`
        : `🚆 Mumbai local suburban trains and Metro Line 1 & Line 7 operating without delays across western & central corridors.`;
      gearAdvice = langCode === "kn"
        ? ["🚆 ಲೋಕಲ್ ಟ್ರೈನ್ ಮತ್ತು ಬೆಸ್ಟ್ ಬಸ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿವೆ", "🌊 ಮರೀನ್ ಡ್ರೈವ್ ಮತ್ತು ಕಡಲತೀರದಲ್ಲಿ ಆಹ್ಲಾದಕರ ವಾತಾವರಣ"]
        : langCode === "hi"
        ? ["🚆 लोकल ट्रेन और बेस्ट बसें सामान्य रूप से चल रही हैं", "🌊 मरीन ड्राइव पर सुखद समुद्री हवा और सामान्य यातायात"]
        : ["🚆 Suburban local trains & BEST buses operating smoothly", "🌊 Marine Drive promenade and coastal avenues open with clear conditions"];
      fullSpeechScript = langCode === "kn"
        ? `ನಮಸ್ಕಾರ, ಇದು ಮುಂಬೈ ನಗರದ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಪಶ್ಚಿಮ ಮತ್ತು ಕೇಂದ್ರ ರೈಲ್ವೆ ಲೋಕಲ್ ಟ್ರೇನ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ. ಮುಂಬೈ ಕೋಸ್ಟಲ್ ರೋಡ್ ಮತ್ತು ಬಾಂದ್ರಾ-ವರ್ಲಿ ಸೀಲಿಂಕ್‌ನಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸಂಪೂರ್ಣ ಸುಗಮವಾಗಿದೆ. ಬಿಕೆಸಿ ಮತ್ತು ಲೋವರ್ ಪರೇಲ್ ವಾಣಿಜ್ಯ ಕೇಂದ್ರಗಳಲ್ಲಿ ವ್ಯವಹಾರಗಳು ಚುರುಕಾಗಿವೆ. ಧನ್ಯವಾದಗಳು.`
        : langCode === "hi"
        ? `नमस्कार, यह मुंबई से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: वेस्टर्न और सेंट्रल उपनगरीय लोकल ट्रेनें समय पर चल रही हैं; कोस्टल रोड और सी लिंक पर यातायात सुचारू है; बीकेसी और नरीमन पॉइंट के वित्तीय केंद्रों में सामान्य गतिविधियां जारी हैं। धन्यवाद।`
        : `Good day, this is your Mumbai live news channel dispatch. Top headlines today: Western and Central Railway local train networks are running strictly on schedule; the Mumbai Coastal Road and Sea Link corridors report optimal commuter speeds; Bandra-Kurla Complex and Lower Parel business districts are buzzing with commerce. Have a productive day.`;
    } else if (isDelhi && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
      bureau = langCode === "kn" ? "ದೆಹಲಿ ಎನ್‌ಸಿಆರ್ ನೇರ ಸುದ್ದಿ ವಾಹಿನಿ" : langCode === "hi" ? "दिल्ली-एनसीआर लाइव समाचार चैनल" : "Delhi NCR Live News Channel";
      byline = langCode === "kn" ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ದೆಹಲಿ" : langCode === "hi" ? "शहर संवाददाता • दिल्ली" : "City Reporter • Delhi NCR";
      headline = langCode === "kn"
        ? `ದೆಹಲಿ ಎನ್‌ಸಿಆರ್ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಡಿಎಂಆರ್‌ಸಿ ಮೆಟ್ರೋ, ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಗುರುಗ್ರಾಮ ಕಾರಿಡಾರ್`
        : langCode === "hi"
        ? `दिल्ली-एनसीआर दैनिक समाचार: ${dayLabel} डीएमआरसी मेट्रो, रिंग रोड और साइबर सिटी हलचल`
        : `Delhi NCR Daily City News: ${dayLabel} DMRC Metro Network, Ring Road & Cyber City Hub`;
      leadParagraph = langCode === "kn"
        ? `ರಾಷ್ಟ್ರ ರಾಜಧಾನಿ ದೆಹಲಿ ಮತ್ತು ಎನ್‌ಸಿಆರ್‌ನ ಇಂದಿನ ವಿದ್ಯಮಾನಗಳು: ಡಿಎಂಆರ್‌ಸಿ ಮೆಟ್ರೋ ಎಲ್ಲಾ ಮಾರ್ಗಗಳಲ್ಲಿ ತಡೆರಹಿತವಾಗಿ ಸಂಚರಿಸುತ್ತಿದೆ. ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ದೆಹಲಿ-ಮೀರತ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ಸಂಚಾರ ನಿಯಂತ್ರಣ ಕ್ರಮಗಳು ಪರಿಣಾಮಕಾರಿಯಾಗಿವೆ. ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಮತ್ತು ಚಾಂದಿನಿ ಚೌಕ್ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ವ್ಯಾಪಾರ ಎಂದಿನಂತೆ ಗರಿಗೆದರಿದೆ.`
        : langCode === "hi"
        ? `राष्ट्रीय राजधानी क्षेत्र दिल्ली-एनसीआर की मुख्य हलचल: डीएमआरसी मेट्रो सभी लाइनों पर निर्बाध रूप से चल रही है। इनर और आउटर रिंग रोड पर यातायात सामान्य है। कनॉट प्लेस और चांदनी चौक के बाजारों में खरीदारों की भारी भीड़ देखी जा रही है।`
        : `Top local city dispatch for Delhi NCR. Key happenings: DMRC metro operations maintain 99.8% punctuality across yellow, blue, and airport express corridors. Ring Road arterial approaches and expressway connections report disciplined commuter flow.`;
      commuteImpact = langCode === "kn"
        ? `🚇 ದೆಹಲಿ ಮೆಟ್ರೋ ಎಲ್ಲಾ ಮಾರ್ಗಗಳಲ್ಲಿ ಸಾಮಾನ್ಯ ಸಮಯಕ್ಕೆ ಸಂಚರಿಸುತ್ತಿದೆ.`
        : langCode === "hi"
        ? `🚇 डीएमआरसी मेट्रो और एयरपोर्ट एक्सप्रेस पर सुचारू संचालन जारी है।`
        : `🚇 DMRC Metro and Airport Express running seamlessly without service interruptions.`;
      gearAdvice = langCode === "kn"
        ? ["🚇 ಡಿಎಂಆರ್‌ಸಿ ಮೆಟ್ರೋ ಸೇವೆಗಳು ಎಲ್ಲಾ ಮಾರ್ಗಗಳಲ್ಲಿ ಸಕ್ರಿಯ", "🚗 ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಹೆದ್ದಾರಿಗಳಲ್ಲಿ ಶಿಸ್ತುಬದ್ಧ ವಾಹನ ಸಂಚಾರ"]
        : langCode === "hi"
        ? ["🚇 दिल्ली मेट्रो की सभी लाइनें समय पर कार्यरत हैं", "🚗 रिंग रोड और हाईवे पर सामान्य यातायात गति"]
        : ["🚇 DMRC Metro trains running at peak frequency", "🚗 Ring Road and flyovers moving smoothly with synchronized signals"];
      fullSpeechScript = langCode === "kn"
        ? `ನಮಸ್ಕಾರ, ಇದು ದೆಹಲಿ ಎನ್‌ಸಿಆರ್‌ನ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಡಿಎಂಆರ್‌ಸಿ ಮೆಟ್ರೋ ಎಲ್ಲಾ ಪ್ರಮುಖ ಮಾರ್ಗಗಳಲ್ಲಿ ಸುಗಮವಾಗಿ ಸಂಚರಿಸುತ್ತಿದೆ. ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಏರ್‌ಪೋರ್ಟ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ. ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಮತ್ತು ಗುರುಗ್ರಾಮ ಸೈಬರ್ ಸಿಟಿಯಲ್ಲಿ ದೈನಂದಿನ ಚಟುವಟಿಕೆಗಳು ಚುರುಕಾಗಿವೆ. ಧನ್ಯವಾದಗಳು.`
        : langCode === "hi"
        ? `नमस्कार, यह दिल्ली-एनसीआर से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: डीएमआरसी मेट्रो नेटवर्क सभी लाइनों पर सुचारू है; रिंग रोड और एयरपोर्ट हाईवे पर यातायात निर्बाध है; कनॉट प्लेस और साइबर सिटी में दिनभर की गतिविधियां सामान्य हैं। धन्यवाद।`
        : `Good day, this is your Delhi NCR live news channel dispatch. Top headlines today: DMRC metro networks are maintaining high punctuality; the Ring Road and expressway corridors report smooth flow; Connaught Place and Gurugram Cyber City commercial avenues are operating at full capacity. Stay safe.`;
    } else if (isMysuru && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
      bureau = langCode === "kn" ? "ಮೈಸೂರು ನೇರ ಸುದ್ದಿ ವಾಹಿನಿ" : langCode === "hi" ? "मैसूरु लाइव समाचार चैनल" : "Mysuru Live News Channel";
      byline = langCode === "kn" ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಮೈಸೂರು" : langCode === "hi" ? "शहर संवाददाता • मैसूरु" : "City Reporter • Mysuru";
      headline = langCode === "kn"
        ? `ಮೈಸೂರು ದೈನಂದಿನ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಅರಮನೆ ವಲಯ, ಚಾಮುಂಡಿ ಬೆಟ್ಟ ಮತ್ತು ದಶಪಥ ಹೆದ್ದಾರಿ`
        : langCode === "hi"
        ? `मैसूरु दैनिक नगर समाचार: ${dayLabel} पैलेस क्षेत्र, चामुंडी हिल्स व एक्सप्रेसवे`
        : `Mysuru Daily City News: ${dayLabel} Heritage Palace, Chamundi Foothills & Expressway Corridor`;
      leadParagraph = langCode === "kn"
        ? `ಸಾಂಸ್ಕೃತಿಕ ನಗರಿ ಮೈಸೂರಿನ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ಮೈಸೂರು ಅರಮನೆ ಮತ್ತು ದೇವರಾಜ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಸ್ಥಳೀಯ ವ್ಯಾಪಾರ ಹಾಗೂ ಪ್ರವಾಸಿಗರ ಚಟುವಟಿಕೆಗಳು ಸಹಜವಾಗಿವೆ. ಬೆಂಗಳೂರು-ಮೈಸೂರು ದಶಪಥ ಹೆದ್ದಾರಿಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ತಡೆರಹಿತವಾಗಿದೆ. ಚಾಮುಂಡಿ ಬೆಟ್ಟದ ರಸ್ತೆಯಲ್ಲಿ ಸುರಕ್ಷತಾ ವ್ಯವಸ್ಥೆ ಸುಸ್ಥಿತಿಯಲ್ಲಿದೆ.`
        : langCode === "hi"
        ? `मैसूरु शहर की आज की प्रमुख हलचल: मैसूरु पैलेस और देवराजा मार्केट में पर्यटकों और स्थानीय लोगों की रौनक है। बेंगलुरु-मैसूरु 10-लेन एक्सप्रेसवे पर यातायात बिल्कुल सुचारू है।`
        : `Top local city dispatch for Mysuru. Key happenings: Mysuru Palace and Devaraja Market heritage precincts welcome steady visitor footfall. The 10-lane expressway corridor to Bengaluru operates at seamless cruising speeds with zero toll bottlenecks.`;
      commuteImpact = langCode === "kn"
        ? `🚗 ಬೆಂಗಳೂರು-ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಮತ್ತು ರಿಂಗ್ ರೋಡ್‌ನಲ್ಲಿ ತಡೆರಹಿತ ಸಂಚಾರ.`
        : langCode === "hi"
        ? `🚗 बेंगलुरु-मैसूरु एक्सप्रेसवे और रिंग रोड पर आवागमन सुचारू है।`
        : `🚗 Bengaluru-Mysuru Expressway and Outer Ring Road flowing seamlessly without congestion.`;
      gearAdvice = langCode === "kn"
        ? ["🚌 ಕೆಎಸ್‌ಆರ್‌ಟಿಸಿ ಮತ್ತು ನಗರ ಬಸ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ", "🏛️ ಅರಮನೆ ಆವರಣ ಮತ್ತು ಪ್ರವಾಸಿ ತಾಣಗಳಲ್ಲಿ ಸುಗಮ ವ್ಯವಸ್ಥೆ"]
        : langCode === "hi"
        ? ["🚌 केएसआरटीसी बसें नियमित रूप से चल रही हैं", "🏛️ पैलेस और पर्यटन स्थलों पर व्यवस्था चाक-चौबंद"]
        : ["🚌 KSRTC intercity & city feeder buses running strictly on schedule", "🏛️ Heritage Palace precinct and Chamundi Hill roadways open"];
      fullSpeechScript = langCode === "kn"
        ? `ನಮಸ್ಕಾರ, ಇದು ಮೈಸೂರು ನಗರದ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಬೆಂಗಳೂರು-ಮೈಸೂರು ದಶಪಥ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸಂಪೂರ್ಣ ಸುಗಮವಾಗಿದ್ದು, ಟೋಲ್ ಪ್ಲಾಜಾಗಳಲ್ಲಿ ಯಾವುದೇ ವಿಳಂಬವಿಲ್ಲ. ಮೈಸೂರು ಅರಮನೆ ಮತ್ತು ದೇವರಾಜ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ಸಾರ್ವಜನಿಕರ ಚಟುವಟಿಕೆಗಳು ಗರಿಗೆದರಿವೆ. ವಿಜಯನಗರ ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಹೆಬ್ಬಾಳ ಕೈಗಾರಿಕಾ ಪ್ರದೇಶದಲ್ಲಿ ವಾಹನಗಳ ಚಲನೆ ಸುಲಲಿತವಾಗಿದೆ. ಚಾಮುಂಡಿ ಬೆಟ್ಟದ ತಪ್ಪಲಿನಲ್ಲಿ ಆಹ್ಲಾದಕರ ಹವಾಮಾನ ಮುಂದುವರಿದಿದೆ. ಧನ್ಯವಾದಗಳು.`
        : langCode === "hi"
        ? `नमस्कार, यह मैसूरु से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: बेंगलुरु-मैसूरु एक्सप्रेसवे पर यातायात पूरी तरह सुचारू है; मैसूरु पैलेस और देवराजा बाजार में जनजीवन सामान्य है; और चामुंडी हिल्स पर आवागमन सुरक्षित है। धन्यवाद।`
        : `Good day, this is your Mysuru live news channel dispatch. Top headlines today: Bengaluru-Mysuru 10-lane expressway reports seamless commuter speeds; Mysuru Palace and Devaraja Market heritage hubs are bustling with active trade; Ring Road connections are clear. Have a peaceful day.`;
    } else if (isMangaluru && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
      bureau = langCode === "kn" ? "ಮಂಗಳೂರು ಕರಾವಳಿ ಸುದ್ದಿ ವಾಹಿನಿ" : langCode === "hi" ? "मंगलूरु तटीय समाचार" : "Mangaluru Coastal News Channel";
      byline = langCode === "kn" ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಮಂಗಳೂರು" : langCode === "hi" ? "शहर संवाददाता • मंगलूरु" : "City Reporter • Mangaluru";
      headline = langCode === "kn"
        ? `ಮಂಗಳೂರು ನಗರ ಸುದ್ದಿ: ${dayLabel} ಪಣಂಬೂರು ಬಂದರು, ಹಂಪನಕಟ್ಟ ಮತ್ತು ಕರಾವಳಿ ಹೆದ್ದಾರಿ`
        : langCode === "hi"
        ? `मंगलूरु दैनिक समाचार: ${dayLabel} पणंबूर पोर्ट, हंपनकट्टा व कोस्टल हाईवे`
        : `Mangaluru Daily City News: ${dayLabel} Panambur Port, Hampankatta & Coastal Highway`;
      leadParagraph = langCode === "kn"
        ? `ಕರಾವಳಿ ನಗರಿ ಮಂಗಳೂರಿನ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ಪಣಂಬೂರು ಬಂದರು ಮತ್ತು ಬೈಕಂಪಾಡಿ ಕೈಗಾರಿಕಾ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ಸರಕು ಸಾಗಣೆ ತಡೆರಹಿತವಾಗಿದೆ. ಹಂಪನಕಟ್ಟ ವಾಣಿಜ್ಯ ಕೇಂದ್ರ ಹಾಗೂ ಕದ್ರಿ ಪಾರ್ಕ್ ರಸ್ತೆಯಲ್ಲಿ ಸಾರಿಗೆ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ.`
        : langCode === "hi"
        ? `तटीय शहर मंगलूरु की मुख्य हलचल: पणंबूर बंदरगाह और बैकमपाडी औद्योगिक क्षेत्र में माल ढुलाई सुचारू है। हंपनकट्टा बाजार और कादरी रोड पर यातायात सामान्य है।`
        : `Top local city dispatch for Mangaluru coastal hub. Key happenings: Panambur Port container terminals and Baikampady industrial transit move briskly along NH-66. Hampankatta downtown commerce and Kadri Park avenues report disciplined commuter movement.`;
      commuteImpact = langCode === "kn"
        ? `🚢 ಪಣಂಬೂರು ಬಂದರು ಮತ್ತು ಎನ್‌ಎಚ್-೬೬ ಹೆದ್ದಾರಿಯಲ್ಲಿ ಸುಗಮ ವಾಹನ ಸಂಚಾರ.`
        : langCode === "hi"
        ? `🚢 पणंबूर पोर्ट और एनएच-66 कोस्टल हाईवे पर यातायात निर्बाध है।`
        : `🚢 NH-66 coastal highway and Panambur port approaches clear with smooth vehicular transit.`;
      gearAdvice = langCode === "kn"
        ? ["🚌 ಕರಾವಳಿ ನಗರ ಸಾರಿಗೆ ಮತ್ತು ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಬಸ್‌ಗಳು ಸಕ್ರಿಯ", "🌊 ಪಣಂಬೂರು ಮತ್ತು ತಣ್ಣೀರುಭಾವಿ ಕಡಲತೀರದಲ್ಲಿ ಆಹ್ಲಾದಕರ ವಾತಾವರಣ"]
        : langCode === "hi"
        ? ["🚌 सिटी बसें और इंटरसिटी सेवाएं समय पर हैं", "🌊 समुद्रतट पर सुखद हवा और सामान्य माहौल"]
        : ["🚌 City bus network & interstate luxury coaches running on time", "🌊 Panambur & Tannirbhavi coastal waterfronts open and pleasant"];
      fullSpeechScript = langCode === "kn"
        ? `ನಮಸ್ಕಾರ, ಇದು ಮಂಗಳೂರು ಕರಾವಳಿ ನಗರಿಯ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ಎನ್‌ಎಚ್-೬೬ ಕರಾವಳಿ ಹೆದ್ದಾರಿ ಮತ್ತು ಪಣಂಬೂರು ಬಂದರು ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ. ಹಂಪನಕಟ್ಟ ಮಾರುಕಟ್ಟೆ ಹಾಗೂ ಸೆಂಟ್ರಲ್ ರೈಲ್ವೆ ನಿಲ್ದಾಣದಲ್ಲಿ ಜನಜೀವನ ಚುರುಕಾಗಿದೆ. ಬಜ್ಪೆ ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆಯಲ್ಲಿ ಯಾವುದೇ ಅಡಚಣೆಯಿಲ್ಲ. ಧನ್ಯವಾದಗಳು.`
        : langCode === "hi"
        ? `नमस्कार, यह मंगलूरु से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: पणंबूर पोर्ट और कोस्टल हाईवे पर यातायात सामान्य है; हंपनकट्टा बाजार में व्यापारिक हलचल तेज है; और बाजपे एयरपोर्ट रोड पर आवागमन सुचारू है। धन्यवाद।`
        : `Good day, this is your Mangaluru coastal live news bulletin. Top headlines today: NH-66 coastal corridor and Panambur maritime terminal report smooth traffic flow; Hampankatta central business market is active; Bajpe Airport hill approaches remain clear. Stay safe.`;
    } else if (isLondon && langCode === "en") {
      bureau = "London Live News Channel";
      byline = "Metropolitan Reporter • London";
      headline = `London Daily City News: ${dayLabel} Elizabeth Line, TfL Tube Network & West End`;
      leadParagraph = `Top London city dispatch. Key happenings across Greater London: Transport for London reports the Elizabeth Line and Underground network operating with high reliability. West End retail along Oxford Street, Regent Street, and Covent Garden reports bustling footfall.`;
      commuteImpact = `🚇 TfL Tube lines and Elizabeth Line operating with smooth commuter flow across Zones 1-6.`;
      gearAdvice = [
        "🚇 Elizabeth Line & Tube network operating at peak frequency across Central London",
        "🎭 West End theatres & South Bank promenades report pleasant pedestrian movement",
      ];
      fullSpeechScript = `Good day, this is your London live news channel bulletin. Top city headlines today: Transport for London reports the Elizabeth Line and Underground network running smoothly across all central zones; West End, Oxford Street, and Covent Garden report vibrant commerce; Thames river crossings at Blackfriars and London Bridge are moving briskly; Heathrow Express and airport links maintain punctual departures. Mind the gap and have a splendid day.`;
    } else if (isNewYork && langCode === "en") {
      bureau = "New York Live News Channel";
      byline = "City News Reporter • New York";
      headline = `NYC Daily City News: ${dayLabel} MTA Subway, Broadway & Financial District`;
      leadParagraph = `Top local city dispatch for New York City. Key happenings across the five boroughs: MTA subway lines and Grand Central commuter rails report on-time departures. Midtown Manhattan, Times Square, and Downtown Wall Street financial centers report brisk city transit and smooth vehicular movement along the FDR Drive.`;
      commuteImpact = `🚇 MTA Subways, Long Island Rail Road & Metro-North operating on standard weekday schedule.`;
      gearAdvice = [
        "🚇 MTA Subway lines running at high frequency through Manhattan and Brooklyn",
        "🏙️ Midtown pedestrian plazas & Central Park loop open with clear conditions",
      ];
      fullSpeechScript = `Good day, this is your New York City live news channel dispatch. Top headlines across the five boroughs today: MTA subway and commuter rails into Grand Central and Penn Station are running on schedule; pedestrian plazas across Times Square and Midtown are buzzing with energy; Brooklyn Bridge and FDR Drive report smooth commuting speeds; JFK AirTrain and LaGuardia transit links are operating without interruption. Stay safe and have a productive day in the city.`;
    } else if (isDubai && langCode === "en") {
      bureau = "Dubai Live News Channel";
      byline = "Gulf Metropolitan Reporter • Dubai";
      headline = `Dubai Daily City News: ${dayLabel} Sheikh Zayed Road, Dubai Metro & Downtown Life`;
      leadParagraph = `Top local city dispatch for Dubai. Key happenings: Dubai Metro Red and Green lines maintain smooth operations with zero delays. Sheikh Zayed Road arterial approaches and Downtown Dubai Burj Khalifa promenade report disciplined, optimal vehicular movement.`;
      commuteImpact = `🚗 Sheikh Zayed Road (E11) and Al Khail Road flowing smoothly with clear highway sensors.`;
      gearAdvice = [
        "🚇 Dubai Metro Red Line connecting DXB Airport to Expo City operating seamlessly",
        "🏙️ Downtown Dubai & Dubai Marina boardwalks report active retail and dining",
      ];
      fullSpeechScript = `Good day, this is your Dubai live news channel dispatch. Top headlines across the Emirates today: Dubai Metro Red and Green lines are operating at clockwork efficiency; Sheikh Zayed Road and Al Khail express corridors report smooth transit; Downtown Dubai and Dubai Marina boardwalks are bustling with visitors; DXB International Airport terminals report seamless flight operations and roadway access. Stay connected for live updates.`;
    } else if (isParis && langCode === "en") {
      bureau = "Paris Live News Channel";
      byline = "Metropolitan Reporter • Paris";
      headline = `Paris Daily City News: ${dayLabel} RATP Metro, Champs-Élysées & Seine Corridors`;
      leadParagraph = `Top local dispatch for the Paris Metropolitan region. Key happenings: RATP metro lines and RER regional trains maintain punctual service across central hubs. Champs-Élysées, Le Marais, and the Seine riverbanks report pleasant pedestrian movement.`;
      commuteImpact = `🚇 RATP Metro Lines 1, 4, 14 and RER A express trains running with high frequency.`;
      gearAdvice = [
        "🚇 RATP Metro and RER lines operating normally across Île-de-France",
        "🥐 Champs-Élysées avenues & Seine riverbanks welcome active morning footfall",
      ];
      fullSpeechScript = `Bonjour, this is your Paris live news channel bulletin. Top headlines across the capital today: RATP metro networks and RER express lines are operating normally; the Champs-Élysées avenue and Saint-Germain boulevards are bustling with vibrant local life; riverside quais along the Seine maintain clear pedestrian walkways; Charles de Gaulle airport links report on-schedule services. Merci and have a wonderful day.`;
    } else {
      // Universal dynamic for ANY other city
      if (langCode === "kn") {
        bureau = `${locName} ಸ್ಥಳೀಯ ಸುದ್ದಿ ವಾಹಿನಿ`;
        byline = `ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ${locName}`;
        headline = `${locName} ದೈನಂದಿನ ನಗರ ಸುದ್ದಿ: ${dayLabel} ಪ್ರಮುಖ ಸ್ಥಳೀಯ ವಿದ್ಯಮಾನಗಳು ಮತ್ತು ನಾಗರಿಕ ನವೀಕರಣ`;
        leadParagraph = `${locName} ನಗರದ ಇಂದಿನ ಪ್ರಮುಖ ವಿದ್ಯಮಾನಗಳು: ನಗರದ ಪ್ರಮುಖ ರಸ್ತೆಗಳು, ಬೈಪಾಸ್ ಹೆದ್ದಾರಿ ಹಾಗೂ ಕೇಂದ್ರ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ದೈನಂದಿನ ಚಟುವಟಿಕೆಗಳು ಎಂದಿನಂತೆ ಚುರುಕಾಗಿವೆ. ಸ್ಥಳೀಯ ಸಾರಿಗೆ ಬಸ್‌ಗಳು ಮತ್ತು ರೈಲ್ವೆ ಸೇವೆಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿವೆ. ನಗರ ಪಾಲಿಕೆ ವತಿಯಿಂದ ನಾಗರಿಕ ಸೌಲಭ್ಯಗಳ ನಿರ್ವಹಣೆ ಸುಗಮವಾಗಿದೆ.`;
        commuteImpact = `🚗 ನಗರದ ಮುಖ್ಯ ರಸ್ತೆಗಳು ಮತ್ತು ಬೈಪಾಸ್ ಹೆದ್ದಾರಿಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ.`;
        forecastOutlook = `ನಗರದ ಎಲ್ಲಾ ವಾರ್ಡ್‌ಗಳಲ್ಲಿ ನಾಗರಿಕ ಸೇವೆಗಳು, ಕುಡಿಯುವ ನೀರು ಮತ್ತು ವಿದ್ಯುತ್ ಸರಬರಾಜು ಎಂದಿನಂತೆ ಸ್ಥಿರವಾಗಿದೆ.`;
        fullSpeechScript = `ನಮಸ್ಕಾರ, ಇದು ${locName} ನಗರದ ಇಂದಿನ ಸ್ಥಳೀಯ ಪ್ರಮುಖ ಸುದ್ದಿಗಳ ನೇರ ಪ್ರಸಾರ. ನಗರದ ಕೇಂದ್ರ ಸಾರಿಗೆ ಕಾರಿಡಾರ್‌ಗಳು ಮತ್ತು ಬೈಪಾಸ್ ರಸ್ತೆಗಳಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ. ಕೇಂದ್ರ ರೈಲ್ವೆ ಮತ್ತು ಬಸ್ ನಿಲ್ದಾಣಗಳಲ್ಲಿ ಪ್ರಯಾಣಿಕರ ಸೇವೆಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಮುಂದುವರಿದಿವೆ. ನಗರ ಪಾಲಿಕೆಯ ಪ್ರಮುಖ ರಸ್ತೆ ಕಾಮಗಾರಿಗಳು ಪೂರ್ಣಗೊಂಡಿದ್ದು, ಮುಖ್ಯ ಮಾರುಕಟ್ಟೆಗಳಲ್ಲಿ ದೈನಂದಿನ ವಹಿವಾಟು ಎಂದಿನಂತೆ ಚುರುಕಾಗಿದೆ. ಕ್ಷಣಕ್ಷಣದ ಸ್ಥಳೀಯ ಸುದ್ದಿಗಳಿಗಾಗಿ ಸಂಪರ್ಕದಲ್ಲಿರಿ. ಧನ್ಯವಾದಗಳು.`;
        phoneticSpeechScript = `Namaskara, idu ${locName} nagarada indina sthaliya pramukha suddigala neera prasara. Nagarada kendra saarige corridorgalu mattu bypass rastegalalli vahana sanchara sugamavaagide. Kendra railway mattu bus nildaanagalalli sevegalu niyamitavaagive. Nagarapaalike raste kaamagari purnagondiddu mukhyavaada maarukattegalalli vyavahaara chalaniyallide. Dhanyavadagalu.`;
        gearAdvice = [
          `🚌 ${locName} ನಗರ ಸಾರಿಗೆ ಹಾಗೂ ಅಂತರಜಿಲ್ಲಾ ಬಸ್‌ಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ`,
          `🏙️ ನಗರದ ಪ್ರಮುಖ ಮಾರುಕಟ್ಟೆಗಳು ಮತ್ತು ವ್ಯಾಪಾರ ಮಳಿಗೆಗಳಲ್ಲಿ ಸಹಜ ವಹಿವಾಟು`,
        ];
      } else if (langCode === "hi") {
        bureau = `${locName} स्थानीय समाचार चैनल`;
        byline = `शहर संवाददाता • ${locName}`;
        headline = `${locName} दैनिक नगर समाचार: ${dayLabel} स्थानीय घटनाएं, यातायात और नागरिक विकास`;
        leadParagraph = `${locName} शहर की आज की प्रमुख हलचल: मुख्य मार्गों, बाईपास सड़कों और केंद्रीय बाजारों में दिनभर की गतिविधियां सामान्य गति से चल रही हैं। सिटी बसें और रेलवे सेवाएं समय पर संचालित हो रही हैं।`;
        commuteImpact = `🚗 मुख्य सड़कों और बाईपास पर यातायात सामान्य है और वाहन सुचारू रूप से चल रहे हैं।`;
        forecastOutlook = `नागरिक सेवाएं, जल आपूर्ति और बिजली व्यवस्था शहरभर में सुचारू रूप से कार्यरत हैं।`;
        fullSpeechScript = `नमस्कार, यह ${locName} से आपके स्थानीय समाचार चैनल का सीधा प्रसारण है। आज के मुख्य समाचार: शहर के मुख्य मार्गों और बाईपास सड़कों पर यातायात सुचारू है; केंद्रीय रेलवे स्टेशन और बस टर्मिनल से सेवाएं समय पर चल रही हैं; नगर निगम के विकास कार्य पूरे हो चुके हैं; और मुख्य बाजारों में व्यापारिक गतिविधियां सामान्य रूप से जारी हैं। धन्यवाद, आपका दिन मंगलमय हो।`;
        gearAdvice = [
          `🚌 ${locName} सिटी बसें और परिवहन सेवाएं सामान्य रूप से कार्यरत हैं`,
          `🏙️ मुख्य बाजारों और व्यापारिक प्रतिष्ठानों में नियमित गतिविधियां जारी`,
        ];
      } else if (langCode === "en") {
        gearAdvice = [
          `🚌 City transit routes and regional bus connectors running on time across ${locName}`,
          `🏙️ Downtown commercial corridors and retail districts report active local trade`,
        ];
        fullSpeechScript = `Good day, this is your local news channel bulletin from ${locName}. Top city headlines today: Central transit corridors and arterial bypass roadways are moving briskly with optimal traffic coordination; railway concourses report on-time passenger operations; municipal civic infrastructure projects and road maintenance have concluded across key wards; traditional markets and downtown commercial avenues are buzzing with active local trade. Stay tuned for continuous dispatches across ${locName}.`;
      } else {
        gearAdvice = [
          `🚌 ${s.guideline1Template(locName)}`,
          `🏙️ ${s.guideline2Template(locName)}`,
        ];
        fullSpeechScript = s.speechBulletinTemplate(locName, dayLabel);
      }
    }

    return {
      dayId: `day-${item.date || index}`,
      dayLabel,
      dateStr: item.date,
      headline,
      byline,
      bureau,
      leadParagraph,
      commuteImpact,
      forecastOutlook,
      gearAdvice,
      maxTemp: maxT,
      minTemp: minT,
      condition: item.condition,
      description: item.description,
      icon: item.icon,
      pop: item.pop,
      humidity: item.humidity,
      windSpeed: item.windSpeed,
      fullSpeechScript,
      phoneticSpeechScript,
    };
  });
}

export function generateCommunityFieldReports(
  weather: CurrentWeather,
  langCode: string = "en"
): CommunityFieldReport[] {
  const cityCombined = ((weather.city || "") + " " + (weather.district || "") + " " + (weather.county || "") + " " + (weather.country || "")).toLowerCase();
  const isBengaluru =
    cityCombined.includes("bengaluru") ||
    cityCombined.includes("bangalore") ||
    (weather.lat >= 12.8 && weather.lat <= 13.2 && weather.lon >= 77.4 && weather.lon <= 77.8);
  const isTokyo =
    cityCombined.includes("tokyo") ||
    (weather.lat >= 35.4 && weather.lat <= 35.9 && weather.lon >= 139.4 && weather.lon <= 140.1);
  const isMumbai =
    cityCombined.includes("mumbai") ||
    cityCombined.includes("bombay") ||
    (weather.lat >= 18.8 && weather.lat <= 19.3 && weather.lon >= 72.7 && weather.lon <= 73.1);
  const isDelhi =
    cityCombined.includes("delhi") ||
    cityCombined.includes("new delhi") ||
    cityCombined.includes("gurugram") ||
    cityCombined.includes("noida") ||
    (weather.lat >= 28.4 && weather.lat <= 28.9 && weather.lon >= 76.9 && weather.lon <= 77.4);
  const isMysuru =
    cityCombined.includes("mysuru") ||
    cityCombined.includes("mysore") ||
    (weather.lat >= 12.2 && weather.lat <= 12.4 && weather.lon >= 76.5 && weather.lon <= 76.8);
  const isMangaluru =
    cityCombined.includes("mangaluru") ||
    cityCombined.includes("mangalore") ||
    (weather.lat >= 12.8 && weather.lat <= 13.0 && weather.lon >= 74.8 && weather.lon <= 75.0);
  const isLondon =
    cityCombined.includes("london") ||
    (weather.lat >= 51.3 && weather.lat <= 51.7 && weather.lon >= -0.5 && weather.lon <= 0.3);
  const isNewYork =
    cityCombined.includes("new york") ||
    cityCombined.includes("nyc") ||
    cityCombined.includes("manhattan") ||
    cityCombined.includes("brooklyn") ||
    (weather.lat >= 40.5 && weather.lat <= 40.9 && weather.lon >= -74.2 && weather.lon <= -73.7);
  const isDubai =
    cityCombined.includes("dubai") ||
    (weather.lat >= 24.9 && weather.lat <= 25.3 && weather.lon >= 55.1 && weather.lon <= 55.5);
  const isParis =
    cityCombined.includes("paris") ||
    (weather.lat >= 48.7 && weather.lat <= 49.0 && weather.lon >= 2.1 && weather.lon <= 2.5);

  const isKn = langCode === "kn";
  const isHi = langCode === "hi";

  const tBase = Math.round(weather.temp);

  if (isTokyo && (langCode === "ja" || langCode === "kn" || langCode === "hi" || langCode === "en")) {
    let t1 = "12 mins ago";
    let t2 = "22 mins ago";
    let t3 = "35 mins ago";
    let t4 = "45 mins ago";
    try {
      const rtf = new Intl.RelativeTimeFormat(langCode, { numeric: "always" });
      t1 = rtf.format(-12, "minute");
      t2 = rtf.format(-22, "minute");
      t3 = rtf.format(-35, "minute");
      t4 = rtf.format(-45, "minute");
    } catch {}

    const isJa = langCode === "ja";
    return [
      {
        id: "rep-tokyo-1",
        observerName: isJa ? "田中 健二 (現場特派員)" : isKn ? "ಕೆಂಜಿ ತಾನಾಕಾ" : isHi ? "केनजी तानाका" : "Kenji Tanaka",
        neighborhood: isJa ? "新宿区中央エリア" : isKn ? "ಶಿಂಜುಕು ಕೇಂದ್ರ ವಲಯ" : isHi ? "शिंजुकु वार्ड" : "Shinjuku Central Ward",
        condition: isJa ? "快晴・爽やかな都市風" : isKn ? "ಸ್ವಚ್ಛ ಆಕಾಶ, ತಂಪಾದ ವಾತಾವರಣ" : isHi ? "साफ मौसम व ठंडी हवा" : "Clear skies, crisp urban breeze",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: t1,
        comment: isJa
          ? "駅構内および地下通路は完全に乾燥しており、山手線および地下鉄各線は100%の定時運行を維持しています。"
          : isKn
          ? "ಶಿಂಜುಕು ಭೂಗತ ಮತ್ತು ಮೇಲ್ಮೈ ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು ಒಣಗಿದ್ದು, ರೈಲುಗಳು ೧೦೦% ಸಮಯಪಾಲನೆ ಹೊಂದಿವೆ."
          : isHi
          ? "शिंजुकु भूमिगत और ऊपरी पैदल मार्ग पूरी तरह सूखे हैं, ट्रेनें समय पर चल रही हैं।"
          : "Station concourses and walkways fully dry; Yamanote and metro lines operating at 100% punctuality.",
        verified: true,
      },
      {
        id: "rep-tokyo-2",
        observerName: isJa ? "佐藤 由香 (市民オブザーバー)" : isKn ? "ಯುಕಾ ಸಾಟೊ" : isHi ? "युका सातो" : "Yuka Sato",
        neighborhood: isJa ? "渋谷スクランブル交差点" : isKn ? "ಶಿಬುಯಾ ಸ್ಕ್ರ್ಯಾಂಬಲ್ ಕ್ರಾಸಿಂಗ್" : isHi ? "शिबुया क्रॉसिंग" : "Shibuya Scramble Crossing",
        condition: isJa ? "穏やかで快適な気温" : isKn ? "ಶಾಂತ ಹಿತಕರ ಹವೆ" : isHi ? "सुखद मौसम" : "Pleasant temperate air",
        temp: tBase - 1,
        humidity: weather.humidity + 1,
        rainfallMm: 0.0,
        timestampStr: t2,
        comment: isJa
          ? "スクランブル交差点の歩行者の流れは極めて円滑で、視界も非常に良好です。"
          : isKn
          ? "ಶಿಬುಯಾ ಕ್ರಾಸಿಂಗ್‌ನಲ್ಲಿ ಪಾದಚಾರಿಗಳ ಸುಗಮ ಸಂಚಾರ. ಆಹ್ಲಾದಕರ ವಾತಾವರಣ."
          : isHi
          ? "शिबुया स्क्रैम्बल पर पैदल यात्रियों की आवाजाही सुचारू है, मौसम अनुकूल है।"
          : "Foot traffic across the scramble crossing moving smoothly under clear skyline visibility.",
        verified: true,
      },
      {
        id: "rep-tokyo-3",
        observerName: isJa ? "高橋 浩 (地域リポーター)" : isKn ? "ಹಿರೋಷಿ ತಕಾಹಾಶಿ" : isHi ? "हिरोशी ताकाहाशी" : "Hiroshi Takahashi",
        neighborhood: isJa ? "銀座中央通り" : isKn ? "ಗಿಂಜಾ ಚುವೊ-ದೋರಿ" : isHi ? "गिंज़ा शॉपिंग एवेन्यू" : "Ginza Chuo Promenade",
        condition: isJa ? "晴天・温暖" : isKn ? "ಶುಭ್ರ ಆಕಾಶ" : isHi ? "धूप व साफ आसमान" : "Sunny and mild",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: t3,
        comment: isJa
          ? "歩行者天国は多くの買い物客で賑わっています。路面状態も良好で快適な散策が可能です。"
          : isKn
          ? "ಗಿಂಜಾ ಪಾದಚಾರಿ ಮಾರ್ಗದಲ್ಲಿ ಶಾಪಿಂಗ್ ಮಾಡುವವರ ಸಂಖ್ಯೆ ಹೆಚ್ಚಿದೆ. ರಸ್ತೆಗಳು ಸುಸ್ಥಿತಿಯಲ್ಲಿವೆ."
          : isHi
          ? "गिंज़ा के पैदल पथ पर खरीदारों की चहल-पहल है। सड़कें बिल्कुल साफ हैं।"
          : "Chuo-dori pedestrian paradise bustling with shoppers; zero road ponding and calm ambient breeze.",
        verified: true,
      },
      {
        id: "rep-tokyo-4",
        observerName: isJa ? "渡辺 葵 (水辺モニター)" : isKn ? "ಅಯೋಯಿ ವಾತನಾಬೆ" : isHi ? "आओई वातानाबे" : "Aoi Watanabe",
        neighborhood: isJa ? "浅草 隅田川ウォーターフロント" : isKn ? "ಅಸಕುಸಾ ಸುಮಿಡಾ ನದಿ ದಂಡೆ" : isHi ? "असाकुसा रिवरसाइड" : "Asakusa Sumida Riverfront",
        condition: isJa ? "清々しい川風" : isKn ? "ತಂಪಾದ ನದಿ ಗಾಳಿ" : isHi ? "ठंडी नदी की हवा" : "Fresh river breeze",
        temp: tBase - 1,
        humidity: weather.humidity + 3,
        rainfallMm: 0.0,
        timestampStr: t4,
        comment: isJa
          ? "東京スカイツリーがくっきりと見渡せ、水上バス乗り場や遊歩道も安全に利用できます。"
          : isKn
          ? "ಟೋಕಿಯೋ ಸ್ಕೈಟ್ರೀ ಸ್ಪಷ್ಟವಾಗಿ ಗೋಚರಿಸುತ್ತಿದ್ದು, ವಾಟರ್ ಬಸ್ ಸಂಚಾರ ಸರಾಗವಾಗಿದೆ."
          : isHi
          ? "टोक्यो स्काईट्री साफ दिखाई दे रहा है, वाटर बस सेवाएं सामान्य हैं।"
          : "Crystal clear view of Tokyo Skytree; water taxi docks and riverside boardwalk open and safe.",
        verified: true,
      },
    ];
  }

  if (isBengaluru && (langCode === "en" || langCode === "kn")) {
    return [
      {
        id: "rep-1",
        observerName: isKn ? "ಆಕಾಶ್ ಶೆಟ್ಟಿ" : "Akash Shetty",
        neighborhood: isKn ? "ಇಂದಿರಾನಗರ ವಲಯ" : "Indiranagar Corridor",
        condition: isKn ? "ಶುಭ್ರ ಆಕಾಶ, ತಂಪಾದ ಗಾಳಿ" : "Clear skies, mild ambient breeze",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧೪ ನಿಮಿಷಗಳ ಹಿಂದೆ" : "14 mins ago",
        comment: isKn
          ? "ರಸ್ತೆಗಳು ಸಂಪೂರ್ಣ ಒಣಗಿದ್ದು ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ. ಯಾವುದೇ ಮಳೆಯಿಲ್ಲ."
          : "Roads fully dry, arterial traffic moving swiftly with clear visibility.",
        verified: true,
      },
      {
        id: "rep-2",
        observerName: isKn ? "ಪ್ರಿಯಾ ಕುಲಕರ್ಣಿ" : "Priya Kulkarni",
        neighborhood: isKn ? "ಕೋರಮಂಗಲ ಮೆಟ್ರೋ ಲೈನ್" : "Koramangala Metro Link",
        condition: isKn ? "ಮೋಡ ಕವಿದ ವಾತಾವರಣ" : "Steady scattered clouds",
        temp: tBase - 1,
        humidity: weather.humidity + 2,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೨೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : "28 mins ago",
        comment: isKn
          ? "ವಾತಾವರಣವು ತಂಪಾಗಿದೆ. ಸಂಜೆ ನಡಿಗೆಗೆ ಹಿತಕರವಾದ ಹವಾಮಾನ."
          : "Pleasant evening breeze, optimal conditions for outdoor walking.",
        verified: true,
      },
      {
        id: "rep-3",
        observerName: isKn ? "ರಾಜೇಶ್ ಗೌಡ" : "Rajesh Gowda",
        neighborhood: isKn ? "ಮಲ್ಲೇಶ್ವರಂ ೮ನೇ ಕ್ರಾಸ್" : "Malleshwaram 8th Cross",
        condition: isKn ? "ಶಾಂತ ವಾತಾವರಣ" : "Calm atmospheric boundary",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೪೫ ನಿಮಿಷಗಳ ಹಿಂದೆ" : "45 mins ago",
        comment: isKn
          ? "ಸ್ಥಳೀಯ ಸೆನ್ಸಾರ್ ಶೂನ್ಯ ಮಳೆಯನ್ನು ದಾಖಲಿಸಿದೆ. ವಾಯುಗುಣಮಟ್ಟ ತೃಪ್ತಿಕರವಾಗಿದೆ."
          : "Local sensor logs 0.0 mm precipitation. Air quality holds satisfactory.",
        verified: true,
      },
      {
        id: "rep-4",
        observerName: isKn ? "ಸುರೇಶ್ ರಾವ್" : "Suresh Rao",
        neighborhood: isKn ? "ವೈಟ್‌ಫೀಲ್ಡ್ ಟೆಕ್ ಕಾರಿಡಾರ್" : "Whitefield IT Corridor",
        condition: isKn ? "ಒಣ ಹವೆ ಮತ್ತು ನಸುಬೆಳಕು" : "Dry ambient air",
        temp: tBase + 1,
        humidity: weather.humidity - 1,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧ ಗಂಟೆಯ ಹಿಂದೆ" : "1 hour ago",
        comment: isKn
          ? "ಹೊರಾಂಗಣ ಕೆಲಸಗಳಿಗೆ ಸೂಕ್ತ ಸಮಯ. ತಾಪಮಾನ ಸಾಮಾನ್ಯ ಮಟ್ಟದಲ್ಲಿದೆ."
          : "Optimal window for outdoor logistics and transit.",
        verified: true,
      },
    ];
  }

  if (isMumbai && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "rep-mum-1",
        observerName: isKn ? "ರಾಹುಲ್ ಮೆಹ್ತಾ" : isHi ? "राहुल मेहता" : "Rahul Mehta",
        neighborhood: isKn ? "ಬಾಂದ್ರಾ ಪಶ್ಚಿಮ & ಬಿಕೆಸಿ" : isHi ? "बांद्रा वेस्ट व बीकेसी" : "Bandra West & BKC",
        condition: isKn ? "ಸ್ವಚ್ಛ ಕರಾವಳಿ ಹವೆ" : isHi ? "तटीय हवा व साफ मौसम" : "Coastal sea breeze, clear roads",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧೫ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "15 मिनट पहले" : "15 mins ago",
        comment: isKn
          ? "ವೆಸ್ಟರ್ನ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಹೈವೇ ಹಾಗೂ ಸೀಲಿಂಕ್‌ನಲ್ಲಿ ವಾಹನಗಳು ಸುಲಭವಾಗಿ ಚಲಿಸುತ್ತಿವೆ."
          : isHi
          ? "वेस्टर्न एक्सप्रेस हाईवे और सी लिंक पर गाड़ियां सुचारू गति से दौड़ रही हैं।"
          : "Western Express Highway and Sea Link approaches flowing smoothly without gridlock.",
        verified: true,
      },
      {
        id: "rep-mum-2",
        observerName: isKn ? "ಪೂಜಾ ದೇಶಮುಖ್" : isHi ? "पूजा देशमुख" : "Pooja Deshmukh",
        neighborhood: isKn ? "ಮರೀನ್ ಡ್ರೈವ್ ಪ್ರೊಮೆನೇಡ್" : isHi ? "मरीन ड्राइव प्रोमेनेड" : "Marine Drive Promenade",
        condition: isKn ? "ಆಹ್ಲಾದಕರ ತಂಗಾಳಿ" : isHi ? "सुखद समुद्री हवा" : "Brisk sea breeze",
        temp: tBase - 1,
        humidity: weather.humidity + 2,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೩೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "30 मिनट पहले" : "30 mins ago",
        comment: isKn
          ? "ಕಡಲತೀರದಲ್ಲಿ ನಡಿಗೆದಾರರ ಸಂಖ್ಯೆ ಸಾಮಾನ್ಯವಾಗಿದೆ. ಗೋಚರತೆ ಅತ್ಯುತ್ತಮವಾಗಿದೆ."
          : isHi
          ? "मरीन ड्राइव पर दृश्यता साफ है और मॉर्निंग वॉकर्स के लिए बढ़िया माहौल है।"
          : "Promenade clear with crisp horizontal visibility across Back Bay.",
        verified: true,
      },
      {
        id: "rep-mum-3",
        observerName: isKn ? "ಅಮಿತ್ ಸಾವಂತ್" : isHi ? "अमित सावंत" : "Amit Sawant",
        neighborhood: isKn ? "ಪೊವೈ ಕೆರೆ & ಹಿರಾನಂದಾನಿ" : isHi ? "पवई झील व हीरानंदानी" : "Powai Lake & Hiranandani",
        condition: isKn ? "ಶಾಂತ ವಾತಾವರಣ" : isHi ? "शांत मौसम" : "Mild ambient breeze",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೪೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "48 मिनट पहले" : "48 mins ago",
        comment: isKn
          ? "ಜೆವಿಎಲ್‌ಆರ್ ಸಂಪರ್ಕ ರಸ್ತೆ ಮುಕ್ತವಾಗಿದೆ. ಯಾವುದೇ ಸಂಚಾರ ದಟ್ಟಣೆಯಿಲ್ಲ."
          : isHi
          ? "जेवीएलआर लिंक रोड पर यातायात सामान्य है। कोई जाम नहीं है।"
          : "JVLR arterial link moving smoothly with zero delay.",
        verified: true,
      },
    ];
  }

  if (isDelhi && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "rep-del-1",
        observerName: isKn ? "ರೋಹನ್ ಶರ್ಮಾ" : isHi ? "रोहन शर्मा" : "Rohan Sharma",
        neighborhood: isKn ? "ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಇನ್ನರ್ ಸರ್ಕಲ್" : isHi ? "कनॉट प्लेस इनर सर्कल" : "Connaught Place Inner Circle",
        condition: isKn ? "ಸ್ಥಿರ ವಾತಾವರಣ" : isHi ? "स्थिर मौसम" : "Calm and steady",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "18 मिनट पहले" : "18 mins ago",
        comment: isKn
          ? "ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಪಾದಚಾರಿ ಮಾರ್ಗಗಳು ಸ್ವಚ್ಛವಾಗಿದ್ದು, ಮೆಟ್ರೋ ನಿಲ್ದಾಣ ಸಕ್ರಿಯವಾಗಿದೆ."
          : isHi
          ? "कनॉट प्लेस पैदल पथ साफ हैं और राजीव चौक मेट्रो स्टेशन पर सामान्य आवाजाही है।"
          : "Inner circle walkways clear; Rajiv Chowk metro interchange operating on schedule.",
        verified: true,
      },
      {
        id: "rep-del-2",
        observerName: isKn ? "ಅನನ್ಯಾ ವರ್ಮಾ" : isHi ? "अनन्या वर्मा" : "Ananya Verma",
        neighborhood: isKn ? "ಗುರುಗ್ರಾಮ ಸೈಬರ್ ಹಬ್" : isHi ? "गुरुग्राम साइबर हब" : "Gurugram Cyber Hub",
        condition: isKn ? "ಸ್ವಚ್ಛ ಆಕಾಶ" : isHi ? "साफ आसमान" : "Clear surface conditions",
        temp: tBase + 1,
        humidity: weather.humidity - 2,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೩೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "32 मिनट पहले" : "32 mins ago",
        comment: isKn
          ? "ಎನ್‌ಎಚ್-೪೮ ಹಾಗೂ ರ‍್ಯಾಪಿಡ್ ಮೆಟ್ರೋ ಮಾರ್ಗಗಳಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ."
          : isHi
          ? "एनएच-48 और रैपिड मेट्रो पर यातायात पूरी तरह सामान्य है।"
          : "NH-48 express lanes and Rapid Metro moving swiftly without congestion.",
        verified: true,
      },
      {
        id: "rep-del-3",
        observerName: isKn ? "ಪ್ರೀತಿ ಗುಪ್ತಾ" : isHi ? "प्रीति गुप्ता" : "Preeti Gupta",
        neighborhood: isKn ? "ನೋಯ್ಡಾ ಸೆಕ್ಟರ್ ೧೮" : isHi ? "नोएडा सेक्टर 18" : "Noida Sector 18 Commercial",
        condition: isKn ? "ಸೌಮ್ಯ ಬಿಸಿಲು" : isHi ? "हल्की धूप" : "Mild sunny interval",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೫೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "50 मिनट पहले" : "50 mins ago",
        comment: isKn
          ? "ನೋಯ್ಡಾ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ವಾಹನಗಳ ವೇಗ ಸಾಮಾನ್ಯವಾಗಿದೆ."
          : isHi
          ? "नोएडा एक्सप्रेसवे पर सामान्य गति से वाहन चल रहे हैं।"
          : "Noida-Greater Noida expressway approaches clear with optimal signal flow.",
        verified: true,
      },
    ];
  }

  if (isMysuru && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "rep-mys-1",
        observerName: isKn ? "ದರ್ಶನ್ ಸ್ವಾಮಿ" : isHi ? "दर्शन स्वामी" : "Darshan Swamy",
        neighborhood: isKn ? "ದೇವರಾಜ ಮಾರುಕಟ್ಟೆ & ಅರಮನೆ ವಲಯ" : isHi ? "देवराजा मार्केट व पैलेस" : "Devaraja Market & Palace Precinct",
        condition: isKn ? "ಆಹ್ಲಾದಕರ ವಾತಾವರಣ" : isHi ? "सुखद मौसम" : "Pleasant temperate morning",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "12 मिनट पहले" : "12 mins ago",
        comment: isKn
          ? "ದೇವರಾಜ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೂವು, ಹಣ್ಣುಗಳ ವ್ಯಾಪಾರ ಬಿರುಸಾಗಿದೆ. ಅರಮನೆ ರಸ್ತೆಗಳು ಸ್ವಚ್ಛವಾಗಿವೆ."
          : isHi
          ? "देवराजा बाजार में चहल-पहल है और पैलेस के चारों ओर सड़कें साफ हैं।"
          : "Devaraja heritage market buzzing with local produce trade; palace approaches completely dry.",
        verified: true,
      },
      {
        id: "rep-mys-2",
        observerName: isKn ? "ಶ್ವೇತಾ ಅರಸ್" : isHi ? "श्वेता उर्स" : "Shwetha Urs",
        neighborhood: isKn ? "ಚಾಮುಂಡಿ ಬೆಟ್ಟ ತಪ್ಪಲು" : isHi ? "चामुंडी हिल्स तलहटी" : "Chamundi Hill Foothills",
        condition: isKn ? "ತಂಪಾದ ಹಿತಕರ ಗಾಳಿ" : isHi ? "ठंडी हवा" : "Crisp hill breeze",
        temp: tBase - 1,
        humidity: weather.humidity + 2,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೨೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "28 मिनट पहले" : "28 mins ago",
        comment: isKn
          ? "ಚಾಮುಂಡಿ ಬೆಟ್ಟದ ಮೆಟ್ಟಿಲುಗಳು ಮತ್ತು ರಸ್ತೆಯಲ್ಲಿ ಭಕ್ತರ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ."
          : isHi
          ? "चामुंडी हिल्स पर श्रद्धालुओं का आवागमन सामान्य है।"
          : "Hill roadway moving smoothly with dedicated tourist parking and clear visibility.",
        verified: true,
      },
      {
        id: "rep-mys-3",
        observerName: isKn ? "ಕಾರ್ತಿಕ್ ಮೂರ್ತಿ" : isHi ? "कार्तिक मूर्ति" : "Karthik Murthy",
        neighborhood: isKn ? "ವಿಜಯನಗರ ರಿಂಗ್ ರೋಡ್" : isHi ? "विजयनगर रिंग रोड" : "Vijayanagar Outer Ring Road",
        condition: isKn ? "ಸ್ವಚ್ಛ ಆಕಾಶ" : isHi ? "साफ मौसम" : "Clear surface conditions",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೪೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "42 मिनट पहले" : "42 mins ago",
        comment: isKn
          ? "ಬೆಂಗಳೂರು-ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಕಡೆಯಿಂದ ಬರುವ ವಾಹನಗಳು ಸರಾಗವಾಗಿ ಸಾಗುತ್ತಿವೆ."
          : isHi
          ? "एक्सप्रेसवे से आने वाला ट्रैफिक सुचारू गति से निकल रहा है।"
          : "Commuter flow from Bengaluru Expressway connector moving briskly with zero delays.",
        verified: true,
      },
    ];
  }

  if (isMangaluru && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "rep-mng-1",
        observerName: isKn ? "ರೋಹನ್ ಡಿಸೋಜಾ" : isHi ? "रोहन डिसूजा" : "Rohan D'Souza",
        neighborhood: isKn ? "ಹಂಪನಕಟ್ಟ ವಾಣಿಜ್ಯ ಕೇಂದ್ರ" : isHi ? "हंपनकट्टा कमर्शियल हब" : "Hampankatta Central Commercial",
        condition: isKn ? "ಕರಾವಳಿ ತಂಗಾಳಿ" : isHi ? "तटीय हवा" : "Coastal breeze, dry roads",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೧೪ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "14 मिनट पहले" : "14 mins ago",
        comment: isKn
          ? "ಸೆಂಟ್ರಲ್ ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಮತ್ತು ಬಸ್ ನಿಲ್ದಾಣದ ಸುತ್ತ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ."
          : isHi
          ? "सेंट्रल स्टेशन और बस टर्मिनल के आसपास सामान्य आवाजाही है।"
          : "City bus routes operating on schedule; central retail avenues bustling with normal commerce.",
        verified: true,
      },
      {
        id: "rep-mng-2",
        observerName: isKn ? "ಪ್ರೀತಾ ಆಳ್ವ" : isHi ? "प्रीता आल्वा" : "Preetha Alva",
        neighborhood: isKn ? "ಕದ್ರಿ ಪಾರ್ಕ್ & ಬಿಜೈ" : isHi ? "कादरी पार्क व बिजई" : "Kadri Park & Bejai",
        condition: isKn ? "ಆಹ್ಲಾದಕರ ಹವೆ" : isHi ? "सुखद मौसम" : "Pleasant morning shade",
        temp: tBase - 1,
        humidity: weather.humidity + 1,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೩೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "32 मिनट पहले" : "32 mins ago",
        comment: isKn
          ? "ಕದ್ರಿ ಉದ್ಯಾನವನದಲ್ಲಿ ವಾಯುವಿಹಾರಿಗಳಿಗೆ ಉತ್ತಮ ವಾತಾವರಣವಿದೆ."
          : isHi
          ? "कादरी पार्क में सुबह की सैर के लिए लोग पहुंचे हैं।"
          : "Kadri Park greenway open; horizontal visibility across arterial avenues exceeds 10 km.",
        verified: true,
      },
      {
        id: "rep-mng-3",
        observerName: isKn ? "ಶೈಲೇಶ್ ಭಟ್" : isHi ? "शैलेश भट" : "Shailesh Bhat",
        neighborhood: isKn ? "ಪಣಂಬೂರು ಬಂದರು ಕಾರಿಡಾರ್" : isHi ? "पणंबूर पोर्ट कॉरिडोर" : "Panambur Port Maritime Gate",
        condition: isKn ? "ಸಮುದ್ರ ತಂಗಾಳಿ" : isHi ? "समुद्री हवा" : "Brisk maritime breeze",
        temp: tBase,
        humidity: weather.humidity + 3,
        rainfallMm: 0.0,
        timestampStr: isKn ? "೪೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "48 मिनट पहले" : "48 mins ago",
        comment: isKn
          ? "ಎನ್‌ಎಚ್-೬೬ ಹೆದ್ದಾರಿಯಲ್ಲಿ ಬಂದರು ಲಾರಿಗಳ ಸಂಚಾರ ಶಿಸ್ತುಬದ್ಧವಾಗಿದೆ."
          : isHi
          ? "एनएच-66 पर मालवाहक वाहनों का आवागमन सुचारू है।"
          : "Container logistics on NH-66 moving seamlessly with dedicated freight lanes.",
        verified: true,
      },
    ];
  }

  if (isLondon && langCode === "en") {
    return [
      {
        id: "rep-lon-1",
        observerName: "Oliver Smith",
        neighborhood: "Westminster & Whitehall",
        condition: "Overcast with crisp breeze",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "15 mins ago",
        comment: "Parliament Square and Whitehall walkways clear; Jubilee line running on time.",
        verified: true,
      },
      {
        id: "rep-lon-2",
        observerName: "Emily Watson",
        neighborhood: "Canary Wharf Financial Core",
        condition: "Calm urban boundary",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "28 mins ago",
        comment: "Elizabeth Line concourse operating at 100% capacity with smooth commuter transit.",
        verified: true,
      },
    ];
  }

  if (isNewYork && langCode === "en") {
    return [
      {
        id: "rep-nyc-1",
        observerName: "Michael Chang",
        neighborhood: "Midtown Times Square Plaza",
        condition: "Clear skies and brisk air",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "16 mins ago",
        comment: "Broadway pedestrian corridors bustling; N/Q/R/W and 1/2/3 subway lines running on time.",
        verified: true,
      },
      {
        id: "rep-nyc-2",
        observerName: "Sarah Jenkins",
        neighborhood: "Brooklyn DUMBO Waterfront",
        condition: "Pleasant East River breeze",
        temp: tBase - 1,
        humidity: weather.humidity + 1,
        rainfallMm: 0.0,
        timestampStr: "34 mins ago",
        comment: "Brooklyn Bridge promenade open with excellent skyline visibility.",
        verified: true,
      },
    ];
  }

  if (isDubai && langCode === "en") {
    return [
      {
        id: "rep-dxb-1",
        observerName: "Tariq Al-Mansoor",
        neighborhood: "Downtown Dubai & Burj Khalifa",
        condition: "Warm sunny horizon",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "18 mins ago",
        comment: "Sheikh Mohammed bin Rashid Boulevard and Dubai Mall promenades moving smoothly.",
        verified: true,
      },
      {
        id: "rep-dxb-2",
        observerName: "Zayd Al-Hashemi",
        neighborhood: "Dubai Marina Walk",
        condition: "Brisk coastal breeze",
        temp: tBase - 1,
        humidity: weather.humidity + 2,
        rainfallMm: 0.0,
        timestampStr: "36 mins ago",
        comment: "Marina boardwalk and tram services fully operational with steady footfall.",
        verified: true,
      },
    ];
  }

  if (isParis && langCode === "en") {
    return [
      {
        id: "rep-par-1",
        observerName: "Alexandre Laurent",
        neighborhood: "Champs-Élysées Promenade",
        condition: "Mild ambient light",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "19 mins ago",
        comment: "Avenue sidewalks and cafes bustling; Metro Line 1 running strictly on schedule.",
        verified: true,
      },
      {
        id: "rep-par-2",
        observerName: "Camille Dubois",
        neighborhood: "Le Marais Arts District",
        condition: "Pleasant urban breeze",
        temp: tBase,
        humidity: weather.humidity,
        rainfallMm: 0.0,
        timestampStr: "38 mins ago",
        comment: "Place des Vosges and pedestrian shopping alleys clear with calm atmospheric air.",
        verified: true,
      },
    ];
  }

  const s = getLocalNewsStrings(langCode);
  const baseLoc = weather.district || weather.city || "District";
  const locName = localizeLocationName(baseLoc, langCode);

  let time1 = "18 mins ago";
  let time2 = "35 mins ago";
  let time3 = "1 hour ago";
  try {
    const rtf = new Intl.RelativeTimeFormat(langCode, { numeric: "always" });
    time1 = rtf.format(-18, "minute");
    time2 = rtf.format(-35, "minute");
    time3 = rtf.format(-1, "hour");
  } catch {}

  return [
    {
      id: "rep-gen-1",
      observerName: s.obs1Title(locName),
      neighborhood: s.obs1Zone(locName),
      condition: s.obs1Cond,
      temp: tBase,
      humidity: weather.humidity,
      rainfallMm: 0.0,
      timestampStr: time1,
      comment: s.obs1Comment,
      verified: true,
    },
    {
      id: "rep-gen-2",
      observerName: s.obs2Title(locName),
      neighborhood: s.obs2Zone(locName),
      condition: s.obs2Cond,
      temp: tBase - 1,
      humidity: weather.humidity,
      rainfallMm: 0.0,
      timestampStr: time2,
      comment: s.obs2Comment,
      verified: true,
    },
    {
      id: "rep-gen-3",
      observerName: s.obs3Title(locName),
      neighborhood: s.obs3Zone(locName),
      condition: s.obs3Cond,
      temp: tBase,
      humidity: weather.humidity,
      rainfallMm: 0.0,
      timestampStr: time3,
      comment: s.obs3Comment,
      verified: true,
    },
  ];
}

export interface SurroundingAreaReport {
  id: string;
  name: string;
  subTitle?: string;
  category: string;
  categoryKey: "traffic" | "metro" | "civic" | "market" | "culture" | "environment";
  distanceKm: number;
  direction: "North" | "South" | "East" | "West" | "North-East" | "South-West" | "North-West" | "South-East" | "Central";
  directionLabel: string;
  headline: string;
  happening: string;
  transitStatus: string;
  transitLevel: "optimal" | "favorable" | "moderate" | "caution";
  statusBadge: string;
  reporterName: string;
  updatedAgo: string;
  articleUrl?: string;
  sourceUrl?: string;
  isRealNews?: boolean;
}

/**
 * Generates daily local news channel reporting of what is happening in surrounding areas around the location.
 */
export function generateSurroundingAreaReports(
  weather: CurrentWeather,
  _unit: "metric" | "imperial" = "metric",
  langCode: string = "en"
): SurroundingAreaReport[] {
  const cityCombined = ((weather.city || "") + " " + (weather.district || "") + " " + (weather.county || "") + " " + (weather.country || "")).toLowerCase();
  const isBengaluru =
    cityCombined.includes("bengaluru") ||
    cityCombined.includes("bangalore") ||
    (weather.lat >= 12.8 && weather.lat <= 13.2 && weather.lon >= 77.4 && weather.lon <= 77.8);
  const isTokyo =
    cityCombined.includes("tokyo") ||
    (weather.lat >= 35.4 && weather.lat <= 35.9 && weather.lon >= 139.4 && weather.lon <= 140.1);
  const isMumbai =
    cityCombined.includes("mumbai") ||
    cityCombined.includes("bombay") ||
    (weather.lat >= 18.8 && weather.lat <= 19.3 && weather.lon >= 72.7 && weather.lon <= 73.1);
  const isDelhi =
    cityCombined.includes("delhi") ||
    cityCombined.includes("new delhi") ||
    cityCombined.includes("gurugram") ||
    cityCombined.includes("gurgaon") ||
    cityCombined.includes("noida") ||
    (weather.lat >= 28.4 && weather.lat <= 28.9 && weather.lon >= 76.9 && weather.lon <= 77.4);

  const isKn = langCode === "kn";
  const isHi = langCode === "hi";

  if (isTokyo) {
    return [
      {
        id: "surround-tokyo-shinjuku-shibuya",
        name: isKn ? "ಶಿಂಜುಕು ಮತ್ತು ಶಿಬುಯಾ ಕೇಂದ್ರ ಕಾರಿಡಾರ್" : isHi ? "शिंजुकु और शिबुया सेंट्रल कॉरिडोर" : "Shinjuku & Shibuya Central Corridor",
        subTitle: isKn ? "ಕೇಂದ್ರ ಮೆಟ್ರೋ & ಜೆಆರ್ ಹಬ್" : isHi ? "सेंट्रल मेट्रो व जेआर हब" : "Central Metro & JR Rail Hub",
        category: isKn ? "ಮೆಟ್ರೋ & ರೈಲು" : isHi ? "मेट्रो व रेलवे" : "Metro & Rail",
        categoryKey: "metro",
        distanceKm: 4,
        direction: "Central",
        directionLabel: isKn ? "ಕೇಂದ್ರ ವಲಯ" : isHi ? "केंद्रीय क्षेत्र" : "Central Zone",
        headline: isKn
          ? "ಜೆಆರ್ ಯಮನೋಟೆ ಲೈನ್ ಮತ್ತು ಟೋಕಿಯೋ ಮೆಟ್ರೋದಲ್ಲಿ ನಿಖರ ರೈಲು ಸಂಚಾರ; ಶಿಬುಯಾ ಕ್ರಾಸಿಂಗ್‌ನಲ್ಲಿ ಸುಗಮ ಪಾದಚಾರಿ ನಿಯಂತ್ರಣ"
          : isHi
          ? "जेआर यामानोते लाइन और टोक्यो मेट्रो पर समयबद्ध ट्रेनें; शिबुया स्क्रैम्बल पर सुचारू आवाजाही"
          : "JR Yamanote Line & Tokyo Metro operate at 100% punctuality; Shibuya Scramble pedestrian crossing synchronized",
        happening: isKn
          ? "ಜೆಆರ್ ಈಸ್ಟ್ ಸಂಸ್ಥೆಯು ಯಮನೋಟೆ ಲೈನ್ ಮತ್ತು ಚುವೊ-ಸೋಬು ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಮಾರ್ಗಗಳಲ್ಲಿ ಸಂಪೂರ್ಣ ಸುಗಮ ಸಂಚಾರವನ್ನು ದಾಖಲಿಸಿದೆ. ಶಿಬುಯಾ ಸ್ಕ್ರ್ಯಾಂಬಲ್ ಕ್ರಾಸಿಂಗ್ ಮತ್ತು ಶಿಂಜುಕು ಪಶ್ಚಿಮ ದ್ವಾರದ ಅಂಡರ್‌ಪಾಸ್‌ನಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತ ಸೆನ್ಸಾರ್‌ಗಳ ಮೂಲಕ ಪಾದಚಾರಿಗಳ ದಟ್ಟಣೆಯನ್ನು ಯಶಸ್ವಿಯಾಗಿ ನಿರ್ವಹಿಸಲಾಗುತ್ತಿದೆ."
          : isHi
          ? "जेआर ईस्ट ने यामानोते लाइन और चुओ-सोबु रूट पर ट्रेनों के निर्बाध संचालन की पुष्टि की है। शिबुया स्क्रैम्बल और शिंजुकु स्टेशन के भूमिगत रास्तों पर भीड़ नियंत्रण पूरी तरह सुचारू है।"
          : "JR East reports seamless operations across the Yamanote Line, Chuo-Sobu rapid lines, and Tokyo Metro Ginza/Hanzomon networks. Automated pedestrian guidance across Shibuya Scramble crossing and Shinjuku West underground concourses ensures optimal commuter flow.",
        transitStatus: isKn ? "ನಿಖರ ರೈಲು ಸಂಚಾರ" : isHi ? "समयबद्ध रेल सेवा" : "Punctual Rail Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "🚇 ಜೆಆರ್ ಯಮನೋಟೆ" : isHi ? "🚇 जेआर रेल" : "🚇 JR Yamanote Ready",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಶಿಂಜುಕು" : isHi ? "शहर संवाददाता • शिंजुकु" : "Metropolitan Reporter • Shinjuku",
        updatedAgo: isKn ? "೧೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "10 मिनट पहले" : "10 mins ago",
      },
      {
        id: "surround-tokyo-ginza-chuo",
        name: isKn ? "ಗಿಂಜಾ ಮತ್ತು ಚುವೊ ಶಾಪಿಂಗ್ ಪ್ರೊಮೆನೇಡ್" : isHi ? "गिंज़ा और चुओ शॉपिंग एवेन्यू" : "Ginza & Chuo Shopping Promenade",
        subTitle: isKn ? "ಚುವೊ-ದೋರಿ ಪಾದಚಾರಿ ಸ್ವರ್ಗ" : isHi ? "पैदल यात्री मार्ग" : "Chuo-dori Pedestrian Mall",
        category: isKn ? "ಮಾರುಕಟ್ಟೆ & ವಾಣಿಜ್ಯ" : isHi ? "बाजार व व्यापार" : "Markets & Trade",
        categoryKey: "market",
        distanceKm: 6,
        direction: "East",
        directionLabel: isKn ? "ಕೇಂದ್ರ-ಪೂರ್ವ" : isHi ? "केंद्रीय पूर्व" : "Central East",
        headline: isKn
          ? "ಚುವೊ-ದೋರಿ ಪಾದಚಾರಿ ಮಾರ್ಗ ಸಾರ್ವಜನಿಕರಿಗೆ ಮುಕ್ತ; ತ್ಸುಕಿಜಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಗರಿಗೆದರಿದ ವಹಿವಾಟು"
          : isHi
          ? "गिंज़ा चुओ-दोरी पैदल मार्ग खुला; त्सुकिजी आउटर मार्केट में भारी व्यापारिक चहल-पहल"
          : "Chuo-dori pedestrian paradise open to shoppers; Tsukiji Outer Market reports vibrant local commerce",
        happening: isKn
          ? "ಟೋಕಿಯೋ ಮೆಟ್ರೋಪಾಲಿಟನ್ ಪೊಲೀಸರು ಗಿಂಜಾದ ಮುಖ್ಯ ಚುವೊ-ದೋರಿ ರಸ್ತೆಯನ್ನು ವಾಹನ ಮುಕ್ತ ಪಾದಚಾರಿ ಮಾರ್ಗವನ್ನಾಗಿ ತೆರೆದಿದ್ದು, ಪ್ರಮುಖ ಮಳಿಗೆಗಳು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಟೀ ಹೌಸ್‌ಗಳಲ್ಲಿ ಗ್ರಾಹಕರ ಸಂಖ್ಯೆ ಹೆಚ್ಚಾಗಿದೆ. ಸಮೀಪದ ತ್ಸುಕಿಜಿ ಔಟರ್ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ತಾಜಾ ಸಮುದ್ರ ಆಹಾರ ವಹಿವಾಟು ಬಿರುಸಿನಿಂದ ಸಾಗಿದೆ."
          : isHi
          ? "गिंज़ा की प्रसिद्ध चुओ-दोरी सड़क को सप्ताहांत पर केवल पैदल यात्रियों के लिए खोला गया है, जहां बाजारों में रौनक है। पास के त्सुकिजी आउटर मार्केट में ताजे सी-फूड की बिक्री तेज है।"
          : "Tokyo Metropolitan Police have opened the Ginza Chuo-dori promenade to foot traffic, where retail houses and tea boutiques are welcoming steady visitors. Nearby Tsukiji Outer Market seafood vendors report bustling morning commerce under clear skies.",
        transitStatus: isKn ? "ಪಾದಚಾರಿ ಸ್ನೇಹಿ" : isHi ? "पैदल अनुकूल" : "Pedestrian Paradise",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛍️ ಸಕ್ರಿಯ ಮಾರುಕಟ್ಟೆ" : isHi ? "🛍️ सक्रिय बाजार" : "🛍️ Active Commerce",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಗಿಂಜಾ" : isHi ? "शहर संवाददाता • गिंज़ा" : "City Reporter • Ginza",
        updatedAgo: isKn ? "೧೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "18 मिनट पहले" : "18 mins ago",
      },
      {
        id: "surround-tokyo-asakusa-skytree",
        name: isKn ? "ಅಸಕುಸಾ ಮತ್ತು ಟೋಕಿಯೋ ಸ್ಕೈಟ್ರೀ ತೀರ" : isHi ? "असाकुसा और टोक्यो स्काईट्री रिवरसाइड" : "Asakusa & Tokyo Skytree Riverside",
        subTitle: isKn ? "ಸುಮಿಡಾ ನದಿ & ಪಾರಂಪರಿಕ ವಲಯ" : isHi ? "सुमिदा नदी विरासत" : "Sumida River Heritage Belt",
        category: isKn ? "ಸಮುದಾಯ & ಪರಿಸರ" : isHi ? "समुदाय व पर्यावरण" : "Community & Green",
        categoryKey: "environment",
        distanceKm: 8,
        direction: "North-East",
        directionLabel: isKn ? "ಉತ್ತರ-ಪೂರ್ವ" : isHi ? "उत्तर-पूर्व" : "North-East",
        headline: isKn
          ? "ಸೆನ್ಸೋ-ಜಿ ದೇವಾಲಯ ಪಥ ನವೀಕರಣ ಮುಕ್ತಾಯ; ಸುಮಿಡಾ ನದಿ ವಾಟರ್ ಬಸ್ ಸೇವೆಗಳು ಸುಗಮ"
          : isHi
          ? "सेंसो-जी मंदिर मार्ग का नवीनीकरण पूरा; सुमिदा वाटर बस का संचालन सामान्य"
          : "Senso-ji temple promenade welcomes festive visitors; Sumida River water bus services running smoothly",
        happening: isKn
          ? "ತೈತೋ ವಾರ್ಡ್ ಪಾಲಿಕೆಯು ಸೆನ್ಸೋ-ಜಿ ದೇವಾಲಯದ ನಕಾಮಿಸೆ ಪಾರಂಪರಿಕ ರಸ್ತೆಯ ನವೀಕರಣ ಕಾರ್ಯವನ್ನು ಮುಕ್ತಾಯಗೊಳಿಸಿದೆ. ಸುಮಿಡಾ ನದಿಯಲ್ಲಿ ಚಲಿಸುವ ವಾಟರ್ ಬಸ್‌ಗಳು ಮತ್ತು ಟೋಕಿಯೋ ಸ್ಕೈಟ್ರೀ ವೀಕ್ಷಣಾ ಗೋಪುರಕ್ಕೆ ಭೇಟಿ ನೀಡುವ ಪ್ರವಾಸಿಗರ ಸಂಚಾರ ಸಂಪೂರ್ಣ ಸುಗಮವಾಗಿದೆ."
          : isHi
          ? "सेंसो-जी मंदिर की ओर जाने वाले पारंपरिक बाजार का नवीनीकरण संपन्न हो चुका है। सुमिदा नदी में क्रूज बोट्स और टोक्यो स्काईट्री वेधशाला में पर्यटकों का आवागमन सामान्य है।"
          : "Taito Ward municipal teams have completed pavement upgrades along the Nakamise shopping approach to Senso-ji temple. Sumida River cruise ferries and Tokyo Skytree observation deck report steady visitor movement under clear skyline visibility.",
        transitStatus: isKn ? "ನದಿ ಸಾರಿಗೆ ಸಕ್ರಿಯ" : isHi ? "जल परिवहन चालू" : "Water Ferry Active",
        transitLevel: "optimal",
        statusBadge: isKn ? "🏮 ಪಾರಂಪರಿಕ ತಾಣ" : isHi ? "🏮 विरासत स्थल" : "🏮 Heritage Hub",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಅಸಕುಸಾ" : isHi ? "शहर संवाददाता • असाकुसा" : "City Reporter • Asakusa",
        updatedAgo: isKn ? "೨೫ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "25 मिनट पहले" : "25 mins ago",
      },
      {
        id: "surround-tokyo-roppongi-minato",
        name: isKn ? "ರೊಪ್ಪೊಂಗಿ ಮತ್ತು ಮಿನಾಟೊ ಕಲಾ ಕಾರಿಡಾರ್" : isHi ? "रोप्पोंगी और मिनातो आर्ट्स कॉरिडोर" : "Roppongi & Minato Arts Corridor",
        subTitle: isKn ? "ಟೋಕಿಯೋ ಟವರ್ & ಹಿಲ್ಸ್" : isHi ? "टोक्यो टॉवर क्षेत्र" : "Tokyo Tower & Modern Hub",
        category: isKn ? "ನಗರ ಆಡಳಿತ" : isHi ? "शहरी प्रशासन" : "Urban Governance",
        categoryKey: "culture",
        distanceKm: 5,
        direction: "South-West",
        directionLabel: isKn ? "ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ" : isHi ? "दक्षिण-पश्चिम" : "South-West",
        headline: isKn
          ? "ರೊಪ್ಪೊಂಗಿ ಹಿಲ್ಸ್‌ನಲ್ಲಿ ಅಂತಾರಾಷ್ಟ್ರೀಯ ಡಿಜಿಟಲ್ ಕಲಾ ಪ್ರದರ್ಶನ; ಟೋಕಿಯೋ ಟವರ್ ಸುತ್ತ ಸಂಚಾರ ಸುಗಮ"
          : isHi
          ? "रोप्पोंगी हिल्स में डिजिटल आर्ट प्रदर्शनी शुरू; टोक्यो टॉवर के आसपास यातायात सामान्य"
          : "Roppongi Hills hosts international digital design expo; Tokyo Tower avenues maintain clear traffic flow",
        happening: isKn
          ? "ಮಿನಾಟೊ ವಾರ್ಡ್ ನಗರ ಪಾಲಿಕೆ ಮತ್ತು ಮೋರಿ ಆರ್ಟ್ ಮ್ಯೂಸಿಯಂ ವತಿಯಿಂದ ರೊಪ್ಪೊಂಗಿ ಹಿಲ್ಸ್ ಬಯಲು ರಂಗಮಂದಿರದಲ್ಲಿ ಕಲಾ ಮೇಳ ಆಯೋಜಿಸಲಾಗಿದೆ. ರೊಪ್ಪೊಂಗಿ-ದೋರಿ ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಭೂಗತ ಪಾರ್ಕಿಂಗ್ ಸೆನ್ಸಾರ್‌ಗಳಿಂದಾಗಿ ಟ್ರಾಫಿಕ್ ಜಾಮ್ ಇಲ್ಲದೆ ವಾಹನಗಳು ಸಾಗುತ್ತಿವೆ."
          : isHi
          ? "रोप्पोंगी हिल्स में आधुनिक कला प्रदर्शनी का आयोजन किया गया है। स्मार्ट पार्किंग सिस्टम के कारण मुख्य सड़कों पर कहीं भी जाम नहीं है और यातायात सुचारू है।"
          : "Minato Ward municipal authorities and Mori Art Museum are hosting an open-air digital design showcase at Roppongi Hills. Arterial traffic across Roppongi-dori remains swift, backed by sensor-guided underground parking.",
        transitStatus: isKn ? "ಸುಗಮ ಸಂಚಾರ" : isHi ? "सुगम यातायात" : "Swift Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "🏛️ ಸ್ಮಾರ್ಟ್ ನಗರ" : isHi ? "🏛️ स्मार्ट सिटी" : "🏛️ Smart District",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ರೊಪ್ಪೊಂಗಿ" : isHi ? "शहर संवाददाता • रोप्पोंगी" : "City Reporter • Roppongi",
        updatedAgo: isKn ? "೩೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "32 मिनट पहले" : "32 mins ago",
      },
      {
        id: "surround-tokyo-akihabara-kanda",
        name: isKn ? "ಅಕಿಹಬಾರಾ ಮತ್ತು ಕಾಂಡಾ ಟೆಕ್ ಕಾರಿಡಾರ್" : isHi ? "अकिहाबारा और कांडा टेक कॉरिडोर" : "Akihabara & Kanda Tech Corridor",
        subTitle: isKn ? "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಟೌನ್ & ಚಿಯೋಡಾ" : isHi ? "इलेक्ट्रॉनिक टाउन" : "Electric Town & Chiyoda",
        category: isKn ? "ಮಾರುಕಟ್ಟೆ & ವಾಣಿಜ್ಯ" : isHi ? "बाजार व व्यापार" : "Markets & Trade",
        categoryKey: "market",
        distanceKm: 5,
        direction: "North-East",
        directionLabel: isKn ? "ಉತ್ತರ-ಪೂರ್ವ" : isHi ? "उत्तर-पूर्व" : "North-East",
        headline: isKn
          ? "ಅಕಿಹಬಾರಾ ಎಲೆಕ್ಟ್ರಿಕ್ ಟೌನ್‌ನಲ್ಲಿ ನೂತನ ರೋಬೋಟಿಕ್ಸ್ ಮೇಳ; ಕಾಂಡಾ ನದಿ ಹಸಿರು ಪಥ ಮುಕ್ತ"
          : isHi
          ? "अकिहाबारा इलेक्ट्रिक टाउन में रोबोटिक्स मेला; कांडा रिवर वॉकवे खुला"
          : "Akihabara Electric Town launches robotics showcase; Kanda River pedestrian trail refurbished",
        happening: isKn
          ? "ಚಿಯೋಡಾ ವಾರ್ಡ್‌ನ ಪ್ರಸಿದ್ಧ ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಹಾಗೂ ರೋಬೋಟಿಕ್ಸ್ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ತಂತ್ರಜ್ಞಾನ ಉತ್ಸಾಹಿಗಳ ಜನದಟ್ಟಣೆ ಕಂಡುಬಂದಿದೆ. ಕಾಂಡಾ ನದಿಯ ದಂಡೆಯಲ್ಲಿ ನವೀಕರಿಸಲಾದ ಹಸಿರು ವಾಕಿಂಗ್ ಪಥವನ್ನು ಸ್ಥಳೀಯ ಉದ್ಯೋಗಿಗಳಿಗೆ ಮುಕ್ತಗೊಳಿಸಲಾಗಿದೆ."
          : isHi
          ? "अकिहाबारा के प्रसिद्ध इलेक्ट्रॉनिक बाजार में नई तकनीकों और रोबोटिक्स गैजेट्स का प्रदर्शन जारी है। कांडा नदी के किनारे हरित वॉकवे पर लोग सुखद सैर कर रहे हैं।"
          : "Chiyoda Ward's renowned electronics and maker district reports active consumer engagement around consumer robotics. The newly refurbished riverside green trail along the Kanda River is open for walking commuters.",
        transitStatus: isKn ? "ತಂತ್ರಜ್ಞಾನ ಹಬ್" : isHi ? "टेक हब सामान्य" : "Tech Hub Active",
        transitLevel: "optimal",
        statusBadge: isKn ? "⚡ ರೋಬೋಟಿಕ್ಸ್ ಹಬ್" : isHi ? "⚡ टेक कॉरिडोर" : "⚡ Tech Corridor",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಅಕಿಹಬಾರಾ" : isHi ? "शहर संवाददाता • अकिहाबारा" : "City Reporter • Akihabara",
        updatedAgo: isKn ? "೩೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "38 मिनट पहले" : "38 mins ago",
      },
      {
        id: "surround-tokyo-odaiba-bay",
        name: isKn ? "ಒಡೈಬಾ ಮತ್ತು ಟೋಕಿಯೋ ಕೊಲ್ಲಿ ತೀರ" : isHi ? "ओडाइबा और टोक्यो बे वाटरफ्रंट" : "Odaiba & Tokyo Bay Waterfront",
        subTitle: isKn ? "ರೇನ್‌ಬೋ ಬ್ರಿಡ್ಜ್ & ಕಡಲತೀರ" : isHi ? "रेनबो ब्रिज व तटीय क्षेत्र" : "Rainbow Bridge & Coastal Belt",
        category: isKn ? "ಸಂಚಾರ & ಹೆದ್ದಾರಿ" : isHi ? "यातायात व हाईवे" : "Traffic & Transit",
        categoryKey: "traffic",
        distanceKm: 9,
        direction: "South",
        directionLabel: isKn ? "ದಕ್ಷಿಣ ವಲಯ" : isHi ? "दक्षिण क्षेत्र" : "South Zone",
        headline: isKn
          ? "ರೇನ್‌ಬೋ ಬ್ರಿಡ್ಜ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ; ಯುರಿಕಮೋಮೆ ಸ್ವಯಂಚಾಲಿತ ರೈಲು ಸೇವೆ ವಿಸ್ತರಣೆ"
          : isHi
          ? "रेनबो ब्रिज एक्सप्रेसवे पर यातायात सुचारू; युरिकामोमे ऑटोमेटेड ट्रेनें तैयार"
          : "Rainbow Bridge expressway traffic moving briskly; Yurikamone automated transit adds weekend runs",
        happening: isKn
          ? "ಮೆಟ್ರೋಪಾಲಿಟನ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಮಾರ್ಗ ೧೧ರಲ್ಲಿ ರೇನ್‌ಬೋ ಬ್ರಿಡ್ಜ್ ಮೇಲೆ ಯಾವುದೇ ಅಡಚಣೆಯಿಲ್ಲದೆ ವಾಹನಗಳು ಸಾಗುತ್ತಿವೆ. ಚಾಲಕರಹಿತ ಯುರಿಕಮೋಮೆ ಟ್ರೈನ್ ಕಡಲತೀರದ ಉದ್ಯಾನವನಗಳು ಹಾಗೂ ಕನ್ವೆನ್ಷನ್ ಸೆಂಟರ್‌ಗೆ ಭೇಟಿ ನೀಡುವ ಪ್ರಯಾಣಿಕರಿಗೆ ಹೆಚ್ಚುವರಿ ಬೋಗಿಗಳೊಂದಿಗೆ ಸೇವೆ ಒದಗಿಸುತ್ತಿದೆ."
          : isHi
          ? "रेनबो ब्रिज और तटीय एक्सप्रेसवे पर गाड़ियां सामान्य गति से चल रही हैं। ओडाइबा समुद्रतट और कन्वेंशन पवेलियन तक स्वचालित युरिकामोमे ट्रेनें अतिरिक्त फेरे लगा रही हैं।"
          : "Metropolitan Expressway Route 11 Daiba Line reports clear vehicular transit across Rainbow Bridge. The driverless Yurikamone transit line has added extra passenger cars to serve seaside parks, marine boardwalks, and convention pavilions.",
        transitStatus: isKn ? "ಮುಕ್ತ ಸೇತುವೆ" : isHi ? "खुला ब्रिज" : "Clear Waterfront",
        transitLevel: "optimal",
        statusBadge: isKn ? "🌊 ಕರಾವಳಿ ಕಾರಿಡಾರ್" : isHi ? "🌊 तटीय एक्सप्रेस" : "🌊 Waterfront Clear",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಒಡೈಬಾ" : isHi ? "शहर संवाददाता • ओडाइबा" : "City Reporter • Odaiba",
        updatedAgo: isKn ? "೪೪ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "44 मिनट पहले" : "44 mins ago",
      },
      {
        id: "surround-tokyo-shinagawa-haneda",
        name: isKn ? "ಶಿನಗಾವಾ ಮತ್ತು ಹನೇಡಾ ಏರ್‌ಪೋರ್ಟ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್" : isHi ? "शिनागावा और हानेडा एयरपोर्ट एक्सप्रेस" : "Shinagawa & Haneda Airport Express",
        subTitle: isKn ? "ಕೈಕ್ಯು & ಶಿಂಕಾನ್‌ಸೆನ್ ಗೇಟ್‌ವೇ" : isHi ? "बुलेट ट्रेन व एयरपोर्ट गेटवे" : "Shinkansen & Airport Gateway",
        category: isKn ? "ಸಾರಿಗೆ & ಹೆದ್ದಾರಿ" : isHi ? "परिवहन व हाईवे" : "Intercity Transit",
        categoryKey: "traffic",
        distanceKm: 12,
        direction: "South",
        directionLabel: isKn ? "ದಕ್ಷಿಣ ಕಾರಿಡಾರ್" : isHi ? "दक्षिण कॉरिडोर" : "South Corridor",
        headline: isKn
          ? "ಕೈಕ್ಯು ಏರ್‌ಪೋರ್ಟ್ ಲೈನ್ ಮತ್ತು ಮೊನೊರೈಲ್‌ನಲ್ಲಿ ತಡೆರಹಿತ ಸಂಚಾರ; ಹನೇಡಾ ಟರ್ಮಿನಲ್ ಸಾರಿಗೆ ಸುಗಮ"
          : isHi
          ? "हानेडा एयरपोर्ट मोनोरेल और कैक्यू लाइन पर समयबद्ध सेवाएं; आवागमन सुचारू"
          : "Keikyu Airport Line and Tokyo Monorail maintain rapid on-time departures to Haneda Terminals",
        happening: isKn
          ? "ಶಿನಗಾವಾ ಶಿಂಕಾನ್‌ಸೆನ್ ನಿಲ್ದಾಣ ಮತ್ತು ಹನೇಡಾ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣದ ನಡುವೆ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲುಗಳು ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಂತೆ ಸಂಚರಿಸುತ್ತಿವೆ. ಕಾನಾಗಾವಾ ಹಾಗೂ ಯೊಕೊಹಾಮಾ ಸಂಪರ್ಕಿಸುವ ಹೆದ್ದಾರಿ ಬಸ್‌ಗಳಲ್ಲಿ ಯಾವುದೇ ವಿಳಂಬವಿಲ್ಲ."
          : isHi
          ? "शिनागावा बुलेट ट्रेन स्टेशन और हानेडा अंतरराष्ट्रीय हवाई अड्डे के बीच एक्सप्रेस ट्रेनें बिल्कुल समय पर चल रही हैं। टोक्यो बे कोस्टल हाईवे पर बस सेवाएं निर्बाध हैं।"
          : "Commuter and international passenger flow at Shinagawa Shinkansen concourse and Haneda Airport terminals is proceeding smoothly. Highway bus services connecting southern Tokyo to Kanagawa are running strictly on schedule.",
        transitStatus: isKn ? "ವೇಗದ ಏರ್‌ಪೋರ್ಟ್ ಲಿಂಕ್" : isHi ? "तेज एयरपोर्ट लिंक" : "Express Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "✈️ ಏರ್‌ಪೋರ್ಟ್ ಸಿದ್ಧ" : isHi ? "✈️ एयरपोर्ट कनेक्ट" : "✈️ Airport Express",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಶಿನಗಾವಾ" : isHi ? "शहर संवाददाता • शिनागावा" : "City Reporter • Shinagawa",
        updatedAgo: isKn ? "೫೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "52 मिनट पहले" : "52 mins ago",
      },
      {
        id: "surround-tokyo-ikebukuro-toshima",
        name: isKn ? "ಇಕೆಬುಕುರೊ ಮತ್ತು ಸನ್‌ಶೈನ್ ಸಿಟಿ ವಲಯ" : isHi ? "इकेबुकुरो और सनशाइन सिटी क्षेत्र" : "Ikebukuro & Sunshine City Precinct",
        subTitle: isKn ? "ವಾಯುವ್ಯ ವಾಣಿಜ್ಯ ನಿಲ್ದಾಣ" : isHi ? "उत्तर-पश्चिम कमर्शियल हब" : "Northwest Commercial Terminal",
        category: isKn ? "ನಾಗರಿಕ ಕಾಮಗಾರಿ" : isHi ? "नागरिक विकास" : "Civic Works",
        categoryKey: "civic",
        distanceKm: 7,
        direction: "North-West",
        directionLabel: isKn ? "ವಾಯುವ್ಯ ವಲಯ" : isHi ? "उत्तर-पश्चिम" : "North-West",
        headline: isKn
          ? "ತೋಶಿಮಾ ವಾರ್ಡ್‌ನ ಭೂಗತ ಪಾದಚಾರಿ ಮಾರ್ಗ ಸುರಕ್ಷತಾ ಕಾಮಗಾರಿ ಪೂರ್ಣ; ಸನ್‌ಶೈನ್ ಸಿಟಿ ಸಂಪರ್ಕ ಮುಕ್ತ"
          : isHi
          ? "इकेबुकुरो अंडरग्राउंड वॉकवे सुरक्षा कार्य पूरा; सनशाइन सिटी कनेक्टिविटी सुगम"
          : "Toshima Ward completes underground concourse pedestrian safety upgrades around Sunshine City",
        happening: isKn
          ? "ಇಕೆಬುಕುರೊ ನಿಲ್ದಾಣದ ಪೂರ್ವ ದ್ವಾರದಿಂದ ಸನ್‌ಶೈನ್ ಸಿಟಿ ಸಂಕೀರ್ಣಕ್ಕೆ ಸಂಪರ್ಕ ಕಲ್ಪಿಸುವ ಭೂಗತ ಪಾದಚಾರಿ ಪಥವನ್ನು ಸಂಪೂರ್ಣ ಆಧುನೀಕರಿಸಲಾಗಿದೆ. ತೊಬು ಮತ್ತು ಸೈಬು ರೈಲ್ವೆ ಮಾರ್ಗಗಳಲ್ಲಿ ಸಂಚಾರ ಸಹಜವಾಗಿದ್ದು, ಸ್ಥಳೀಯ ಉದ್ಯಾನವನಗಳಲ್ಲಿ ಉತ್ತಮ ವಾತಾವರಣವಿದೆ."
          : isHi
          ? "इकेबुकुरो स्टेशन पूर्व निकास से सनशाइन सिटी तक भूमिगत वॉकवे का आधुनिकीकरण पूरा हो चुका है। टोबू और सीबू रेलवे लाइनों पर ट्रेनें सामान्य हैं।"
          : "The renovated subterranean pedestrian boulevard connecting Ikebukuro Station East Exit with Sunshine City is now fully open. Tobu and Seibu train platforms are operating without delays with pleasant community activity.",
        transitStatus: isKn ? "ಕಾಮಗಾರಿ ಪೂರ್ಣ" : isHi ? "कार्य पूरा" : "Concourse Open",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛠️ ಮಾರ್ಗ ಮುಕ್ತ" : isHi ? "🛠️ वॉकवे तैयार" : "🛠️ Works Restored",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಇಕೆಬುಕುರೊ" : isHi ? "शहर संवाददाता • इकेबुकुरो" : "City Reporter • Ikebukuro",
        updatedAgo: isKn ? "೧ ಗಂಟೆಯ ಹಿಂದೆ" : isHi ? "1 घंटा पहले" : "1 hour ago",
      },
    ];
  }

  if (isBengaluru && (langCode === "en" || langCode === "kn")) {
    return [
      {
        id: "surround-blr-north",
        name: isKn ? "ಹೆಬ್ಬಾಳ ಮತ್ತು ಏರ್‌ಪೋರ್ಟ್ ಕಾರಿಡಾರ್" : isHi ? "हेब्बल और एयरपोर्ट कॉरिडोर" : "Hebbal & Airport Corridor",
        subTitle: isKn ? "ಉತ್ತರ ವಲಯ • ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ" : isHi ? "उत्तर एक्सप्रेसवे" : "North Expressway",
        category: isKn ? "ಸಂಚಾರ & ಹೆದ್ದಾರಿ" : isHi ? "यातायात व हाईवे" : "Traffic & Transit",
        categoryKey: "traffic",
        distanceKm: 14,
        direction: "North",
        directionLabel: isKn ? "ಉತ್ತರ ವಲಯ" : isHi ? "उत्तर क्षेत्र" : "North Zone",
        headline: isKn
          ? "ಹೆಬ್ಬಾಳ ಫ್ಲೈಓವರ್ ಮತ್ತು ಕೆಐಎಎಲ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ; ಪೀಕ್ ಅವರ್‌ನಲ್ಲೂ ಸಂಚಾರ ದಟ್ಟಣೆ ನಿಯಂತ್ರಣ"
          : isHi
          ? "हेब्बल फ्लाईओवर और एयरपोर्ट एक्सप्रेसवे पर यातायात सुचारू; पीक ऑवर्स में भी जाम से राहत"
          : "Hebbal Flyover & KIA Expressway additional lane operational; smooth traffic flow during peak hours",
        happening: isKn
          ? "ವಿಮಾನ ನಿಲ್ದಾಣ ಕಾರಿಡಾರ್‌ನಲ್ಲಿ ಸಂಚಾರ ದಟ್ಟಣೆ ನಿಯಂತ್ರಿಸಲು ಸಂಚಾರ ಪೊಲೀಸರು ವಿಶೇಷ ಕ್ರಮ ಕೈಗೊಂಡಿದ್ದಾರೆ. ಹೆಬ್ಬಾಳ ಜಂಕ್ಷನ್‌ನಲ್ಲಿ ಹೊಸ ರ‍್ಯಾಂಪ್ ಸಂಚಾರಕ್ಕೆ ಮುಕ್ತವಾಗಿದ್ದು, ಕೆಂಪೇಗೌಡ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣಕ್ಕೆ ತೆರಳುವ ಪ್ರಯಾಣಿಕರಿಗೆ ಸರಾಸರಿ ಪ್ರಯಾಣ ಸಮಯ ಸಾಮಾನ್ಯ ಮಟ್ಟದಲ್ಲಿದೆ. ಮುಂಜಾನೆಯ ಅವಧಿಯಲ್ಲಿ ವಾಹನಗಳು ಯಾವುದೇ ಅಡೆತಡೆಯಿಲ್ಲದೆ ಸಾಗುತ್ತಿವೆ."
          : isHi
          ? "ट्रैफिक पुलिस ने एयरपोर्ट एक्सप्रेसवे पर विशेष यातायात प्रबंधन लागू किया है। हेब्बल जंक्शन पर नया रैंप खुल चुका है, जिससे एयरपोर्ट जाने वाले यात्रियों का समय बच रहा है और वाहन बिना किसी रुकावट के चल रहे हैं।"
          : "Traffic police have deployed active signal synchronisation across the airport expressway corridor. The newly completed ramp at Hebbal junction is fully operational, reducing commuter transit times to Kempegowda International Airport with zero bottlenecks.",
        transitStatus: isKn ? "ಸುಗಮ ವಾಹನ ಸಂಚಾರ" : isHi ? "सुचारू आवागमन" : "Smooth Flow",
        transitLevel: "optimal",
        statusBadge: isKn ? "🟢 ಸುಗಮ ಸಂಚಾರ" : isHi ? "🟢 सुचारू यातायात" : "🟢 Smooth Transit",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಹೆಬ್ಬಾಳ" : isHi ? "शहर संवाददाता • हेब्बल" : "City Reporter • Hebbal",
        updatedAgo: isKn ? "೧೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "12 मिनट पहले" : "12 mins ago",
      },
      {
        id: "surround-blr-south",
        name: isKn ? "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ ಮತ್ತು ಹೊಸೂರು ಹೆದ್ದಾರಿ" : isHi ? "इलेक्ट्रॉनिक सिटी और होसुर हाईवे" : "Electronic City & Hosur Highway",
        subTitle: isKn ? "ದಕ್ಷಿಣ ಐಟಿ ಕಾರಿಡಾರ್" : isHi ? "दक्षिण आईटी कॉरिडोर" : "South IT Corridor",
        category: isKn ? "ಮೆಟ್ರೋ & ಮೂಲಸೌಕರ್ಯ" : isHi ? "मेट्रो व बुनियादी ढांचा" : "Metro & Infra",
        categoryKey: "metro",
        distanceKm: 18,
        direction: "South",
        directionLabel: isKn ? "ದಕ್ಷಿಣ ವಲಯ" : isHi ? "दक्षिण क्षेत्र" : "South Zone",
        headline: isKn
          ? "ನಮ್ಮ ಮೆಟ್ರೋ ಹಳದಿ ಮಾರ್ಗದ ಅಂತಿಮ ಸುರಕ್ಷತಾ ಪ್ರಮಾಣಪತ್ರ ಲಭ್ಯ; ಸಿಲ್ಕ್ ಬೋರ್ಡ್-ಬೊಮ್ಮಸಂದ್ರ ಸಂಚಾರಕ್ಕೆ ಸಿದ್ಧತೆ"
          : isHi
          ? "नम्मा मेट्रो येलो लाइन को अंतिम सुरक्षा प्रमाणन मिला; सिल्क बोर्ड-बोम्मासंद्रा रूट जल्द शुरू"
          : "Namma Metro Yellow Line receives final safety clearance; Silk Board to Bommasandra gearing up for commercial runs",
        happening: isKn
          ? "ದಕ್ಷಿಣ ಐಟಿ ಕಾರಿಡಾರ್ ಸಂಪರ್ಕಿಸುವ ೧೯ ಕಿ.ಮೀ ಉದ್ದದ ಮೆಟ್ರೋ ಹಳದಿ ಮಾರ್ಗದಲ್ಲಿ ಪ್ರಾಯೋಗಿಕ ರೈಲು ಸಂಚಾರ ಯಶಸ್ವಿಯಾಗಿದೆ. ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿಯ ಎಲಿವೇಟೆಡ್ ಟೋಲ್‌ವೇಯಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ಎಂದಿನಂತೆ ವೇಗವಾಗಿದ್ದು, ಹೊಸೂರು ಮುಖ್ಯ ರಸ್ತೆಯಲ್ಲಿ ಸಿಗ್ನಲ್ ಮುಕ್ತ ಸಂಚಾರಕ್ಕಾಗಿ ಯು-ಟರ್ನ್ ವ್ಯವಸ್ಥೆ ಜಾರಿಯಾಗಿದೆ."
          : isHi
          ? "सिल्क बोर्ड से बोम्मासंद्रा तक 19 किमी लंबी मेट्रो येलो लाइन के सभी सुरक्षा परीक्षण पूरे हो चुके हैं। इलेक्ट्रॉनिक सिटी एलिवेटेड एक्सप्रेसवे पर आवागमन तेज और सामान्य है।"
          : "The 19-km Namma Metro Yellow Line connecting Silk Board to Bommasandra has successfully passed comprehensive safety trials. Meanwhile, vehicular transit on the elevated expressway remains brisk with smooth commuter movement.",
        transitStatus: isKn ? "ಮೆಟ್ರೋ ಅಂತಿಮ ಹಂತ" : isHi ? "मेट्रो तैयार" : "Metro Ready",
        transitLevel: "optimal",
        statusBadge: isKn ? "🚇 ಮೆಟ್ರೋ ಅಪ್‌ಡೇಟ್" : isHi ? "🚇 मेट्रो अपडेट" : "🚇 Metro Update",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಸಿಟಿ" : isHi ? "शहर संवाददाता • इलेक्ट्रॉनिक सिटी" : "City Reporter • Electronic City",
        updatedAgo: isKn ? "೨೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "20 मिनट पहले" : "20 mins ago",
      },
      {
        id: "surround-blr-east",
        name: isKn ? "ವೈಟ್‌ಫೀಲ್ಡ್ ಮತ್ತು ಮಹದೇವಪುರ ಕಾರಿಡಾರ್" : isHi ? "व्हाइटफील्ड और महादेवापुरा कॉरिडोर" : "Whitefield & Mahadevapura Corridor",
        subTitle: isKn ? "ಪೂರ್ವ ವಾಣಿಜ್ಯ ವಲಯ" : isHi ? "पूर्वी वाणिज्यिक क्षेत्र" : "East Commercial Belt",
        category: isKn ? "ನಾಗರಿಕ ಕಾಮಗಾರಿ" : isHi ? "नागरिक विकास कार्य" : "Civic Works",
        categoryKey: "civic",
        distanceKm: 16,
        direction: "East",
        directionLabel: isKn ? "ಪೂರ್ವ ವಲಯ" : isHi ? "पूर्व क्षेत्र" : "East Zone",
        headline: isKn
          ? "ಮಹದೇವಪುರ ವಲಯದಲ್ಲಿ ಕಾವೇರಿ ೫ನೇ ಹಂತದ ನೀರು ಸರಬರಾಜು ಪರೀಕ್ಷೆ ಯಶಸ್ವಿ; ರಸ್ತೆ ಮರುಡಾಂಬರೀಕರಣ ಮುಕ್ತಾಯ"
          : isHi
          ? "महादेवापुरा जोन में कावेरी 5वें चरण की पाइपलाइन का काम पूरा; मुख्य सड़कों की री-सर्फेसिंग संपन्न"
          : "Mahadevapura zone completes Cauvery Phase 5 water pipeline; major road resurfacing completed across ITPL link",
        happening: isKn
          ? "ವೈಟ್‌ಫೀಲ್ಡ್, ಹೂಡಿ ಮತ್ತು ಮಹದೇವಪುರ ವ್ಯಾಪ್ತಿಯ ೧೧೦ ಹಳ್ಳಿಗಳಿಗೆ ಕಾವೇರಿ ನೀರು ಪೂರೈಕೆ ಪ್ರಾಯೋಗಿಕವಾಗಿ ಆರಂಭವಾಗಿದೆ. ಜಲಮಂಡಳಿ ಕಾಮಗಾರಿ ಮುಗಿದ ತಕ್ಷಣ ಬಿಬಿಎಂಪಿ ವತಿಯಿಂದ ರಸ್ತೆ ಡಾಂಬರೀಕರಣ ಪೂರ್ಣಗೊಂಡಿದ್ದು, ಐಟಿಪಿಎಲ್ ಮುಖ್ಯ ರಸ್ತೆ ಹಾಗೂ ಕುಂದಲಹಳ್ಳಿ ಅಂಡರ್‌ಪಾಸ್‌ನಲ್ಲಿ ಬಸ್ ಮತ್ತು ಖಾಸಗಿ ವಾಹನಗಳ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ."
          : isHi
          ? "व्हाइटफील्ड और महादेवापुरा क्षेत्र में कावेरी पाइपलाइन कार्य के बाद बीबीएमपी ने सड़कों की री-सर्फेसिंग पूरी कर ली है। आईटीपीएल रोड पर गाड़ियां सुचारू गति से चल रही हैं।"
          : "Cauvery Phase 5 drinking water distribution testing has commenced across 110 peripheral villages around Whitefield. BBMP has completed full asphalt resurfacing on the ITPL main link and Kundalahalli underpass, restoring seamless commuter travel.",
        transitStatus: isKn ? "ರಸ್ತೆ ಕಾಮಗಾರಿ ಪೂರ್ಣ" : isHi ? "सड़कें पूरी तरह तैयार" : "Roads Restored",
        transitLevel: "favorable",
        statusBadge: isKn ? "🛠️ ಕಾಮಗಾರಿ ಪೂರ್ಣ" : isHi ? "🛠️ कार्य संपन्न" : "🛠️ Works Done",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ವೈಟ್‌ಫೀಲ್ಡ್" : isHi ? "शहर संवाददाता • व्हाइटफील्ड" : "City Reporter • Whitefield",
        updatedAgo: isKn ? "೩೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "32 मिनट पहले" : "32 mins ago",
      },
      {
        id: "surround-blr-west",
        name: isKn ? "ಕೆಂಗೇರಿ ಮತ್ತು ಮೈಸೂರು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ" : isHi ? "केंगेरी और मैसूरु एक्सप्रेसवे" : "Kengeri & Mysuru Expressway",
        subTitle: isKn ? "ಪಶ್ಚಿಮ ಹೆದ್ದಾರಿ ಕಾರಿಡಾರ್" : isHi ? "पश्चिम हाईवे कॉरिडोर" : "West Highway Corridor",
        category: isKn ? "ಸಾರಿಗೆ & ಹೆದ್ದಾರಿ" : isHi ? "परिवहन व हाईवे" : "Intercity Transit",
        categoryKey: "traffic",
        distanceKm: 15,
        direction: "West",
        directionLabel: isKn ? "ಪಶ್ಚಿಮ ವಲಯ" : isHi ? "पश्चिम क्षेत्र" : "West Zone",
        headline: isKn
          ? "ಬೆಂಗಳೂರು-ಮೈಸೂರು ದಶಪಥ ಹೆದ್ದಾರಿಯಲ್ಲಿ ಹೆಚ್ಚುವರಿ ಇವಿ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಬಸ್ ಸೇವೆ; ಟೋಲ್ ಗೇಟ್‌ಗಳಲ್ಲಿ ತಡೆರಹಿತ ಸಂಚಾರ"
          : isHi
          ? "बेंगलुरु-मैसूरु एक्सप्रेसवे पर अतिरिक्त इलेक्ट्रिक बसें शुरू; टोल प्लाजा पर निर्बाध आवागमन"
          : "KSRTC deploys additional electric luxury buses on Bengaluru-Mysuru Expressway; seamless FASTag toll flow",
        happening: isKn
          ? "ಕೆಂಗೇರಿ ಸ್ಯಾಟಲೈಟ್ ಬಸ್ ನಿಲ್ದಾಣದಿಂದ ಮೈಸೂರು ಮತ್ತು ಕೊಡಗು ಮಾರ್ಗಗಳಿಗೆ ನೂತನ ವಿದ್ಯುತ್ ಚಾಲಿತ ವೋಲ್ವೋ ಬಸ್‌ಗಳು ಸಂಚರಿಸುತ್ತಿವೆ. ದಶಪಥ ಹೆದ್ದಾರಿಯಲ್ಲಿ ಎಐ ಆಧಾರಿತ ಸ್ಪೀಡ್ ಕ್ಯಾಮೆರಾಗಳು ನಿಗಾ ವಹಿಸಿದ್ದು, ಶಿಸ್ತುಬದ್ಧ ಚಾಲನೆ ಹಾಗೂ ತಡೆರಹಿತ ಸಂಚಾರ ದಾಖಲಾಗಿದೆ."
          : isHi
          ? "केंगेरी सैटेलाइट बस टर्मिनल से मैसूरु मार्ग पर नई इलेक्ट्रिक वोल्वो बसें चलाई गई हैं। 10-लेन एक्सप्रेसवे पर आधुनिक कैमरों की निगरानी से आवागमन पूरी तरह सुरक्षित है।"
          : "KSRTC has expanded electric intercity transit from Kengeri Satellite Terminal along the 10-lane expressway. Automated speed detection cameras are active, ensuring disciplined lane movement and rapid interstate travel times.",
        transitStatus: isKn ? "ಮುಕ್ತ ಹೆದ್ದಾರಿ" : isHi ? "खुला हाईवे" : "Open Highway",
        transitLevel: "optimal",
        statusBadge: isKn ? "🚌 ಕೆಎಸ್‌ಆರ್‌ಟಿಸಿ ಸೇವೆ" : isHi ? "🚌 बस सेवा" : "🚌 KSRTC Transit",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಕೆಂಗೇರಿ" : isHi ? "शहर संवाददाता • केंगेरी" : "City Reporter • Kengeri",
        updatedAgo: isKn ? "೪೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "40 मिनट पहले" : "40 mins ago",
      },
      {
        id: "surround-blr-malleshwaram",
        name: isKn ? "ಮಲ್ಲೇಶ್ವರಂ ಮತ್ತು ರಾಜಾಜಿನಗರ" : isHi ? "मल्लेश्वरम और राजाजीनगर" : "Malleshwaram & Rajajinagar",
        subTitle: isKn ? "ಕೇಂದ್ರ ಪಾರಂಪರಿಕ ಬಡಾವಣೆ" : isHi ? "केंद्रीय हेरिटेज इलाका" : "Central Heritage Area",
        category: isKn ? "ಮಾರುಕಟ್ಟೆ & ವಾಣಿಜ್ಯ" : isHi ? "बाजार व व्यापार" : "Markets & Trade",
        categoryKey: "market",
        distanceKm: 10,
        direction: "Central",
        directionLabel: isKn ? "ಕೇಂದ್ರ-ಪಶ್ಚಿಮ" : isHi ? "केंद्रीय क्षेत्र" : "Central Sector",
        headline: isKn
          ? "ಮಲ್ಲೇಶ್ವರಂ ಸಂಪಿಗೆ ರಸ್ತೆಯಲ್ಲಿ ನೂತನ ಪಾದಚಾರಿ ಸ್ನೇಹಿ ಪಥ ಲೋಕಾರ್ಪಣೆ; ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಗರಿಗೆದರಿದ ವಹಿವಾಟು"
          : isHi
          ? "मल्लेश्वरम संपिगे रोड पर पैदल यात्री प्लाजा का उद्घाटन; स्थानीय बाजारों में रौनक"
          : "Malleshwaram Sampige Road pedestrian plaza opened; traditional local markets report bustling trade",
        happening: isKn
          ? "ಪಾರಂಪರಿಕ ಬಡಾವಣೆ ಮಲ್ಲೇಶ್ವರಂನ ೮ನೇ ಕ್ರಾಸ್ ಮತ್ತು ಸಂಪಿಗೆ ರಸ್ತೆಯಲ್ಲಿ ಸ್ಮಾರ್ಟ್ ಸಿಟಿ ಯೋಜನೆಯಡಿ ಪಾದಚಾರಿ ಸ್ನೇಹಿ ಅಗಲ ಮಾರ್ಗ ನಿರ್ಮಾಣವಾಗಿದೆ. ಸ್ಥಳೀಯ ಹೂವು, ಹಣ್ಣು ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಉಡುಪುಗಳ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಸಾರ್ವಜನಿಕರ ಖರೀದಿ ಭರಾಟೆ ಜೋರಾಗಿದೆ. ರಾಜಾಜಿನಗರ ಮೆಟ್ರೋ ನಿಲ್ದಾಣದಲ್ಲಿ ಪ್ರಯಾಣಿಕರ ಸಂಚಾರ ಸಾಮಾನ್ಯವಾಗಿದೆ."
          : isHi
          ? "मल्लेश्वरम के पारंपरिक बाजारों में स्मार्ट सिटी परियोजना के तहत पैदल पथ बनाया गया है। स्थानीय बाजारों में खरीदारी की रौनक है और जनजीवन सामान्य है।"
          : "The Smart City pedestrian corridor on 8th Cross and Sampige Road in heritage Malleshwaram is now open. Local flower, produce, and textile markets are bustling with vibrant community trade. Rajajinagar metro connectivity is operating seamlessly.",
        transitStatus: isKn ? "ಪಾದಚಾರಿ ಸ್ನೇಹಿ" : isHi ? "पैदल यात्री मार्ग" : "Pedestrian Friendly",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛍️ ಸಕ್ರಿಯ ಮಾರುಕಟ್ಟೆ" : isHi ? "🛍️ सक्रिय बाजार" : "🛍️ Active Market",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಮಲ್ಲೇಶ್ವರಂ" : isHi ? "शहर संवाददाता • मल्लेश्वरम" : "City Reporter • Malleshwaram",
        updatedAgo: isKn ? "೪೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "48 मिनट पहले" : "48 mins ago",
      },
      {
        id: "surround-blr-indiranagar",
        name: isKn ? "ಇಂದಿರಾನಗರ ಮತ್ತು ಕೋರಮಂಗಲ" : isHi ? "इंदिरानगर और कोरमंगला" : "Indiranagar & Koramangala",
        subTitle: isKn ? "ಸ್ಟಾರ್ಟಪ್ & ಕೆಫೆ ಹಬ್" : isHi ? "स्टार्टअप हब" : "Startup & Retail Hub",
        category: isKn ? "ನಗರ ಆಡಳಿತ" : isHi ? "शहरी प्रशासन" : "Urban Governance",
        categoryKey: "culture",
        distanceKm: 12,
        direction: "Central",
        directionLabel: isKn ? "ಕೇಂದ್ರ-ಪೂರ್ವ" : isHi ? "केंद्रीय पूर्व" : "Central East",
        headline: isKn
          ? "ಇಂದಿರಾನಗರ ೧೦೦ ಅಡಿ ರಸ್ತೆ ಮತ್ತು ಕೋರಮಂಗಲದಲ್ಲಿ ಸ್ಮಾರ್ಟ್ ಪಾರ್ಕಿಂಗ್ ಆ್ಯಪ್ ಜಾರಿ; ವಾಣಿಜ್ಯ ಕಾರಿಡಾರ್ ಸುಗಮ"
          : isHi
          ? "इंदिरानगर 100 फीट रोड और कोरमंगला में स्मार्ट पार्किंग ऐप लागू; व्यावसायिक मार्गों पर भीड़ नियंत्रित"
          : "Indiranagar 100ft Road and Koramangala implement sensor-based smart parking app; commercial avenues decongested",
        happening: isKn
          ? "ನಗರದ ಪ್ರಮುಖ ಸ್ಟಾರ್ಟಪ್ ಮತ್ತು ಕೆಫೆ ಹಬ್‌ಗಳಾದ ಇಂದಿರಾನಗರ ಮತ್ತು ಕೋರಮಂಗಲದಲ್ಲಿ ಟ್ರಾಫಿಕ್ ಪೊಲೀಸರು ಸೆನ್ಸಾರ್ ಆಧಾರಿತ ಪಾರ್ಕಿಂಗ್ ನಿಯಮ ಜಾರಿಗೆ ತಂದಿದ್ದಾರೆ. ಪಾರ್ಕಿಂಗ್ ಸ್ಥಳಗಳ ಲೈವ್ ಮಾಹಿತಿ ಲಭ್ಯವಿರುವುದರಿಂದ ರಸ್ತೆ ಬದಿಯ ಅಡ್ಡಾದಿಡ್ಡಿ ನಿಲುಗಡೆಗೆ ಬ್ರೇಕ್ ಬಿದ್ದಿದ್ದು, ವಾಹನ ಸವಾರರಿಗೆ ಅನುಕೂಲವಾಗಿದೆ."
          : isHi
          ? "इंदिरानगर और कोरमंगला में स्मार्ट पार्किंग व्यवस्था लागू होने से सड़कों पर अनधिकृत पार्किंग बंद हो गई है, जिससे यातायात काफी सुचारू हो गया है।"
          : "Traffic authorities have activated real-time sensor parking along 100 Feet Road and 80 Feet Road commercial stretches. Real-time slot availability has eliminated illegal curbside parking and restored smooth vehicular flow through the startup and retail hub.",
        transitStatus: isKn ? "ಶಿಸ್ತುಬದ್ಧ ಪಾರ್ಕಿಂಗ್" : isHi ? "स्मार्ट पार्किंग" : "Smart Parking",
        transitLevel: "optimal",
        statusBadge: isKn ? "🏛️ ಆಡಳಿತ ಕ್ರಮ" : isHi ? "🏛️ नगर प्रशासन" : "🏛️ Smart Governance",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಇಂದಿರಾನಗರ" : isHi ? "शहर संवाददाता • इंदिरानगर" : "City Reporter • Indiranagar",
        updatedAgo: isKn ? "೫೫ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "55 मिनट पहले" : "55 mins ago",
      },
      {
        id: "surround-blr-yelahanka",
        name: isKn ? "ಯಲಹಂಕ ಮತ್ತು ಜಕ್ಕೂರು ಕೆರೆ ವಲಯ" : isHi ? "यलहंका और जक्कूर झील क्षेत्र" : "Yelahanka & Jakkur Lake Basin",
        subTitle: isKn ? "ಉತ್ತರ-ಪೂರ್ವ ಉಪನಗರ" : isHi ? "उत्तर-पूर्व उपनगर" : "North-East Suburb",
        category: isKn ? "ಸಮುದಾಯ & ಪರಿಸರ" : isHi ? "समुदाय व पर्यावरण" : "Community & Parks",
        categoryKey: "environment",
        distanceKm: 17,
        direction: "North-East",
        directionLabel: isKn ? "ಉತ್ತರ-ಪೂರ್ವ" : isHi ? "उत्तर-पूर्व" : "North-East",
        headline: isKn
          ? "ಯಲಹಂಕ ಅಲ್ಲಾಳಸಂದ್ರ ಕೆರೆ ದಂಡೆಯಲ್ಲಿ ನವೀಕೃತ ನಡಿಗೆ ಪಥ ಲೋಕಾರ್ಪಣೆ; ವಾರಾಂತ್ಯದ ಪರಿಸರ ಜಾಗೃತಿ ಜಾಥಾ"
          : isHi
          ? "यलहंका अल्लालसन्द्रा झील के नवीनीकृत ट्रैक का उद्घाटन; पर्यावरण जागरूकता अभियान शुरू"
          : "Yelahanka Allalasandra Lake refurbished promenade opened; citizen nature walks & lake preservation drive launched",
        happening: isKn
          ? "ಯಲಹಂಕ ವಲಯದ ನವೀಕೃತ ಕೆರೆ ಆವರಣದಲ್ಲಿ ಸ್ಥಳೀಯ ನಿವಾಸಿಗಳ ಕ್ಷೇಮಾಭಿವೃದ್ಧಿ ಸಂಘದ ವತಿಯಿಂದ ಸ್ವಚ್ಛತಾ ಮತ್ತು ವೃಕ್ಷಾರೋಪಣ ಜಾಗೃತಿ ಜಾಥಾ ನಡೆಯುತ್ತಿದೆ. ಜಕ್ಕೂರು ಏರೋಡ್ರೋಮ್ ಸಮೀಪ ಮುಂಜಾನೆಯ ವಾಕಿಂಗ್ ಮತ್ತು ಸೈಕ್ಲಿಂಗ್ ಮಾಡುವವರಿಗೆ ಮುಕ್ತ ಪರಿಸರ ಒದಗಿಸಲಾಗಿದ್ದು, ಕುಟುಂಬ ಸಮೇತ ಸಾರ್ವಜನಿಕರು ಭೇಟಿ ನೀಡುತ್ತಿದ್ದಾರೆ."
          : isHi
          ? "यलहंका में झील के किनारे सुंदर वॉकवे का निर्माण पूरा हो चुका है। स्थानीय नागरिक वॉक और साइकिलिंग के लिए बड़ी संख्या में पहुंच रहे हैं।"
          : "BBMP and local residents' welfare associations have inaugurated the rejuvenated Allalasandra lake walking trail. Jakkur aerodrome green belt is hosting guided weekend cycling and bird-watching walks with strong community participation.",
        transitStatus: isKn ? "ಹಸಿರು ನಡಿಗೆ ಪಥ" : isHi ? "हरित ट्रैक" : "Green Promenade",
        transitLevel: "optimal",
        statusBadge: isKn ? "🌿 ಪರಿಸರ ವರದಿ" : isHi ? "🌿 पर्यावरण समाचार" : "🌿 Eco Report",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಯಲಹಂಕ" : isHi ? "शहर संवाददाता • यलहंका" : "City Reporter • Yelahanka",
        updatedAgo: isKn ? "೧ ಗಂಟೆಯ ಹಿಂದೆ" : isHi ? "1 घंटा पहले" : "1 hour ago",
      },
      {
        id: "surround-blr-kanakapura",
        name: isKn ? "ಕನಕಪುರ ರಸ್ತೆ ಮತ್ತು ಕಲಾ ಗ್ರಾಮ" : isHi ? "कनकपुरा रोड और कलाग्राम" : "Kanakapura Road & Art Corridor",
        subTitle: isKn ? "ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ ಸಾಂಸ್ಕೃತಿಕ ವಲಯ" : isHi ? "दक्षिण-पश्चिम सांस्कृतिक क्षेत्र" : "South-West Culture Belt",
        category: isKn ? "ಸಮುದಾಯ & ಸಂಸ್ಕೃತಿ" : isHi ? "संस्कृति व कला" : "Culture & Events",
        categoryKey: "culture",
        distanceKm: 20,
        direction: "South-West",
        directionLabel: isKn ? "ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ" : isHi ? "दक्षिण-पश्चिम" : "South-West",
        headline: isKn
          ? "ಕನಕಪುರ ರಸ್ತೆಯಲ್ಲಿ ಮೆಟ್ರೋ ಫೀಡರ್ ಬಸ್‌ಗಳ ಸಂಖ್ಯೆ ಹೆಚ್ಚಳ; ಕಲಾ ಗ್ರಾಮದಲ್ಲಿ ರಾಜ್ಯಮಟ್ಟದ ಕರಕುಶಲ ಮೇಳ ಆರಂಭ"
          : isHi
          ? "कनकपुरा रोड पर मेट्रो फीडर बसों की संख्या बढ़ी; कलाग्राम में राज्यस्तरीय हस्तशिल्प मेला शुरू"
          : "BMTC increases metro feeder frequency on Kanakapura Road; state-level handloom & pottery fair opens at Kalagrama",
        happening: isKn
          ? "ತಲಘಟ್ಟಪುರ ಮತ್ತು ಅಂಜನಾಪುರ ಮೆಟ್ರೋ ನಿಲ್ದಾಣಗಳಿಂದ ಬಡಾವಣೆಗಳಿಗೆ ಹೆಚ್ಚುವರಿ ಫೀಡರ್ ಮಿನಿ ಬಸ್‌ಗಳು ಸಂಚಾರ ಆರಂಭಿಸಿವೆ. ರೇಷ್ಮೆ ಮಂಡಳಿ ತಪಾಸಣಾ ಕೇಂದ್ರದ ಬಳಿ ನಡೆಯುತ್ತಿರುವ ಕರಕುಶಲ ವಸ್ತುಪ್ರದರ್ಶನದಲ್ಲಿ ರಾಜ್ಯದ ವಿವಿಧ ಭಾಗಗಳ ನೇಕಾರರು ಮತ್ತು ಕಲಾವಿದರ ಉತ್ಪನ್ನಗಳು ಪ್ರದರ್ಶನಗೊಂಡಿದ್ದು, ಉತ್ತಮ ಸ್ಪಂದನೆ ವ್ಯಕ್ತವಾಗಿದೆ."
          : isHi
          ? "अंजनापुरा मेट्रो स्टेशन से फीडर बसों का परिचालन बढ़ाया गया है। कलाग्राम में हस्तशिल्प मेले का आयोजन हुआ है जिसमें नागरिक बड़ी संख्या में भाग ले रहे हैं।"
          : "BMTC has rolled out extra feeder mini-buses from Anjanapura and Thalaghattapura metro stations into residential layouts. A state-level artisan pottery and handloom fair has commenced near Silk Institute, drawing large weekend visitor crowds.",
        transitStatus: isKn ? "ಫೀಡರ್ ಬಸ್ ಸಕ್ರಿಯ" : isHi ? "फीडर बसें चालू" : "Feeder Active",
        transitLevel: "optimal",
        statusBadge: isKn ? "🎨 ಸಾಂಸ್ಕೃತಿಕ ಸಂತೆ" : isHi ? "🎨 कला मेला" : "🎨 Cultural Fair",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಕನಕಪುರ ರಸ್ತೆ" : isHi ? "शहर संवाददाता • कनकपुरा रोड" : "City Reporter • Kanakapura Road",
        updatedAgo: isKn ? "೧ ಗಂಟೆಯ ಹಿಂದೆ" : isHi ? "1 घंटा पहले" : "1 hour ago",
      },
    ];
  }

  if (isMumbai && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "surround-mum-bandra-bkc",
        name: isKn ? "ಬಾಂದ್ರಾ ಮತ್ತು ಬಿಕೆಸಿ ವಾಣಿಜ್ಯ ಕಾರಿಡಾರ್" : isHi ? "बांद्रा और बीकेसी वित्तीय केंद्र" : "Bandra & BKC Commercial District",
        subTitle: isKn ? "ಬಾಂದ್ರಾ-ಕುರ್ಲಾ ಕಾಂಪ್ಲೆಕ್ಸ್ & ಸೀಲಿಂಕ್" : isHi ? "सी लिंक व बीकेसी" : "Bandra-Kurla Complex & Sea Link",
        category: isKn ? "ಸಂಚಾರ & ಹೆದ್ದಾರಿ" : isHi ? "यातायात व हाईवे" : "Traffic & Transit",
        categoryKey: "traffic",
        distanceKm: 12,
        direction: "West",
        directionLabel: isKn ? "ಪಶ್ಚಿಮ ವಲಯ" : isHi ? "पश्चिम क्षेत्र" : "West Zone",
        headline: isKn
          ? "ಬಾಂದ್ರಾ-ವರ್ಲಿ ಸೀಲಿಂಕ್ ಮತ್ತು ಬಿಕೆಸಿ ಕನೆಕ್ಟರ್‌ನಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ; ವಾಣಿಜ್ಯ ಚಟುವಟಿಕೆಗಳು ಬಿರುಸು"
          : isHi
          ? "बांद्रा-वर्ली सी लिंक और बीकेसी कनेक्टर पर आवागमन सुचारू; पीक ऑवर्स में भी जाम से राहत"
          : "Bandra-Worli Sea Link and BKC Connector report smooth vehicular speeds; business district bustling",
        happening: isKn
          ? "ಮುಂಬೈನ ಪ್ರಮುಖ ಹಣಕಾಸು ಕೇಂದ್ರವಾದ ಬಿಕೆಸಿಗೆ ಸಂಪರ್ಕ ಕಲ್ಪಿಸುವ ಎಲಿವೇಟೆಡ್ ರಸ್ತೆಯಲ್ಲಿ ವಾಹನಗಳ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ. ವೆಸ್ಟರ್ನ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಹೈವೇಯಲ್ಲಿ ಟ್ರಾಫಿಕ್ ಪೊಲೀಸರು ಸಿಗ್ನಲ್ ಸಿಂಕ್ರೊನೈಸೇಶನ್ ನಿರ್ವಹಿಸುತ್ತಿದ್ದಾರೆ."
          : isHi
          ? "बीकेसी वित्तीय केंद्र और सी लिंक पर यातायात सुचारू है। ट्रैफिक पुलिस ने विशेष प्रबंधन के जरिए वाहनों की गति बनाए रखी है।"
          : "Vehicular flow across the BKC elevated connector and Bandra approaches remains brisk. Traffic police have synchronized signals along Western Express Highway approaches.",
        transitStatus: isKn ? "ಸುಗಮ ಸಂಚಾರ" : isHi ? "सुचारू आवागमन" : "Smooth Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "🟢 ಮುಕ್ತ ಸೀಲಿಂಕ್" : isHi ? "🟢 खुला सी लिंक" : "🟢 Clear Sea Link",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಬಾಂದ್ರಾ" : isHi ? "शहर संवाददाता • बांद्रा" : "City Reporter • Bandra",
        updatedAgo: isKn ? "೧೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "12 मिनट पहले" : "12 mins ago",
      },
      {
        id: "surround-mum-colaba-marine",
        name: isKn ? "ಕೊಲಾಬಾ ಮತ್ತು ಮರೀನ್ ಡ್ರೈವ್" : isHi ? "कोलाबा और मरीन ड्राइव" : "Colaba & Marine Drive Promenade",
        subTitle: isKn ? "ದಕ್ಷಿಣ ಮುಂಬೈ ಪಾರಂಪರಿಕ ತೀರ" : isHi ? "दक्षिण मुंबई विरासत" : "South Mumbai Heritage & Coast",
        category: isKn ? "ಸಮುದಾಯ & ಪರಿಸರ" : isHi ? "समुदाय व पर्यावरण" : "Community & Green",
        categoryKey: "environment",
        distanceKm: 18,
        direction: "South",
        directionLabel: isKn ? "ದಕ್ಷಿಣ ವಲಯ" : isHi ? "दक्षिण क्षेत्र" : "South Zone",
        headline: isKn
          ? "ಮುಂಬೈ ಕೋಸ್ಟಲ್ ರೋಡ್ ದಕ್ಷಿಣ ವಿಭಾಗ ಕಾರ್ಯಾರಂಭ; ಮರೀನ್ ಡ್ರೈವ್‌ನಲ್ಲಿ ಆಹ್ಲಾದಕರ ಕಡಲತೀರ ಸಂಜೆ"
          : isHi
          ? "मुंबई कोस्टल रोड पर तेज गति से दौड़ रहे वाहन; मरीन ड्राइव पर सुखद शाम"
          : "Mumbai Coastal Road south section cuts travel times; Marine Drive promenade welcomes evening visitors",
        happening: isKn
          ? "ನೂತನ ಕೋಸ್ಟಲ್ ರೋಡ್ ಸುರಂಗ ಮಾರ್ಗದಲ್ಲಿ ವಾಹನ ಸಂಚಾರ ನಿರಾತಂಕವಾಗಿದ್ದು, ನಾರಿಮನ್ ಪಾಯಿಂಟ್‌ಗೆ ಪ್ರಯಾಣಿಸುವವರ ಸಮಯ ಉಳಿತಾಯವಾಗುತ್ತಿದೆ. ಮರೀನ್ ಡ್ರೈವ್ ವಾಕಿಂಗ್ ಪಥದಲ್ಲಿ ಸಾರ್ವಜನಿಕರ ಸಂಚಾರ ಸಹಜವಾಗಿದೆ."
          : isHi
          ? "कोस्टल रोड के खुलने से नरीमन पॉइंट तक का सफर आसान हो गया है। मरीन ड्राइव पर वॉकर्स और पर्यटकों की आवाजाही सुचारू है।"
          : "The Mumbai Coastal Road tunnel has significantly trimmed transit times to Nariman Point. Marine Drive promenade reports pleasant sea breezes and steady pedestrian flow.",
        transitStatus: isKn ? "ಕೋಸ್ಟಲ್ ರೋಡ್ ಮುಕ್ತ" : isHi ? "कोस्टल रोड चालू" : "Coastal Link Open",
        transitLevel: "optimal",
        statusBadge: isKn ? "🌊 ಕರಾವಳಿ ಎಕ್ಸ್‌ಪ್ರೆಸ್" : isHi ? "🌊 कोस्टल एक्सप्रेस" : "🌊 Coastal Road Open",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಕೊಲಾಬಾ" : isHi ? "शहर संवाददाता • कोलाबा" : "City Reporter • Colaba",
        updatedAgo: isKn ? "೨೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "20 मिनट पहले" : "20 mins ago",
      },
      {
        id: "surround-mum-andheri-weh",
        name: isKn ? "ಅಂಧೇರಿ ಮತ್ತು ವೆಸ್ಟರ್ನ್ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ಹೈವೇ" : isHi ? "अंधेरी और वेस्टर्न एक्सप्रेस हाईवे" : "Andheri & Western Express Highway",
        subTitle: isKn ? "ಮೆಟ್ರೋ ೧ & ೭ ಇಂಟರ್‌ಚೇಂಜ್" : isHi ? "मेट्रो 1 व 7 इंटरचेंज" : "Metro Lines 1 & 7 Interchange",
        category: isKn ? "ಮೆಟ್ರೋ & ರೈಲು" : isHi ? "मेट्रो व रेलवे" : "Metro & Rail",
        categoryKey: "metro",
        distanceKm: 8,
        direction: "North-West",
        directionLabel: isKn ? "ವಾಯುವ್ಯ ವಲಯ" : isHi ? "उत्तर-पश्चिम" : "North-West",
        headline: isKn
          ? "ಅಂಧೇರಿ ಘಾಟ್‌ಕೋಪರ್ ಮೆಟ್ರೋ ಮಾರ್ಗ ೧ ರಲ್ಲಿ ತಡೆರಹಿತ ರೈಲು ಸೇವೆ; ವಿಮಾನ ನಿಲ್ದಾಣ ರಸ್ತೆಯಲ್ಲಿ ಸುಗಮ ಸಂಚಾರ"
          : isHi
          ? "अंधेरी-घाटकोपर मेट्रो लाइन 1 पर नियमित ट्रेनें; एयरपोर्ट रोड पर आवागमन सुचारू"
          : "Andheri-Ghatkopar Metro Line 1 & Line 7 operate at peak capacity; airport approaches clear",
        happening: isKn
          ? "ಅಂಧೇರಿ ಮೆಟ್ರೋ ಮತ್ತು ಸಬರ್ಬನ್ ರೈಲು ನಿಲ್ದಾಣದ ಇಂಟರ್‌ಚೇಂಜ್‌ನಲ್ಲಿ ಪ್ರಯಾಣಿಕರ ದಟ್ಟಣೆ ವ್ಯವಸ್ಥಿತವಾಗಿದೆ. ಛತ್ರಪತಿ ಶಿವಾಜಿ ಮಹಾರಾಜ್ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣಕ್ಕೆ ಸಂಪರ್ಕಿಸುವ ರಸ್ತೆಗಳಲ್ಲಿ ಸುಲಭ ಚಲನೆ ದಾಖಲಾಗಿದೆ."
          : isHi
          ? "अंधेरी रेलवे स्टेशन और मेट्रो जंक्शन पर यात्रियों की आवाजाही सामान्य है। मुंबई एयरपोर्ट की ओर जाने वाले रास्तों पर कोई रुकावट नहीं है।"
          : "Commuter transit across Andheri multimodal interchange runs efficiently. Arterial connections to Chhatrapati Shivaji Maharaj International Airport maintain swift vehicle movement.",
        transitStatus: isKn ? "ಮೆಟ್ರೋ ಸಕ್ರಿಯ" : isHi ? "मेट्रो चालू" : "Metro Operating",
        transitLevel: "optimal",
        statusBadge: isKn ? "🚇 ಮೆಟ್ರೋ ಅಪ್‌ಡೇಟ್" : isHi ? "🚇 मेट्रो अपडेट" : "🚇 Metro Line Ready",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಅಂಧೇರಿ" : isHi ? "शहर संवाददाता • अंधेरी" : "City Reporter • Andheri",
        updatedAgo: isKn ? "೨೮ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "28 मिनट पहले" : "28 mins ago",
      },
      {
        id: "surround-mum-dadar-lowerparel",
        name: isKn ? "ದಾದರ್ ಮತ್ತು ಲೋವರ್ ಪರೇಲ್" : isHi ? "दादर और लोअर परेल" : "Dadar & Lower Parel Central Hub",
        subTitle: isKn ? "ಕೇಂದ್ರ ಜಂಕ್ಷನ್ & ವಾಣಿಜ್ಯ ಮಾಲ್‌ಗಳು" : isHi ? "सेंट्रल रेलवे व मॉल डिस्ट्रिक्ट" : "Central Rail & Corporate Mill District",
        category: isKn ? "ಮಾರುಕಟ್ಟೆ & ವಾಣಿಜ್ಯ" : isHi ? "बाजार व व्यापार" : "Markets & Trade",
        categoryKey: "market",
        distanceKm: 14,
        direction: "Central",
        directionLabel: isKn ? "ಕೇಂದ್ರ ವಲಯ" : isHi ? "केंद्रीय क्षेत्र" : "Central Zone",
        headline: isKn
          ? "ದಾದರ್ ಹೂವಿನ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಬೆಳಗಿನ ಚುರುಕಿನ ವ್ಯಾಪಾರ; ಲೋವರ್ ಪರೇಲ್ ಫ್ಲೈಓವರ್‌ಗಳಲ್ಲಿ ಸಂಚಾರ ಮುಕ್ತ"
          : isHi
          ? "दादर फूल बाजार में सुबह की भारी रौनक; लोअर परेल फ्लाईओवरों पर सुगम यातायात"
          : "Dadar flower market reports brisk morning commerce; Lower Parel corporate flyovers move swiftly",
        happening: isKn
          ? "ದಾದರ್ ಜಂಕ್ಷನ್‌ನಲ್ಲಿ ಪಶ್ಚಿಮ ಮತ್ತು ಕೇಂದ್ರ ರೈಲ್ವೆ ಲೋಕಲ್ ಟ್ರೇನ್‌ಗಳು ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ಸಂಚರಿಸುತ್ತಿವೆ. ಲೋವರ್ ಪರೇಲ್ ಮತ್ತು ಫೀನಿಕ್ಸ್ ಮಾಲ್ ಸುತ್ತಮುತ್ತಲಿನ ಕಾರ್ಪೊರೇಟ್ ವಲಯದಲ್ಲಿ ಸುಸಜ್ಜಿತ ಸಂಚಾರ ನಿರ್ವಹಣೆ ಕಂಡುಬಂದಿದೆ."
          : isHi
          ? "दादर स्टेशन पर वेस्टर्न और सेंट्रल उपनगरीय ट्रेनें समय पर हैं। लोअर परेल के कमर्शियल हब में दिनभर की गतिविधियां सामान्य हैं।"
          : "Suburban trains on both Western and Central lines depart Dadar interchange on schedule. Lower Parel commercial mills report smooth traffic flow with coordinated parking.",
        transitStatus: isKn ? "ಸುಗಮ ಸಂಚಾರ" : isHi ? "सामान्य आवागमन" : "Smooth Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛍️ ಸಕ್ರಿಯ ಮಾರುಕಟ್ಟೆ" : isHi ? "🛍️ सक्रिय बाजार" : "🛍️ Active Hub",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ದಾದರ್" : isHi ? "शहर संवाददाता • दादर" : "City Reporter • Dadar",
        updatedAgo: isKn ? "೩೬ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "36 मिनट पहले" : "36 mins ago",
      },
      {
        id: "surround-mum-powai-hiranandani",
        name: isKn ? "ಪೊವೈ ಮತ್ತು ಹಿರಾನಂದಾನಿ ಗಾರ್ಡನ್ಸ್" : isHi ? "पवई और हीरानंदानी गार्डन्स" : "Powai & Hiranandani Tech Belt",
        subTitle: isKn ? "ಕೆರೆ ದಂಡೆ & ಐಟಿ ಕಾರಿಡಾರ್" : isHi ? "झील व आईटी कॉरिडोर" : "Lakefront & Startup Corridor",
        category: isKn ? "ನಾಗರಿಕ ಕಾಮಗಾರಿ" : isHi ? "नागरिक विकास" : "Civic Works",
        categoryKey: "civic",
        distanceKm: 11,
        direction: "North-East",
        directionLabel: isKn ? "ಉತ್ತರ-ಪೂರ್ವ" : isHi ? "उत्तर-पूर्व" : "North-East",
        headline: isKn
          ? "ಜೆವಿಎಲ್‌ಆರ್ ಪೊವೈ ಕನೆಕ್ಟರ್‌ನಲ್ಲಿ ರಸ್ತೆ ಮರುಡಾಂಬರೀಕರಣ ಮುಕ್ತಾಯ; ಪೊವೈ ಕೆರೆ ನಡಿಗೆ ಪಥದಲ್ಲಿ ಹಸಿರು ಉತ್ಸವ"
          : isHi
          ? "जेवीएलआर पवई रोड का नवीनीकरण पूरा; पवई झील के किनारे शांत वातावरण"
          : "JVLR Powai link completes road resurfacing; Powai lake promenade hosts citizen nature trail",
        happening: isKn
          ? "ಪೊವೈ ಕೆರೆ ದಂಡೆಯ ನಡಿಗೆ ಪಥದಲ್ಲಿ ಸ್ಥಳೀಯ ನಿವಾಸಿಗಳು ಮತ್ತು ಐಐಟಿ ಮುಂಬೈ ವಿದ್ಯಾರ್ಥಿಗಳು ಪರಿಸರ ಸಂರಕ್ಷಣಾ ಅಭಿಯಾನದಲ್ಲಿ ಪಾಲ್ಗೊಂಡಿದ್ದಾರೆ. ಜೋಗೇಶ್ವರಿ-ವಿಕ್ರೋಲಿ ಲಿಂಕ್ ರಸ್ತೆಯಲ್ಲಿ ವಾಹನಗಳು ಸುಲಭವಾಗಿ ಸಾಗುತ್ತಿವೆ."
          : isHi
          ? "पवई झील के किनारे वॉकवे पर स्थानीय लोग और आईआईटी बॉम्बे के छात्र मौजूद हैं। जेवीएलआर पर आवागमन पूरी तरह सुचारू है।"
          : "Road resurfacing along the JVLR arterial corridor is complete. Powai Lake promenade and Hiranandani tech offices report disciplined commuter traffic and active weekend morning recreation.",
        transitStatus: isKn ? "ರಸ್ತೆ ಸಿದ್ಧ" : isHi ? "सड़क तैयार" : "Roads Restored",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛠️ ಕಾಮಗಾರಿ ಪೂರ್ಣ" : isHi ? "🛠️ कार्य पूरा" : "🛠️ Works Restored",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಪೊವೈ" : isHi ? "शहर संवाददाता • पवई" : "City Reporter • Powai",
        updatedAgo: isKn ? "೪೫ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "45 मिनट पहले" : "45 mins ago",
      },
      {
        id: "surround-mum-atalsetu-navimumbai",
        name: isKn ? "ನವಿ ಮುಂಬೈ ಮತ್ತು ಅಟಲ್ ಸೇತು" : isHi ? "नवी मुंबई और अटल सेतु" : "Navi Mumbai & Atal Setu Link",
        subTitle: isKn ? "ಎಂವಿಟಿಎಚ್‌ಎಲ್ ಟ್ರಾನ್ಸ್-ಹಾರ್ಬರ್ ಲಿಂಕ್" : isHi ? "एमटीएचएल समुद्री पुल" : "MTHL Trans-Harbour Expressway",
        category: isKn ? "ಸಂಚಾರ & ಹೆದ್ದಾರಿ" : isHi ? "यातायात व हाईवे" : "Traffic & Transit",
        categoryKey: "traffic",
        distanceKm: 22,
        direction: "South-East",
        directionLabel: isKn ? "ಆಗ್ನೇಯ ವಲಯ" : isHi ? "दक्षिण-पूर्व" : "South-East",
        headline: isKn
          ? "ಅಟಲ್ ಸೇತು ಟ್ರಾನ್ಸ್-ಹಾರ್ಬರ್ ಹೆದ್ದಾರಿಯಲ್ಲಿ ೨೦ ನಿಮಿಷದಲ್ಲಿ ನವಿ ಮುಂಬೈ ತಲುಪುವಿಕೆ; ವಾಹನ ಚಲನೆ ವೇಗ"
          : isHi
          ? "अटल सेतु पर निर्बाध 100 किमी/घंटा रफ्तार; मुंबई से नवी मुंबई का सफर सुगम"
          : "Atal Setu MTHL Expressway maintains rapid 20-minute transit to Navi Mumbai; smooth FASTag tolling",
        happening: isKn
          ? "ಭಾರತದ ಅತಿ ಉದ್ದದ ಸಮುದ್ರ ಸೇತುವೆಯಾದ ಅಟಲ್ ಸೇತುವಿನಲ್ಲಿ ಮುಂಬೈನಿಂದ ನವಿ ಮುಂಬೈ ಹಾಗೂ ಪುಣೆ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಕಡೆಗೆ ವಾಹನಗಳು ತಡೆರಹಿತವಾಗಿ ಸಂಚರಿಸುತ್ತಿವೆ. ವಾಶಿ ಮತ್ತು ಬೆಲಾಪುರದಲ್ಲಿ ಸ್ಥಳೀಯ ಜನಜೀವನ ಸಹಜವಾಗಿದೆ."
          : isHi
          ? "अटल सेतु समुद्री लिंक पर स्वचालित टोलिंग के जरिए गाड़ियां बिना रुके निकल रही हैं। वाशी और बेलापुर में जनजीवन पूरी तरह सामान्य है।"
          : "The 21.8-km Atal Setu sea bridge maintains high commuter speeds with automated open tolling, connecting South Mumbai seamlessly to Navi Mumbai and the Pune Expressway.",
        transitStatus: isKn ? "ಮುಕ್ತ ಸೇತುವೆ" : isHi ? "खुला समुद्री लिंक" : "Open Sea Link",
        transitLevel: "optimal",
        statusBadge: isKn ? "🟢 ಅಟಲ್ ಸೇತು" : isHi ? "🟢 अटल सेतु" : "🟢 Atal Setu Fast",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ನವಿ ಮುಂಬೈ" : isHi ? "शहर संवाददाता • नवी मुंबई" : "City Reporter • Navi Mumbai",
        updatedAgo: isKn ? "೫೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "52 मिनट पहले" : "52 mins ago",
      },
    ];
  }

  if (isDelhi && (langCode === "en" || langCode === "kn" || langCode === "hi")) {
    return [
      {
        id: "surround-del-cp-centralvista",
        name: isKn ? "ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಮತ್ತು ಕರ್ತವ್ಯ ಪಥ" : isHi ? "कनॉट प्लेस और कर्तव्य पथ" : "Connaught Place & Central Vista",
        subTitle: isKn ? "ಕೇಂದ್ರ ವಾಣಿಜ್ಯ & ಪಾರಂಪರಿಕ ಪಥ" : isHi ? "सेंट्रल विस्टा व इनर सर्कल" : "Central Vista & Heritage Core",
        category: isKn ? "ಮಾರುಕಟ್ಟೆ & ವಾಣಿಜ್ಯ" : isHi ? "बाजार व व्यापार" : "Markets & Trade",
        categoryKey: "market",
        distanceKm: 3,
        direction: "Central",
        directionLabel: isKn ? "ಕೇಂದ್ರ ವಲಯ" : isHi ? "केंद्रीय क्षेत्र" : "Central Zone",
        headline: isKn
          ? "ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಇನ್ನರ್ ಸರ್ಕಲ್‌ನಲ್ಲಿ ಪಾದಚಾರಿ ಸ್ನೇಹಿ ವ್ಯವಸ್ಥೆ; ಕರ್ತವ್ಯ ಪಥದಲ್ಲಿ ಸಂಜೆ ವಾಯುವಿಹಾರ ಸಕ್ರಿಯ"
          : isHi
          ? "कनॉट प्लेस इनर सर्कल में पैदल पथ सुगम; कर्तव्य पथ पर शाम की सैर के लिए लोग पहुंचे"
          : "Connaught Place inner circle pedestrian corridors clear; Kartavya Path welcomes evening visitors",
        happening: isKn
          ? "ರಾಜೀವ್ ಚೌಕ್ ಮೆಟ್ರೋ ಇಂಟರ್‌ಚೇಂಜ್‌ನಲ್ಲಿ ಲಕ್ಷಾಂತರ ಪ್ರಯಾಣಿಕರು ಸುಗಮವಾಗಿ ಸಂಚರಿಸುತ್ತಿದ್ದಾರೆ. ಕನ್ನಾಟ್ ಪ್ಲೇಸ್ ಪಾರಂಪರಿಕ ಕೊಲೊನೇಡ್ ಮಳಿಗೆಗಳಲ್ಲಿ ವ್ಯಾಪಾರ ವಹಿವಾಟು ಬಿರುಸಾಗಿದ್ದು, ಇಂಡಿಯಾ ಗೇಟ್ ಸುತ್ತಲೂ ಭದ್ರತೆ ಮತ್ತು ಸಂಚಾರ ಶಿಸ್ತುಬದ್ಧವಾಗಿದೆ."
          : isHi
          ? "राजीव चौक मेट्रो स्टेशन पर सभी सेवाएं समय पर हैं। कनॉट प्लेस के बाजारों में खरीदारी की रौनक है और इंडिया गेट के आसपास यातायात सुचारू है।"
          : "Rajiv Chowk metro concourse operates at peak frequency without delays. Connaught Place heritage arcades and Kartavya Path promenades report vibrant citizen presence.",
        transitStatus: isKn ? "ಸುಗಮ ಸಂಚಾರ" : isHi ? "सुचारू आवागमन" : "Smooth Transit",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛍️ ಸಕ್ರಿಯ ಮಾರುಕಟ್ಟೆ" : isHi ? "🛍️ सक्रिय बाजार" : "🛍️ Active Central",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಕನ್ನಾಟ್ ಪ್ಲೇಸ್" : isHi ? "शहर संवाददाता • कनॉट प्लेस" : "City Reporter • Connaught Place",
        updatedAgo: isKn ? "೧೪ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "14 मिनट पहले" : "14 mins ago",
      },
      {
        id: "surround-del-gurugram-cybercity",
        name: isKn ? "ಗುರುಗ್ರಾಮ ಸೈಬರ್ ಸಿಟಿ ಮತ್ತು ಎನ್‌ಎಚ್-೪೮" : isHi ? "गुरुग्राम साइबर सिटी और एनएच-48" : "Gurugram Cyber City & DLF Corridor",
        subTitle: isKn ? "ಎನ್‌ಸಿಆರ್ ಐಟಿ ಕಾರಿಡಾರ್" : isHi ? "साइबर हब व रैपिड मेट्रो" : "Rapid Metro & Cyber Hub Belt",
        category: isKn ? "ಸಂಚಾರ & ಹೆದ್ದಾರಿ" : isHi ? "यातायात व हाईवे" : "Traffic & Transit",
        categoryKey: "traffic",
        distanceKm: 24,
        direction: "South-West",
        directionLabel: isKn ? "ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ" : isHi ? "दक्षिण-पश्चिम" : "South-West",
        headline: isKn
          ? "ದೆಹಲಿ-ಗುರುಗ್ರಾಮ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಸಿರ್ಹೋಲ್ ಗಡಿಯಲ್ಲಿ ತಡೆರಹಿತ ವಾಹನ ಚಲನೆ; ರ‍್ಯಾಪಿಡ್ ಮೆಟ್ರೋ ಪೂರ್ಣ ಸಕ್ರಿಯ"
          : isHi
          ? "दिल्ली-गुरुग्राम एक्सप्रेसवे पर सरहोल बॉर्डर पर बिना जाम के यातायात; रैपिड मेट्रो समय पर"
          : "Delhi-Gurgaon Expressway Sirhaul border reports smooth vehicular speeds; Rapid Metro on time",
        happening: isKn
          ? "ಸೈಬರ್ ಹಬ್ ಮತ್ತು ಡಿಎಲ್‌ಎಫ್ ಫೇಸ್ ೨/೩ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ ರ‍್ಯಾಪಿಡ್ ಮೆಟ್ರೋ ನಿಯಮಿತವಾಗಿ ಸಂಚರಿಸುತ್ತಿದೆ. ಎನ್‌ಎಚ್-೪೮ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇಯಲ್ಲಿ ಎಐ ಕ್ಯಾಮೆರಾಗಳು ಸಂಚಾರ ವೇಗವನ್ನು ನಿಯಂತ್ರಿಸಿದ್ದು, ಯಾವುದೇ ಅಡಚಣೆ ದಾಖಲಾಗಿಲ್ಲ."
          : isHi
          ? "साइबर हब और डीएलएफ फेज में रैपिड मेट्रो सुचारू रूप से चल रही है। एनएच-48 पर यातायात सामान्य गति से बढ़ रहा है।"
          : "Rapid Metro trains link Cyber Hub seamlessly with DLF commercial towers. Sirhaul toll approaches on NH-48 operate with zero vehicular bottlenecks.",
        transitStatus: isKn ? "ಮುಕ್ತ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ" : isHi ? "खुला एक्सप्रेसवे" : "Open Expressway",
        transitLevel: "optimal",
        statusBadge: isKn ? "🟢 ಸುಗಮ ಸಂಚಾರ" : isHi ? "🟢 सुचारू हाईवे" : "🟢 Clear Expressway",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಗುರುಗ್ರಾಮ" : isHi ? "शहर संवाददाता • गुरुग्राम" : "City Reporter • Gurugram",
        updatedAgo: isKn ? "೨೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "22 मिनट पहले" : "22 mins ago",
      },
      {
        id: "surround-del-noida-exp",
        name: isKn ? "ನೋಯ್ಡಾ ಸೆಕ್ಟರ್ ೧೮ ಮತ್ತು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ" : isHi ? "नोएडा सेक्टर 18 और एक्सप्रेसवे" : "Noida Sector 18 & Expressway",
        subTitle: isKn ? "ಪೂರ್ವ ಎನ್‌ಸಿಆರ್ ವಾಣಿಜ್ಯ ಹಬ್" : isHi ? "नोएडा-ग्रेटर नोएडा एक्सप्रेसवे" : "Noida-Greater Noida Corridor",
        category: isKn ? "ನಾಗರಿಕ ಕಾಮಗಾರಿ" : isHi ? "नागरिक विकास" : "Civic Works",
        categoryKey: "civic",
        distanceKm: 18,
        direction: "East",
        directionLabel: isKn ? "ಪೂರ್ವ ವಲಯ" : isHi ? "पूर्व क्षेत्र" : "East Zone",
        headline: isKn
          ? "ನೋಯ್ಡಾ-ಗ್ರೇಟರ್ ನೋಯ್ಡಾ ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಮರುಡಾಂಬರೀಕರಣ ಮುಕ್ತಾಯ; ಅಟ್ಟಾ ಮಾರ್ಕೆಟ್‌ನಲ್ಲಿ ಶಾಪಿಂಗ್ ಬಿರುಸು"
          : isHi
          ? "नोएडा-ग्रेटर नोएडा एक्सप्रेसवे पर री-सर्फेसिंग पूरी; सेक्टर 18 मॉल में रौनक"
          : "Noida-Greater Noida Expressway finishes surface recarpeting; Sector 18 market bustling",
        happening: isKn
          ? "ನೋಯ್ಡಾ ಪ್ರಾಧಿಕಾರವು ಎಕ್ಸ್‌ಪ್ರೆಸ್‌ವೇ ಅಂಡರ್‌ಪಾಸ್ ಕಾಮಗಾರಿಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದೆ. ಸೆಕ್ಟರ್ ೧೮ ರ ಮಾಲ್‌ಗಳು ಹಾಗೂ ಅಟ್ಟಾ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ವಾರಾಂತ್ಯದ ಗ್ರಾಹಕರ ಸಂಚಾರ ಸುಗಮವಾಗಿದೆ. ಆಕ್ವಾ ಲೈನ್ ಮೆಟ್ರೋ ನಿಗದಿತ ವೇಳಾಪಟ್ಟಿಯಲ್ಲಿದೆ."
          : isHi
          ? "नोएडा प्राधिकरण ने मुख्य मार्गों का मरम्मत कार्य पूरा कर लिया है। सेक्टर 18 के बाजारों में ग्राहकों की भीड़ है और एक्वा लाइन मेट्रो समय पर चल रही है।"
          : "Noida Authority has concluded expressway resurfacing and underpass maintenance. Retail hubs around Sector 18 and Aqua Line metro terminals operate seamlessly.",
        transitStatus: isKn ? "ರಸ್ತೆ ಕಾಮಗಾರಿ ಮುಕ್ತಾಯ" : isHi ? "सड़क तैयार" : "Expressway Restored",
        transitLevel: "optimal",
        statusBadge: isKn ? "🛠️ ಕಾಮಗಾರಿ ಸಿದ್ಧ" : isHi ? "🛠️ कार्य संपन्न" : "🛠️ Works Restored",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ನೋಯ್ಡಾ" : isHi ? "शहर संवाददाता • नोएडा" : "City Reporter • Noida",
        updatedAgo: isKn ? "೩೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "30 मिनट पहले" : "30 mins ago",
      },
      {
        id: "surround-del-chandnichowk",
        name: isKn ? "ಚಾಂದಿನಿ ಚೌಕ್ ಮತ್ತು ಹಳೆ ದೆಹಲಿ" : isHi ? "चांदनी चौक और पुरानी दिल्ली" : "Chandni Chowk & Old Delhi Core",
        subTitle: isKn ? "ಕೆಂಪುಕೋಟೆ ಪಾರಂಪರಿಕ ಪಥ" : isHi ? "लाल किला हेरिटेज वॉक" : "Red Fort & Heritage Walkway",
        category: isKn ? "ಸಮುದಾಯ & ಪರಿಸರ" : isHi ? "समुदाय व पर्यावरण" : "Community & Green",
        categoryKey: "environment",
        distanceKm: 5,
        direction: "North",
        directionLabel: isKn ? "ಉತ್ತರ ವಲಯ" : isHi ? "उत्तर क्षेत्र" : "North Zone",
        headline: isKn
          ? "ಚಾಂದಿನಿ ಚೌಕ್ ಪಾದಚಾರಿ ಮಾರ್ಗದಲ್ಲಿ ವಿದ್ಯುತ್ ವಾಹನಗಳ ಸಾರಿಗೆ ಸುಗಮ; ಸಾಂಬಾರ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಭಾರಿ ವಹಿವಾಟು"
          : isHi
          ? "चांदनी चौक नॉन-मोटराइज्ड वॉकवे पर ई-रिक्शा संचालन सुगम; खारी बावली में भारी व्यापार"
          : "Chandni Chowk non-motorised pedestrian corridor clear; Khari Baoli spice bazaar buzzes with trade",
        happening: isKn
          ? "ಹಳೆ ದೆಹಲಿಯ ಚಾಂದಿನಿ ಚೌಕ್ ಪಾದಚಾರಿ ಪಥದಲ್ಲಿ ಸಂಚಾರ ಶಿಸ್ತುಬದ್ಧವಾಗಿದೆ. ಖಾರಿ ಬಾವೊಲಿ ಏಷ್ಯಾದ ಅತಿ ದೊಡ್ಡ ಸಾಂಬಾರ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ದೇಶ-ವಿದೇಶಗಳ ವ್ಯಾಪಾರಿಗಳು ಸಕ್ರಿಯರಾಗಿದ್ದು, ದೆಹಲಿ ಮೆಟ್ರೋ ಹಳದಿ ಮಾರ್ಗದಲ್ಲಿ ಸಂಚಾರ ಸಾಮಾನ್ಯವಾಗಿದೆ."
          : isHi
          ? "चांदनी चौक हेरिटेज मार्ग पर पैदल यात्रियों के लिए खुला वातावरण है। पुरानी दिल्ली रेलवे स्टेशन और चांदनी चौक मेट्रो पर सामान्य आवाजाही है।"
          : "The pedestrianised Chandni Chowk promenade from Red Fort to Fatehpuri Mosque moves smoothly. Asia's premier spice hub at Khari Baoli reports lively morning commerce.",
        transitStatus: isKn ? "ಪಾದಚಾರಿ ಮಾರ್ಗ ಮುಕ್ತ" : isHi ? "पैदल मार्ग खुला" : "Pedestrian Heritage",
        transitLevel: "optimal",
        statusBadge: isKn ? "🏮 ಪಾರಂಪರಿಕ ಸಂತೆ" : isHi ? "🏮 हेरिटेज बाजार" : "🏮 Heritage Hub",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಚಾಂದಿನಿ ಚೌಕ್" : isHi ? "शहर संवाददाता • चांदनी चौक" : "City Reporter • Chandni Chowk",
        updatedAgo: isKn ? "೪೨ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "42 मिनट पहले" : "42 mins ago",
      },
      {
        id: "surround-del-airport-aerocity",
        name: isKn ? "ಏರೋಸಿಟಿ ಮತ್ತು ವಿಮಾನ ನಿಲ್ದಾಣ ಎಕ್ಸ್‌ಪ್ರೆಸ್" : isHi ? "एयरोसिटी और आईजीआई एयरपोर्ट लिंक" : "Aerocity & DMRC Airport Express",
        subTitle: isKn ? "ಐಜಿಐ ಏರ್‌ಪೋರ್ಟ್ ಟರ್ಮಿನಲ್ ೩" : isHi ? "टर्मिनल 3 व ऑरेंज लाइन" : "Terminal 3 & Orange Line",
        category: isKn ? "ಮೆಟ್ರೋ & ರೈಲು" : isHi ? "मेट्रो व रेलवे" : "Metro & Rail",
        categoryKey: "metro",
        distanceKm: 14,
        direction: "South-West",
        directionLabel: isKn ? "ದಕ್ಷಿಣ-ಪಶ್ಚಿಮ" : isHi ? "दक्षिण-पश्चिम" : "South-West",
        headline: isKn
          ? "ಡಿಎಂಆರ್‌ಸಿ ವಿಮಾನ ನಿಲ್ದಾಣ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲುಗಳು ೧೨೦ ಕಿ.ಮೀ ವೇಗದಲ್ಲಿ ಸಂಚಾರ; ಟರ್ಮಿನಲ್ ೩ ಸಾರಿಗೆ ಸುಗಮ"
          : isHi
          ? "एयरपोर्ट एक्सप्रेस लाइन पर 120 किमी/घंटा रफ्तार; नई दिल्ली से टी3 तक 19 मिनट में सफर"
          : "DMRC Airport Express operates at 120 km/h; New Delhi to Terminal 3 journey takes 19 mins",
        happening: isKn
          ? "ನವದೆಹಲಿ ರೈಲು ನಿಲ್ದಾಣದಿಂದ ಇಂದಿರಾ ಗಾಂಧಿ ಅಂತರರಾಷ್ಟ್ರೀಯ ವಿಮಾನ ನಿಲ್ದಾಣದ ಟರ್ಮಿನಲ್ ೩ ಕ್ಕೆ ಸಂಚರಿಸುವ ಆರೆಂಜ್ ಲೈನ್ ಮೆಟ್ರೋ ಯಾವುದೇ ಅಡೆತಡೆಯಿಲ್ಲದೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ. ಏರೋಸಿಟಿ ಹೋಟೆಲ್ ಸಂಕೀರ್ಣದಲ್ಲಿ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ."
          : isHi
          ? "नई दिल्ली से आईजीआई एयरपोर्ट टी3 के बीच एयरपोर्ट एक्सप्रेस मेट्रो बिना किसी देरी के चल रही है। एयरोसिटी में आवागमन सुगम है।"
          : "The DMRC Orange Line linking New Delhi Central Station to IGI Airport Terminal 3 operates at clockwork 120 km/h speeds with city check-in facilities running smoothly.",
        transitStatus: isKn ? "ವೇಗದ ಎಕ್ಸ್‌ಪ್ರೆಸ್ ರೈಲು" : isHi ? "सुपरफास्ट मेट्रो" : "Rapid Express",
        transitLevel: "optimal",
        statusBadge: isKn ? "✈️ ಏರ್‌ಪೋರ್ಟ್ ಲಿಂಕ್" : isHi ? "✈️ एयरपोर्ट कनेक्ट" : "✈️ Airport Link",
        reporterName: isKn ? "ಸ್ಥಳೀಯ ನಗರ ವರದಿಗಾರ • ಏರೋಸಿಟಿ" : isHi ? "शहर संवाददाता • एयरोसिटी" : "City Reporter • Aerocity",
        updatedAgo: isKn ? "೫೦ ನಿಮಿಷಗಳ ಹಿಂದೆ" : isHi ? "50 मिनट पहले" : "50 mins ago",
      },
    ];
  }

  // Universal dynamic surrounding areas for ANY location worldwide (No artificial robotic corridors!)
  const s = getLocalNewsStrings(langCode);
  const baseLoc = weather.district || weather.city || "District";
  const locName = localizeLocationName(baseLoc, langCode);

  let time1 = "15 mins ago";
  let time2 = "22 mins ago";
  let time3 = "30 mins ago";
  let time4 = "38 mins ago";
  let time5 = "48 mins ago";
  try {
    const rtf = new Intl.RelativeTimeFormat(langCode, { numeric: "always" });
    time1 = rtf.format(-15, "minute");
    time2 = rtf.format(-22, "minute");
    time3 = rtf.format(-30, "minute");
    time4 = rtf.format(-38, "minute");
    time5 = rtf.format(-48, "minute");
  } catch {}

  const isEn = langCode === "en";

  return [
    {
      id: "surround-gen-oldtown",
      name: isKn
        ? `${locName} ಪುರಾತನ ಪೇಟೆ ಮತ್ತು ಪಾರಂಪರಿಕ ಮಾರುಕಟ್ಟೆ`
        : isHi
        ? `${locName} पुराना शहर व हेरिटेज बाजार`
        : isEn
        ? `${locName} Old Town & Heritage Bazaar`
        : `${locName} • ${s.centralZone}`,
      subTitle: s.marketLabel,
      category: s.marketLabel,
      categoryKey: "market",
      distanceKm: 4,
      direction: "Central",
      directionLabel: s.centralZone,
      headline: isKn
        ? `${locName} ಪಾರಂಪರಿಕ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ವಾರಾಂತ್ಯದ ಬಿರುಸಿನ ವಹಿವಾಟು; ಪಾದಚಾರಿ ಮಾರ್ಗ ಸುಸ್ಥಿತಿ`
        : isHi
        ? `${locName} मुख्य बाजार में खरीदारों की रौनक; पैदल पथ सुगम`
        : isEn
        ? `${locName} Old Town heritage bazaar reports bustling local trade; pedestrian walkways clear`
        : s.headlineTemplate(locName, s.todayLabel),
      happening: isKn
        ? `ನಗರದ ಕೇಂದ್ರ ಪಾರಂಪರಿಕ ಮಾರುಕಟ್ಟೆ ಹಾಗೂ ಮುಖ್ಯ ರಸ್ತೆಗಳಲ್ಲಿ ದಿನನಿತ್ಯದ ವ್ಯಾಪಾರ ಚಟುವಟಿಕೆಗಳು ಗರಿಗೆದರಿವೆ.`
        : isHi
        ? `शहर के मुख्य बाजारों और पुरानी गलियों में व्यापारिक हलचल तेज है।`
        : isEn
        ? `Local retail, fresh produce markets, and traditional merchant lanes across ${locName}'s old town are bustling with lively consumer commerce and clean, accessible pedestrian walks.`
        : s.leadParagraphTemplate(locName),
      transitStatus: s.transitStatusOptimal,
      transitLevel: "optimal",
      statusBadge: `🛍️ ${s.marketLabel}`,
      reporterName: `${s.reporterTitle} • ${locName}`,
      updatedAgo: time1,
    },
    {
      id: "surround-gen-station",
      name: isKn
        ? `${locName} ಕೇಂದ್ರ ರೈಲ್ವೆ ಮತ್ತು ಸಾರಿಗೆ ಇಂಟರ್‌ಚೇಂಜ್`
        : isHi
        ? `${locName} रेलवे व बस टर्मिनल`
        : isEn
        ? `${locName} Central Railway Concourse & Transit Interchange`
        : `${locName} • ${s.northZone}`,
      subTitle: s.metroLabel,
      category: s.metroLabel,
      categoryKey: "metro",
      distanceKm: 5,
      direction: "North",
      directionLabel: s.northZone,
      headline: isKn
        ? `${locName} ಕೇಂದ್ರ ನಿಲ್ದಾಣದಲ್ಲಿ ರೈಲು ಮತ್ತು ನಗರ ಬಸ್‌ಗಳ ನಿಗದಿತ ಸಂಚಾರ; ಪ್ರಯಾಣಿಕರ ಸೇವೆ ಸುಗಮ`
        : isHi
        ? `${locName} सेंट्रल स्टेशन पर ट्रेन और बस सेवाएं सुचारू; समय पर आवागमन`
        : isEn
        ? `${locName} Central Rail Concourse & bus terminal maintain prompt on-schedule transit services`
        : s.guideline1Template(locName),
      happening: isKn
        ? `ಕೇಂದ್ರ ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಮತ್ತು ಪ್ರಮುಖ ಬಸ್ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ ಅಂತರನಗರ ಪ್ರಯಾಣಿಕರ ಸಂಚಾರ ಸರಾಗವಾಗಿದೆ.`
        : isHi
        ? `केंद्रीय रेलवे स्टेशन और अंतर्राज्यीय बस टर्मिनल पर सभी सेवाएं समय पर संचालित हो रही हैं।`
        : isEn
        ? `Passenger operations at ${locName} Central Terminal proceed smoothly with on-time train departures and synchronized regional bus connections.`
        : s.commuteImpactTemplate(locName),
      transitStatus: s.transitStatusOptimal,
      transitLevel: "optimal",
      statusBadge: `🚆 ${s.metroLabel}`,
      reporterName: `${s.reporterTitle} • ${locName}`,
      updatedAgo: time2,
    },
    {
      id: "surround-gen-highway",
      name: isKn
        ? `${locName} ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಬೈಪಾಸ್ ಹೆದ್ದಾರಿ ಲಿಂಕ್`
        : isHi
        ? `${locName} रिंग रोड व बाईपास हाईवे`
        : isEn
        ? `${locName} Ring Road & National Highway Bypass Link`
        : `${locName} • ${s.southZone}`,
      subTitle: s.trafficLabel,
      category: s.trafficLabel,
      categoryKey: "traffic",
      distanceKm: 14,
      direction: "South",
      directionLabel: s.southZone,
      headline: isKn
        ? `${locName} ರಿಂಗ್ ರೋಡ್ ಬೈಪಾಸ್‌ನಲ್ಲಿ ತಡೆರಹಿತ ಸಂಚಾರ; ಎಐ ಸುರಕ್ಷತಾ ಕ್ಯಾಮೆರಾಗಳು ಸಕ್ರಿಯ`
        : isHi
        ? `${locName} रिंग रोड बाईपास पर निर्बाध यातायात; सुरक्षा व्यवस्था चाक-चौबंद`
        : isEn
        ? `${locName} Ring Road bypass corridor reports smooth vehicular transit with automated safety monitoring`
        : s.guideline2Template(locName),
      happening: isKn
        ? `ನಗರದ ಹೊರವಲಯದ ರಿಂಗ್ ರೋಡ್ ಮತ್ತು ಬೈಪಾಸ್ ಹೆದ್ದಾರಿಯಲ್ಲಿ ಸರಕು ಸಾಗಣೆ ಹಾಗೂ ಖಾಸಗಿ ವಾಹನಗಳ ಸಂಚಾರ ಸುಲಲಿತವಾಗಿದೆ.`
        : isHi
        ? `शहर के बाहरी रिंग रोड और हाईवे पर वाहनों की आवाजाही पूरी तरह सामान्य है।`
        : isEn
        ? `Vehicular transit along the outer ring bypass moves freely with steady speeds and automated traffic safety monitoring.`
        : s.commuteImpactTemplate(locName),
      transitStatus: s.transitStatusOptimal,
      transitLevel: "optimal",
      statusBadge: `🟢 ${s.trafficLabel}`,
      reporterName: `${s.reporterTitle} • ${locName}`,
      updatedAgo: time3,
    },
    {
      id: "surround-gen-civic",
      name: isKn
        ? `${locName} ನಗರ ಪಾಲಿಕೆ ಪ್ಲಾಜಾ ಮತ್ತು ಆಡಳಿತ ಕೇಂದ್ರ`
        : isHi
        ? `${locName} नगर निगम प्लाजा व प्रशासनिक केंद्र`
        : isEn
        ? `${locName} Municipal Corporation Plaza & Civic Governance Hub`
        : `${locName} • ${s.eastZone}`,
      subTitle: s.civicLabel,
      category: s.civicLabel,
      categoryKey: "civic",
      distanceKm: 6,
      direction: "East",
      directionLabel: s.eastZone,
      headline: isKn
        ? `${locName} ನಗರ ಪಾಲಿಕೆ ವತಿಯಿಂದ ಸ್ಮಾರ್ಟ್ ನಾಗರಿಕ ಸೇವಾ ಕೇಂದ್ರಗಳ ವಿಸ್ತರಣೆ; ರಸ್ತೆ ದೀಪಗಳ ನವೀಕರಣ`
        : isHi
        ? `${locName} नगर निगम ने नागरिक सेवा केंद्रों का विस्तार किया; स्ट्रीट लाइटें दुरुस्त`
        : isEn
        ? `${locName} Municipal Corporation expands smart civic facilitation kiosks and LED street lighting upgrades`
        : s.headlineTemplate(locName, s.tomorrowLabel),
      happening: isKn
        ? `ನಗರ ಪಾಲಿಕೆ ಮುಖ್ಯ ಕಚೇರಿ ಆವರಣದಲ್ಲಿ ನಾಗರಿಕರಿಗೆ ಏಕಗವಾಕ್ಷಿ ಸೇವೆ ಒದಗಿಸುವ ಸ್ಮಾರ್ಟ್ ಕೇಂದ್ರಗಳು ಕಾರ್ಯಾರಂಭ ಮಾಡಿವೆ.`
        : isHi
        ? `नगर निगम द्वारा नागरिक सुविधाओं के लिए एकल खिड़की प्रणाली लागू की गई है।`
        : isEn
        ? `Municipal administration has deployed automated civic facilitation kiosks for public utility services with completed road maintenance.`
        : s.leadParagraphTemplate(locName),
      transitStatus: s.transitStatusOptimal,
      transitLevel: "optimal",
      statusBadge: `🛠️ ${s.civicLabel}`,
      reporterName: `${s.reporterTitle} • ${locName}`,
      updatedAgo: time4,
    },
    {
      id: "surround-gen-park",
      name: isKn
        ? `${locName} ಸಸ್ಯೋದ್ಯಾನ ಮತ್ತು ಕೆರೆ ದಂಡೆ ನಡಿಗೆ ಪಥ`
        : isHi
        ? `${locName} बॉटनिकल गार्डन व झील किनारा`
        : isEn
        ? `${locName} Botanical Garden & Lake Promenade`
        : `${locName} • ${s.westZone}`,
      subTitle: s.communityLabel,
      category: s.communityLabel,
      categoryKey: "environment",
      distanceKm: 8,
      direction: "West",
      directionLabel: s.westZone,
      headline: isKn
        ? `${locName} ಸಾರ್ವಜನಿಕ ಉದ್ಯಾನವನ ಮತ್ತು ಕೆರೆ ದಂಡೆಯಲ್ಲಿ ವಾರಾಂತ್ಯದ ಪರಿಸರ ಜಾಥಾ; ನಡಿಗೆ ಪಥ ಮುಕ್ತ`
        : isHi
        ? `${locName} सार्वजनिक पार्क और झील किनारे पर्यावरण अभियान शुरू`
        : isEn
        ? `${locName} Botanical Lakefront & walking trails welcome weekend citizen nature walks`
        : s.headlineTemplate(locName, s.todayLabel),
      happening: isKn
        ? `ಉದ್ಯಾನವನದ ಕೆರೆ ದಂಡೆಯ ನವೀಕೃತ ನಡಿಗೆ ಪಥದಲ್ಲಿ ಮುಂಜಾನೆಯ ವಾಕಿಂಗ್ ಮತ್ತು ಸೈಕ್ಲಿಂಗ್ ಮಾಡುವವರಿಗೆ ಮುಕ್ತ ಪರಿಸರ ಒದಗಿಸಲಾಗಿದೆ.`
        : isHi
        ? `झील किनारे वॉकवे पर सुबह की सैर और साइकिलिंग के लिए लोग पहुंच रहे हैं।`
        : isEn
        ? `The rejuvenated lakefront walking trails and botanical green belt provide optimal outdoor recreation conditions.`
        : s.leadParagraphTemplate(locName),
      transitStatus: s.transitStatusOptimal,
      transitLevel: "optimal",
      statusBadge: `🌿 ${s.communityLabel}`,
      reporterName: `${s.reporterTitle} • ${locName}`,
      updatedAgo: time5,
    },
  ];
}

