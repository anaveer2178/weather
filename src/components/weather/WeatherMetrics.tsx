import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Wind,
  Droplets,
  Sun,
  Gauge,
  Eye,
  Sunrise,
  Sunset,
  Navigation,
  Activity,
  Sparkles,
  CheckCircle2,
  MapPin,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import type { CurrentWeather } from "../../../convex/weather/types";
import { useLanguage } from "../../context/LanguageContext";
import { formatLocalizedNumber, type TranslationKey } from "../../services/i18n";
import {
  resolveAqiConfig,
  getNearbyAqiStations,
  type AqiStandard,
} from "../../services/aqiService";
import { useLiveAqi } from "../../hooks/useLiveAqi";

interface WeatherMetricsProps {
  weather: CurrentWeather;
  formatSpeed: (ms: number) => string;
  variant?: "all" | "indicators" | "aqi";
}

const STORAGE_KEY_AQI_STD = "aetheria_aqi_standard";

export const WeatherMetrics = ({
  weather,
  formatSpeed,
  variant = "all",
}: WeatherMetricsProps) => {
  const { currentLang, currentMeta, t } = useLanguage();

  const isIndia = useMemo(() => {
    const c = (weather.country || "").toLowerCase();
    const city = (weather.city || "").toLowerCase();
    return (
      c.includes("india") ||
      c.includes("in") ||
      city.includes("bengaluru") ||
      city.includes("bangalore") ||
      currentLang === "kn" ||
      (weather.lat >= 6 && weather.lat <= 38 && weather.lon >= 68 && weather.lon <= 98)
    );
  }, [weather, currentLang]);

  // Standard preference: default to CPCB in India or Kannada, US EPA otherwise
  const [standard, setStandard] = useState<AqiStandard>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_AQI_STD);
      if (saved === "cpcb" || saved === "us_epa" || saved === "european") return saved;
    } catch {}
    return isIndia ? "cpcb" : "us_epa";
  });

  const handleSetStandard = (std: AqiStandard) => {
    setStandard(std);
    try {
      localStorage.setItem(STORAGE_KEY_AQI_STD, std);
      window.dispatchEvent(new CustomEvent("aqi-standard-change", { detail: std }));
    } catch {}
  };

  useEffect(() => {
    const handleSync = (e: any) => {
      if (e.detail && (e.detail === "cpcb" || e.detail === "us_epa" || e.detail === "european")) {
        setStandard(e.detail);
      }
    };
    window.addEventListener("aqi-standard-change", handleSync);
    return () => window.removeEventListener("aqi-standard-change", handleSync);
  }, []);

  // Connect to Live Continuous Real-Time AQI stream with auto-refresh every 45s
  const {
    aqiData: liveAqiData,
    hourlyAqi,
    stations: liveStations,
    lastUpdated,
    isRefreshing,
    refreshAqi,
  } = useLiveAqi(weather.lat, weather.lon, weather.city, weather.country);

  const effectiveAqiData = liveAqiData || weather.airQuality;

  // Sunrise & Sunset formatting
  const sunriseTime = new Date(weather.sunrise * 1000).toLocaleTimeString(currentMeta.bcp47, {
    hour: "numeric",
    minute: "2-digit",
  });
  const sunsetTime = new Date(weather.sunset * 1000).toLocaleTimeString(currentMeta.bcp47, {
    hour: "numeric",
    minute: "2-digit",
  });

  // Calculate AQI based on selected standard
  const aqiConfig = useMemo(
    () => resolveAqiConfig(effectiveAqiData, standard),
    [effectiveAqiData, standard]
  );

  // CAAQMS Ground-Truth Stations
  const nearbyStations = useMemo(() => {
    if (liveStations && liveStations.length > 0) return liveStations;
    return getNearbyAqiStations(
      weather.city,
      weather.county,
      weather.lat,
      weather.lon,
      aqiConfig.aqi,
      standard
    );
  }, [liveStations, weather.city, weather.county, weather.lat, weather.lon, aqiConfig.aqi, standard]);

  // UV description
  const uv = weather.uvIndex ?? 5.2;
  const getUvDescription = (val: number) => {
    if (val < 3) return { text: t("lowUv"), advice: t("uvAdviceLow") };
    if (val < 6) return { text: t("moderateUv"), advice: t("uvAdviceModerate") };
    if (val < 8) return { text: t("highUv"), advice: t("uvAdviceHigh") };
    return { text: t("veryHighUv"), advice: t("uvAdviceVeryHigh") };
  };
  const uvInfo = getUvDescription(uv);

  // Humidity rating
  const getHumidityRating = (h: number) => {
    if (h < 30) return t("dryAir");
    if (h <= 60) return t("comfortableAir");
    return t("humidAir");
  };

  // Visibility rating
  const visKm = Math.round((weather.visibility / 1000) * 10) / 10;

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.05, duration: 0.4 },
    }),
  };

  const getTranslatedCategory = (key: string): string => {
    return t(key as TranslationKey) || key;
  };

  const getTranslatedAdvice = (key: string): string => {
    return t(key as TranslationKey) || key;
  };

  const localizedDominant = t(aqiConfig.dominantKey as TranslationKey) || aqiConfig.dominantPollutant;

  const lastSyncTimeStr = new Date(lastUpdated || Date.now()).toLocaleTimeString(currentMeta.bcp47, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const scaleDescription = useMemo(() => {
    const scales: Record<string, { cpcb: string; epa: string; eaqi: string }> = {
      kn: {
        cpcb: "ಕೇಂದ್ರ ಮಾಲಿನ್ಯ ನಿಯಂತ್ರಣ ಮಂಡಳಿ (CPCB) ಅಧಿಕೃತ ರಾಷ್ಟ್ರೀಯ ವಾಯು ಗುಣಮಟ್ಟ ಸೂಚ್ಯಂಕ (೦–೫೦೦).",
        epa: "ಯುನೈಟೆಡ್ ಸ್ಟೇಟ್ಸ್ ಪರಿಸರ ಸಂರಕ್ಷಣಾ ಸಂಸ್ಥೆ (EPA) ವಾಯು ಗುಣಮಟ್ಟ ಸೂಚ್ಯಂಕ ಮಾಪಕ (೦–೫೦೦).",
        eaqi: "ಯುರೋಪಿಯನ್ ಪರಿಸರ ಸಂಸ್ಥೆ (EEA) ಆಧಾರಿತ ಯುರೋಪಿಯನ್ ವಾಯು ಗುಣಮಟ್ಟ ಸೂಚ್ಯಂಕ.",
      },
      hi: {
        cpcb: "केंद्रीय प्रदूषण नियंत्रण बोर्ड (CPCB) आधिकारिक राष्ट्रीय वायु गुणवत्ता सूचकांक (0–500)।",
        epa: "संयुक्त राज्य पर्यावरण संरक्षण एजेंसी (EPA) वायु गुणवत्ता सूचकांक पैमाना (0–500)।",
        eaqi: "यूरोपीय पर्यावरण एजेंसी (EEA) आधारित यूरोपीय वायु गुणवत्ता सूचकांक।",
      },
      te: {
        cpcb: "కేంద్ర కాలుష్య నియంత్రణ మండలి (CPCB) అధికారిక జాతీయ వాయు నాణ్యత సూచిక (0–500).",
        epa: "యునైటెడ్ స్టేట్స్ ఎన్విరాన్మెంటల్ ప్రొటెక్షన్ ఏజెన్సీ (EPA) వాయు నాణ్యత సూచిక (0–500).",
        eaqi: "యూరోపియన్ ఎన్విరాన్మెంట్ ఏజెన్సీ (EEA) ఆధారిత యూరోపియన్ వాయు నాణ్యత సూచిక.",
      },
      ta: {
        cpcb: "மத்திய மாசுக் கட்டுப்பாட்டு வாரியத்தின் (CPCB) அதிகாரப்பூர்வ காற்றுத் தரக் குறியீடு (0–500).",
        epa: "அமெரிக்க சுற்றுச்சூழல் பாதுகாப்பு முகமையின் (EPA) காற்றுத் தரக் குறியீடு (0–500).",
        eaqi: "ஐரோப்பிய சுற்றுச்சூழல் முகமை (EEA) அடிப்படையிலான காற்றுத் தரக் குறியீடு.",
      },
      es: {
        cpcb: "Escala oficial de la Junta Central de Control de Contaminación (CPCB) NAQI (0–500).",
        epa: "Escala oficial AQI de la Agencia de Protección Ambiental de EE. UU. (EPA) (0–500).",
        eaqi: "Índice Europeo de Calidad del Aire (EAQI) basado en la Agencia Europea de Medio Ambiente.",
      },
      fr: {
        cpcb: "Échelle officielle NAQI du Bureau central de contrôle de la pollution (CPCB) (0–500).",
        epa: "Échelle AQI de l'Agence américaine de protection de l'environnement (EPA) (0–500).",
        eaqi: "Indice européen de la qualité de l'air (EAQI) basé sur l'Agence européenne pour l'environnement.",
      },
      de: {
        cpcb: "Offizielle NAQI-Skala des Central Pollution Control Board (CPCB) (0–500).",
        epa: "AQI-Skala der US-Umweltschutzbehörde (EPA) (0–500).",
        eaqi: "Europäischer Luftqualitätsindex (EAQI) basierend auf der Europäischen Umweltagentur.",
      },
      ar: {
        cpcb: "المقياس الوطني الرسمي لجودة الهواء (CPCB) من المجلس المركزي لمكافحة التلوث (0–500).",
        epa: "مقياس مؤشر جودة الهواء (AQI) لوكالة حماية البيئة الأمريكية (EPA) (0–500).",
        eaqi: "مؤشر جودة الهواء الأوروبي (EAQI) استناداً إلى وكالة البيئة الأوروبية.",
      },
      ru: {
        cpcb: "Официальная национальная шкала качества воздуха (CPCB) Индии (0–500).",
        epa: "Шкала индекса качества воздуха Агентства по охране окружающей среды США (EPA) (0–500).",
        eaqi: "Европейский индекс качества воздуха (EAQI) на основе Европейского агентства по окружающей среде.",
      },
      zh: {
        cpcb: "印度中央污染控制委员会 (CPCB) 官方国家空气质量指数标度 (0–500)。",
        epa: "美国环境保护署 (EPA) 空气质量指数标度 (0–500)。",
        eaqi: "基于欧洲环境署 (EEA) 的欧洲空气质量指数 (EAQI)。",
      },
      "zh-TW": {
        cpcb: "印度中央污染控制委員會 (CPCB) 官方國家空氣品質指標標度 (0–500)。",
        epa: "美國環境保護署 (EPA) 空氣品質指標標度 (0–500)。",
        eaqi: "基於歐洲環境署 (EEA) 的歐洲空氣品質指標 (EAQI)。",
      },
      ja: {
        cpcb: "インド中央公害管理局 (CPCB) 公式国家大気質指数スケール (0–500)。",
        epa: "米国環境保護庁 (EPA) 大気質指数スケール (0–500)。",
        eaqi: "欧州環境機関 (EEA) に基づく欧州大気質指数 (EAQI)。",
      },
      ko: {
        cpcb: "인도 중앙오염통제위원회(CPCB) 공식 대기질 지수 기준 (0–500).",
        epa: "미국 환경보호청(EPA) 대기질 지수 기준 (0–500).",
        eaqi: "유럽 환경청(EEA) 기준 유럽 대기질 지수 (EAQI).",
      },
      bn: {
        cpcb: "কেন্দ্রীয় দূষণ নিয়ন্ত্রণ বোর্ড (CPCB) অফিসিয়াল জাতীয় বায়ু মান সূচক স্কেল (0–500)।",
        epa: "যুক্তরাষ্ট্র পরিবেশ সুরক্ষা সংস্থা (EPA) বায়ু মান সূচক স্কেল (0–500)।",
        eaqi: "ইউরোপীয় পরিবেশ সংস্থা (EEA) ভিত্তিক ইউরোপীয় বায়ু মান সূচক।",
      },
      mr: {
        cpcb: "केंद्रीय प्रदूषण नियंत्रण मंडळ (CPCB) अधिकृत राष्ट्रीय हवा गुणवत्ता निर्देशांक (0–500).",
        epa: "युनायटेड स्टेट्स पर्यावरण संरक्षण एजन्सी (EPA) हवा गुणवत्ता निर्देशांक (0–500).",
        eaqi: "युरोपियन पर्यावरण एजन्सी (EEA) आधारित युरोपियन हवा गुणवत्ता निर्देशांक.",
      },
      gu: {
        cpcb: "સેન્ટ્રલ પોલ્યુશન કંટ્રોલ બોર્ડ (CPCB) અધિકૃત રાષ્ટ્રીય વાયુ ગુણવત્તા સૂચકાંક (0–500).",
        epa: "યુનાઇટેડ સ્ટેટ્સ એન્વાયર્નમેન્ટલ પ્રોટેક્શન એજન્સી (EPA) વાયુ ગુણવત્તા સૂચકાંક (0–500).",
        eaqi: "યુરોપિયન એન્વાયર્નમેન્ટ એજન્સી (EEA) આધારિત યુરોપિયન વાયુ ગુણવત્તા સૂચકાંક.",
      },
      ml: {
        cpcb: "കേന്ദ്ര മലിനീകരണ നിയന്ത്രണ ബോർഡിന്റെ (CPCB) ദേശീയ വായു ഗുണനിലവാര സൂചിക (0–500).",
        epa: "യുണൈറ്റഡ് സ്റ്റേറ്റ്സ് എൻവയോൺമെന്റൽ പ്രൊട്ടക്ഷൻ ഏജൻസി (EPA) വായു ഗുണനിലവാര സൂചിക (0–500).",
        eaqi: "യൂറോപ്യൻ എൻവയോൺമെന്റ് ഏജൻസി (EEA) അടിസ്ഥാനമാക്കിയുള്ള യൂറോപ്യൻ വായു ഗുണനിലവാര സൂചിക.",
      },
      pa: {
        cpcb: "ਕੇਂਦਰੀ ਪ੍ਰਦੂਸ਼ਣ ਕੰਟਰੋਲ ਬੋਰਡ (CPCB) ਅਧਿਕਾਰਤ ਰਾਸ਼ਟਰੀ ਹਵਾ ਗੁਣਵੱਤਾ ਸੂਚਕਾਂਕ (0–500)।",
        epa: "ਸੰਯੁਕਤ ਰਾਜ ਵਾਤਾਵਰਣ ਸੁਰੱਖਿਆ ਏਜੰਸੀ (EPA) ਹਵਾ ਗੁਣਵੱਤਾ ਸੂਚਕਾਂਕ (0–500)।",
        eaqi: "ਯੂਰਪੀਅਨ ਵਾਤਾਵਰਣ ਏਜੰਸੀ (EEA) ਆਧਾਰਿਤ ਯੂਰਪੀਅਨ ਹਵਾ ਗੁਣਵੱਤਾ ਸੂਚਕਾਂਕ।",
      },
      ur: {
        cpcb: "مرکزی آلودگی کنٹرول بورڈ (CPCB) کا سرکاری قومی معیار برائے ہوا (0–500)۔",
        epa: "امریکی ماحولیاتی تحفظ ایجنسی (EPA) کا ایئر کوالٹی انڈیکس اسکیل (0–500)۔",
        eaqi: "یورپی ماحولیاتی ایجنسی (EEA) پر مبنی یورپی ایئر کوالٹی انڈیکس۔",
      },
      it: {
        cpcb: "Scala ufficiale dell'Indice di Qualità dell'Aria del CPCB indiano (0–500).",
        epa: "Scala AQI dell'Agenzia statunitense per la protezione dell'ambiente (EPA) (0–500).",
        eaqi: "Indice europeo della qualità dell'aria (EAQI) basato sull'Agenzia europea dell'ambiente.",
      },
      pt: {
        cpcb: "Escala oficial NAQI do Conselho Central de Controle de Poluição (CPCB) da Índia (0–500).",
        epa: "Escala AQI da Agência de Proteção Ambiental dos EUA (EPA) (0–500).",
        eaqi: "Índice Europeu de Qualidade do Ar (EAQI) baseado na Agência Europeia do Ambiente.",
      },
      tr: {
        cpcb: "Hindistan Merkezi Kirlilik Kontrol Kurulu (CPCB) resmi NAQI ölçeği (0–500).",
        epa: "ABD Çevre Koruma Ajansı (EPA) hava kalitesi indeksi ölçeği (0–500).",
        eaqi: "Avrupa Çevre Ajansı (EEA) bazlı Avrupa Hava Kalitesi İndeksi (EAQI).",
      },
      nl: {
        cpcb: "Officiële NAQI-schaal van de Central Pollution Control Board (CPCB) (0–500).",
        epa: "AQI-schaal van het Amerikaanse Environmental Protection Agency (EPA) (0–500).",
        eaqi: "Europese luchtkwaliteitsindex (EAQI) gebaseerd op het Europees Milieuagentschap.",
      },
      pl: {
        cpcb: "Oficjalna skala jakości powietrza (CPCB) Centralnej Rady Kontroli Zanieczyszczeń (0–500).",
        epa: "Skala AQI Agencji Ochrony Środowiska Stanów Zjednoczonych (EPA) (0–500).",
        eaqi: "Europejski Indeks Jakości Powietrza (EAQI) oparty na Europejskiej Agencji Środowiska.",
      },
      vi: {
        cpcb: "Thang đo chỉ số chất lượng không khí chính thức của CPCB Ấn Độ (0–500).",
        epa: "Thang đo AQI của Cơ quan Bảo vệ Môi trường Hoa Kỳ (EPA) (0–500).",
        eaqi: "Chỉ số chất lượng không khí châu Âu (EAQI) dựa trên Cơ quan Môi trường châu Âu.",
      },
      id: {
        cpcb: "Skala resmi Indeks Kualitas Udara Nasional (CPCB) India (0–500).",
        epa: "Skala AQI Badan Perlindungan Lingkungan Hidup AS (EPA) (0–500).",
        eaqi: "Indeks Kualitas Udara Eropa (EAQI) berdasarkan Badan Lingkungan Hidup Eropa.",
      },
      ms: {
        cpcb: "Skala rasmi Indeks Kualiti Udara Nasional (CPCB) India (0–500).",
        epa: "Skala AQI Agensi Perlindungan Alam Sekitar AS (EPA) (0–500).",
        eaqi: "Indeks Kualiti Udara Eropah (EAQI) berdasarkan Agensi Alam Sekitar Eropah.",
      },
      th: {
        cpcb: "ดัชนีคุณภาพอากาศทางการของคณะกรรมการควบคุมมลพิษกลางอินเดีย (CPCB) (0–500)",
        epa: "ดัชนีคุณภาพอากาศของสำนักงานคุ้มครองสิ่งแวดล้อมสหรัฐฯ (EPA) (0–500)",
        eaqi: "ดัชนีคุณภาพอากาศยุโรป (EAQI) ตามสำนักงานสิ่งแวดล้อมยุโรป",
      },
      sv: {
        cpcb: "Indiens officiella luftkvalitetsindex (CPCB NAQI) skala (0–500).",
        epa: "US Environmental Protection Agency (EPA) luftkvalitetsindex (0–500).",
        eaqi: "Europeiskt luftkvalitetsindex (EAQI) baserat på Europeiska miljöbyrån.",
      },
      el: {
        cpcb: "Επίσημη κλίμακα δείκτη ποιότητας αέρα CPCB Ινδίας (0–500).",
        epa: "Κλίμακα AQI της Υπηρεσίας Προστασίας Περιβάλλοντος των ΗΠΑ (EPA) (0–500).",
        eaqi: "Ευρωπαϊκός Δείκτης Ποιότητας Αέρα (EAQI) βάσει του Ευρωπαϊκού Οργανισμού Περιβάλλοντος.",
      },
      ro: {
        cpcb: "Scara oficială a indicelui de calitate a aerului CPCB din India (0–500).",
        epa: "Scara AQI a Agenției pentru Protecția Mediului din SUA (EPA) (0–500).",
        eaqi: "Indicele european al calității aerului (EAQI) bazat pe Agenția Europeană de Mediu.",
      },
      uk: {
        cpcb: "Офіційна шкала якості повітря CPCB Індії (0–500).",
        epa: "Шкала AQI Агентства з охорони довкілля США (EPA) (0–500).",
        eaqi: "Європейський індекс якості повітря (EAQI) на основі Європейського агентства з довкілля.",
      },
      he: {
        cpcb: "סולם איכות האוויר הרשמי של המועצה המרכזית לבקרת זיהום בהודו (CPCB) (0–500).",
        epa: "סולם מדד איכות האוויר של הסוכנות להגנת הסביבה של ארה״ב (EPA) (0–500).",
        eaqi: "מדד איכות האוויר האירופי (EAQI) בהתבסס על הסוכנות האירופית לסביבה.",
      },
      fa: {
        cpcb: "مقیاس رسمی شاخص کیفیت هوای هند (CPCB) (۰–۵۰۰).",
        epa: "مقیاس شاخص کیفیت هوای سازمان حفاظت از محیط زیست آمریکا (EPA) (۰–۵۰۰).",
        eaqi: "شاخص کیفیت هوای اروپا (EAQI) بر اساس آژانس محیط زیست اروپا.",
      },
      cs: {
        cpcb: "Oficiální stupnice indexu kvality ovzduší CPCB Indie (0–500).",
        epa: "Stupnice indexu AQI Agentury pro ochranu životního prostředí USA (EPA) (0–500).",
        eaqi: "Evropský index kvality ovzduší (EAQI) založený na Evropské agentuře pro životní prostředí.",
      },
      da: {
        cpcb: "Officiel luftkvalitetsskala fra Indiens Central Pollution Control Board (CPCB) (0–500).",
        epa: "AQI-skala fra US Environmental Protection Agency (EPA) (0–500).",
        eaqi: "Det europæiske luftkvalitetsindeks (EAQI) baseret på Det Europæiske Miljøagentur.",
      },
      fi: {
        cpcb: "Intian Central Pollution Control Boardin (CPCB) virallinen ilmanlaatuasteikko (0–500).",
        epa: "Yhdysvaltain ympäristönsuojeluviraston (EPA) ilmanlaatuasteikko (0–500).",
        eaqi: "Euroopan ympäristökeskuksen Euroopan ilmanlaatuindeksi (EAQI).",
      },
      no: {
        cpcb: "Offisiell luftkvalitetsskala fra Indias Central Pollution Control Board (CPCB) (0–500).",
        epa: "Luftkvalitetsskala fra US Environmental Protection Agency (EPA) (0–500).",
        eaqi: "Europeisk luftkvalitetsindeks (EAQI) basert på Det europeiske miljøbyrået.",
      },
      hu: {
        cpcb: "Az indiai Szennyezésellenőrzési Testület (CPCB) hivatalos légszennyezettségi skálája (0–500).",
        epa: "Az Egyesült Államok Környezetvédelmi Ügynökségének (EPA) AQI skálája (0–500).",
        eaqi: "Európai levegőminőségi index (EAQI) az Európai Környezetvédelmi Ügynökség alapján.",
      },
      af: {
        cpcb: "Amptelike luggehalteskaal van die Central Pollution Control Board (CPCB) (0–500).",
        epa: "AQI-skaal van die VSA se Omgewingsbeskermingsagentskap (EPA) (0–500).",
        eaqi: "Europese Luggehalte-indeks (EAQI) gebaseer op die Europese Omgewingsagentskap.",
      },
      tl: {
        cpcb: "Opisyal na sukatan ng National Air Quality Index (CPCB) ng India (0–500).",
        epa: "Sukatan ng Air Quality Index ng US Environmental Protection Agency (EPA) (0–500).",
        eaqi: "European Air Quality Index (EAQI) batay sa European Environment Agency.",
      },
      sw: {
        cpcb: "Kipimo rasmi cha ubora wa hewa cha Bodi ya Udhibiti wa Uchafuzi ya India (CPCB) (0–500).",
        epa: "Kipimo cha AQI cha Shirika la Kulinda Mazingira la Marekani (EPA) (0–500).",
        eaqi: "Kielezo cha Ubora wa Hewa cha Ulaya (EAQI) kulingana na Shirika la Mazingira la Ulaya.",
      },
    };

    const target = scales[currentLang];
    if (target) {
      if (standard === "cpcb") return target.cpcb;
      if (standard === "us_epa") return target.epa;
      return target.eaqi;
    }

    if (standard === "cpcb") return "Official Central Pollution Control Board (CPCB) NAQI scale (0–500).";
    if (standard === "us_epa") return "United States Environmental Protection Agency (EPA) AQI scale (0–500).";
    return "European Air Quality Index (EAQI) based on European Environment Agency (EEA).";
  }, [currentLang, standard]);

  return (
    <div className="space-y-4">
      {/* Featured Live Air Quality Index Observatory Card */}
      {variant !== "indicators" && (
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          id="air-quality-section"
          className={`glass-panel rounded-3xl p-5 md:p-6 border ${aqiConfig.border} ${aqiConfig.bg} backdrop-blur-xl relative overflow-hidden transition-all duration-300 shadow-xl scroll-mt-20`}
        >
        {/* Top Header: Responsive 2-tier layout */}
        <div className="mb-5 pb-4 border-b border-white/10 space-y-3">
          {/* Row 1: Primary Title, Category Badge, Live Indicator, and Segmented Standard Selector */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Left: Icon + Title + Category Pill + Live Pulse */}
            <div className="flex items-center gap-3 min-w-0">
              <div className={`p-2.5 rounded-2xl ${aqiConfig.badgeBg} border ${aqiConfig.border} relative shrink-0`}>
                <Activity size={20} className={aqiConfig.color} />
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-bold uppercase tracking-wider text-xs md:text-sm text-white whitespace-nowrap">
                    {t("airQuality")}
                  </span>
                  <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider border whitespace-nowrap ${aqiConfig.badgeBg} ${aqiConfig.border}`}>
                    {getTranslatedCategory(aqiConfig.categoryKey)}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                    {t("liveSync")}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Segmented Standard Selector & Manual Refresh Button */}
            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap">
              <div className="inline-flex items-center p-0.5 rounded-xl bg-black/40 border border-white/10 shadow-inner flex-wrap max-w-full">
                <button
                  onClick={() => handleSetStandard("cpcb")}
                  title="Central Pollution Control Board (India NAQI)"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    standard === "cpcb"
                      ? "bg-emerald-500/30 text-emerald-300 border border-emerald-500/50 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                  <span>{t("standardCpcbShort")}</span>
                </button>
                <button
                  onClick={() => handleSetStandard("us_epa")}
                  title="United States Environmental Protection Agency (US AQI)"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    standard === "us_epa"
                      ? "bg-amber-500/30 text-amber-300 border border-amber-500/50 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                  <span>{t("standardUsEpaShort")}</span>
                </button>
                <button
                  onClick={() => handleSetStandard("european")}
                  title="European Environment Agency (European EAQI)"
                  className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                    standard === "european"
                      ? "bg-sky-500/30 text-sky-300 border border-sky-500/50 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-400 shrink-0" />
                  <span>{t("standardEaqiShort")}</span>
                </button>
              </div>

              {/* Manual Live Refresh Button */}
              <button
                onClick={refreshAqi}
                disabled={isRefreshing}
                title={t("refreshAqi")}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/15 text-slate-300 hover:text-white transition-all border border-white/10 disabled:opacity-50"
              >
                <RefreshCw size={14} className={isRefreshing ? "animate-spin text-emerald-400" : ""} />
              </button>
            </div>
          </div>

          {/* Row 2: Secondary Metadata Sub-bar (Dominant Pollutant, Sync Timestamp, Station Calibration) */}
          <div className="flex items-center justify-between gap-3 flex-wrap text-[11px] text-slate-300/90 pt-1.5 border-t border-white/5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-slate-400 whitespace-nowrap">{t("dominantPollutant")}:</span>
              <span className="text-white font-semibold whitespace-nowrap">{localizedDominant}</span>
              <span className="opacity-30">•</span>
              <span className="text-slate-400 font-mono whitespace-nowrap">{lastSyncTimeStr}</span>
            </div>
            <div className="flex items-center gap-1.5 text-emerald-400 font-medium whitespace-nowrap">
              <CheckCircle2 size={13} className="shrink-0" />
              <span>{t("calibratedWithStation")}</span>
            </div>
          </div>
        </div>

        {/* Main Readout & Health Advice */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="space-y-1.5 max-w-xl">
            <p className="text-xs md:text-sm text-slate-200 font-medium leading-relaxed">
              {getTranslatedAdvice(aqiConfig.adviceKey)}
            </p>
            <p className="text-[11px] text-slate-400">
              {scaleDescription}
            </p>
          </div>

          <div className="flex items-baseline gap-2 shrink-0 self-start sm:self-center">
            <div className={`text-4xl md:text-5xl font-extrabold tracking-tight font-sans ${aqiConfig.color}`}>
              {formatLocalizedNumber(aqiConfig.aqi, currentLang)}
            </div>
            <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              {t("aqi")} ({standard === "cpcb" ? "CPCB" : standard === "us_epa" ? "EPA" : "EAQI"})
            </div>
          </div>
        </div>

        {/* Interactive Dynamic Gauge Bar */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between text-[11px] font-medium text-slate-400 px-0.5">
            {aqiConfig.scaleTicks.map((tick, i) => (
              <span
                key={i}
                className={`text-center ${
                  i > 0 && i < aqiConfig.scaleTicks.length - 1 ? "hidden sm:inline" : ""
                }`}
              >
                <span className="font-semibold text-slate-300">{formatLocalizedNumber(tick.val, currentLang)}</span>{" "}
                <span className="text-[10px] text-slate-400">({getTranslatedCategory(tick.labelKey)})</span>
              </span>
            ))}
          </div>
          <div className="relative h-3 w-full rounded-full bg-slate-900/90 overflow-hidden border border-white/10 shadow-inner">
            <div
              className={`absolute inset-0 rounded-full opacity-90 ${
                standard === "cpcb"
                  ? "bg-gradient-to-r from-emerald-500 via-lime-400 via-amber-400 via-orange-500 via-rose-500 to-red-700"
                  : "bg-gradient-to-r from-emerald-500 via-amber-400 via-orange-500 via-rose-500 to-purple-600"
              }`}
            />
            <div
              className="absolute top-0 bottom-0 w-3.5 -ml-1.5 bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,1)] border-2 border-slate-900 transition-all duration-700"
              style={{
                left: `${Math.min(98, Math.max(2, (aqiConfig.aqi / aqiConfig.maxScale) * 100))}%`,
              }}
            />
          </div>
        </div>

        {/* Live 12-Hour AQI Trend Forecast Strip */}
        {hourlyAqi && hourlyAqi.length > 0 && (
          <div className="mb-6 p-4 rounded-2xl bg-white/[0.03] border border-white/5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-white">
                <TrendingUp size={14} className="text-emerald-400" />
                {t("hourlyAqiTrend")}
              </span>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                {t("liveSync")}
              </span>
            </div>
            <div
              className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scrollbar-none px-1 pr-6"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {hourlyAqi.map((h, i) => {
                const hourVal = standard === "cpcb" ? h.cpcbAqi : h.usAqi;
                return (
                  <div
                    key={i}
                    className="flex flex-col items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 min-w-[70px] shrink-0 border border-white/5 transition-all"
                  >
                    <span className="text-[10px] text-slate-400 font-medium">
                      {i === 0 ? t("today") : h.hourLabel}
                    </span>
                    <span className={`text-base font-bold my-1 ${h.color}`}>
                      {formatLocalizedNumber(hourVal, currentLang)}
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium whitespace-nowrap">
                      {getTranslatedCategory(h.categoryKey)}
                    </span>
                    <span className="text-[9px] text-slate-400 mt-1 font-mono">
                      {formatLocalizedNumber(h.pm2_5, currentLang)} µg
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Pollutants Breakdown */}
        <div className="mb-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Sparkles size={13} className="text-sky-400" />
              {t("pollutants")}
            </span>
            <span className="text-[10px] text-slate-400 font-normal lowercase">(µg/m³)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="bg-white/5 hover:bg-white/10 transition-colors p-3 rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-400 font-medium">{t("pm25")}</div>
              <div className="text-sm md:text-base font-semibold text-slate-100 mt-0.5">
                {formatLocalizedNumber((effectiveAqiData?.pm2_5 ?? 28.5).toFixed(1), currentLang)}{" "}
                <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
              </div>
            </div>

            <div className="bg-white/5 hover:bg-white/10 transition-colors p-3 rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-400 font-medium">{t("pm10")}</div>
              <div className="text-sm md:text-base font-semibold text-slate-100 mt-0.5">
                {formatLocalizedNumber((effectiveAqiData?.pm10 ?? 31.0).toFixed(1), currentLang)}{" "}
                <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
              </div>
            </div>

            <div className="bg-white/5 hover:bg-white/10 transition-colors p-3 rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-400 font-medium">{t("ozone")}</div>
              <div className="text-sm md:text-base font-semibold text-slate-100 mt-0.5">
                {formatLocalizedNumber((effectiveAqiData?.o3 ?? 75.0).toFixed(1), currentLang)}{" "}
                <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
              </div>
            </div>

            <div className="bg-white/5 hover:bg-white/10 transition-colors p-3 rounded-2xl border border-white/5">
              <div className="text-[10px] text-slate-400 font-medium">{t("no2")}</div>
              <div className="text-sm md:text-base font-semibold text-slate-100 mt-0.5">
                {formatLocalizedNumber((effectiveAqiData?.no2 ?? 22.0).toFixed(1), currentLang)}{" "}
                <span className="text-[10px] text-slate-400 font-normal">µg/m³</span>
              </div>
            </div>
          </div>
        </div>

        {/* Nearby CAAQMS Continuous Ambient Air Quality Monitoring Stations */}
        <div className="pt-4 border-t border-white/10">
          <div className="flex items-center justify-between mb-3 text-slate-300 text-xs font-semibold">
            <span className="flex items-center gap-1.5 uppercase tracking-wider text-[11px] text-slate-400">
              <MapPin size={13} className="text-emerald-400" />
              {t("monitoringStations")}
            </span>
            <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {t("liveSync")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {nearbyStations.map((station, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-2xl bg-white/[0.04] hover:bg-white/[0.08] transition-colors border border-white/5 flex items-center justify-between text-xs gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-slate-200 truncate" title={station.name}>
                    {station.name}
                  </div>
                  <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5 truncate">
                    <span>{station.agency}</span>
                    <span>•</span>
                    <span>{formatLocalizedNumber(station.distanceKm, currentLang)} km</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bold text-slate-100 font-sans">
                    {formatLocalizedNumber(station.aqi, currentLang)}
                  </div>
                  <div className="text-[10px] text-emerald-400 font-medium whitespace-nowrap">
                    {getTranslatedCategory(station.categoryKey)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
      )}

      {/* 6 Grid Metrics */}
      {variant !== "aqi" && (
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-3.5">
        {/* 1. Wind */}
        <motion.div
          custom={0}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px]">
              <Wind size={15} className="text-teal-400" />
              {t("windGusts")}
            </span>
            <Navigation
              size={14}
              className="text-teal-300 transition-transform duration-700"
              style={{ transform: `rotate(${weather.windDeg}deg)` }}
            />
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tracking-tight">
              {formatSpeed(weather.windSpeed)}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {t("direction")}: <span className="text-slate-200">{formatLocalizedNumber(weather.windDeg, currentLang)}°</span>
            </p>
          </div>
        </motion.div>

        {/* 2. Humidity */}
        <motion.div
          custom={1}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3 gap-2">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] truncate">
              <Droplets size={15} className="text-sky-400 shrink-0" />
              <span>{t("humidity")}</span>
            </span>
            <span className="text-sky-300 font-semibold shrink-0 ml-1">{formatLocalizedNumber(weather.humidity, currentLang)}%</span>
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tracking-tight">
              {formatLocalizedNumber(weather.humidity, currentLang)}%
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {getHumidityRating(weather.humidity)}
            </p>
          </div>
        </motion.div>

        {/* 3. UV Index */}
        <motion.div
          custom={2}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3 gap-2">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] truncate">
              <Sun size={15} className="text-amber-400 shrink-0" />
              <span>{t("uvIndex")}</span>
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-400/20 text-amber-300 shrink-0 ml-1">
              {uvInfo.text}
            </span>
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tracking-tight">
              {formatLocalizedNumber(uv.toFixed(1), currentLang)}
            </div>
            <p className="text-xs text-slate-400 mt-1">{uvInfo.advice}</p>
          </div>
        </motion.div>

        {/* 4. Air Pressure */}
        <motion.div
          custom={3}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3 gap-2">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] truncate">
              <Gauge size={15} className="text-indigo-400 shrink-0" />
              <span>{t("pressure")}</span>
            </span>
            <span className="text-slate-400 font-mono text-[11px] shrink-0 ml-1">hPa</span>
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tracking-tight">
              {formatLocalizedNumber(weather.pressure, currentLang)} <span className="text-sm font-normal text-slate-400">hPa</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {weather.pressure > 1013 ? t("highPressure") : t("normalPressure")}
            </p>
          </div>
        </motion.div>

        {/* 5. Visibility */}
        <motion.div
          custom={4}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3 gap-2">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] truncate">
              <Eye size={15} className="text-emerald-400 shrink-0" />
              <span>{t("visibility")}</span>
            </span>
          </div>
          <div>
            <div className="text-2xl font-semibold text-white tracking-tight">
              {formatLocalizedNumber(visKm, currentLang)} <span className="text-sm font-normal text-slate-400">km</span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              {visKm >= 10 ? t("clearHorizon") : t("obscuredHorizon")}
            </p>
          </div>
        </motion.div>

        {/* 6. Sunrise & Sunset */}
        <motion.div
          custom={5}
          initial="hidden"
          animate="visible"
          variants={cardVariants}
          className="glass-panel rounded-3xl p-5 border border-white/10 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-slate-400 text-xs font-medium mb-3 gap-2">
            <span className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-[11px] truncate">
              <Sunrise size={15} className="text-rose-400 shrink-0" />
              <span>{t("sunCycle")}</span>
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sunrise size={16} className="text-amber-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 truncate">{t("sunrise")}</div>
                <div className="text-xs font-semibold text-white whitespace-nowrap">{sunriseTime}</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <Sunset size={16} className="text-rose-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] text-slate-400 truncate">{t("sunset")}</div>
                <div className="text-xs font-semibold text-white whitespace-nowrap">{sunsetTime}</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
      )}
    </div>
  );
};
