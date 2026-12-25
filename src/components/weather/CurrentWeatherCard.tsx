import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, ArrowUp, ArrowDown, MapPin, RefreshCw, Users, CheckCircle2, Radio } from "lucide-react";
import type { CurrentWeather } from "../../../convex/weather/types";
import { WeatherIcon } from "./WeatherIcon";
import { useLanguage } from "../../context/LanguageContext";
import { formatLocalizedNumber, translateCondition, localizeLocationName, formatLocalizedDate, formatLocalizedTime, type TranslationKey } from "../../services/i18n";
import { resolveAqiConfig, type AqiStandard } from "../../services/aqiService";

interface CurrentWeatherCardProps {
  weather: CurrentWeather;
  formatTemp: (celsius: number) => string;
  isPinned: boolean;
  onTogglePin: () => void;
  onRefresh?: () => void;
  isSimulated?: boolean;
  onOpenReportModal?: () => void;
  isCalibrated?: boolean;
  stationCode?: string;
  crowdVerifiedCount?: number;
  onOpenNewsReport?: () => void;
}

function cleanFullAddress(addr: string, lang: string): string {
  if (!addr) return "";
  const parts = addr.split(",").map((p) => p.trim()).filter(Boolean);
  const deduped: string[] = [];
  for (const part of parts) {
    const loc = localizeLocationName(part, lang);
    if (!deduped.some((d) => d.toLowerCase() === loc.toLowerCase())) {
      deduped.push(loc);
    }
  }
  return deduped.join(", ");
}

export const CurrentWeatherCard: React.FC<CurrentWeatherCardProps> = ({
  weather,
  formatTemp,
  isPinned,
  onTogglePin,
  onRefresh,
  isSimulated = false,
  onOpenReportModal,
  isCalibrated = false,
  stationCode,
  crowdVerifiedCount,
  onOpenNewsReport,
}) => {
  const { currentLang, currentMeta, t } = useLanguage();

  const currentDate = formatLocalizedDate(new Date(weather.timestamp), currentLang, currentMeta.bcp47);
  const currentTime = formatLocalizedTime(new Date(weather.timestamp), currentLang, currentMeta.bcp47);

  const translatedCondition = translateCondition(weather.condition, currentLang);
  const translatedDesc = translateCondition(weather.description, currentLang);

  // Guard against inverted Country/City where country name was saved as city
  const isCoordinatesInIndia = weather.lat >= 6 && weather.lat <= 38 && weather.lon >= 68 && weather.lon <= 98;
  const isCityCountryName =
    (weather.city &&
      (weather.city.trim().toLowerCase() === "united states" ||
        weather.city.trim().toLowerCase() === "india" ||
        (weather.country && weather.city.trim().toLowerCase() === weather.country.trim().toLowerCase()))) ||
    (isCoordinatesInIndia && (weather.city || "").toLowerCase().includes("united states"));

  let effectiveCityName = weather.city;
  if (isCityCountryName) {
    if (weather.district) effectiveCityName = weather.district;
    else if (weather.county) effectiveCityName = weather.county;
    else if (isCoordinatesInIndia) effectiveCityName = "Bengaluru";
    else if (weather.state) effectiveCityName = weather.state;
  }

  const effectiveCountry = isCoordinatesInIndia ? "India" : weather.country;

  // Localized location names
  const localizedCity = localizeLocationName(effectiveCityName, currentLang);
  const localizedDistrict = weather.district && weather.district.toLowerCase() !== effectiveCityName.toLowerCase()
    ? localizeLocationName(weather.district, currentLang)
    : "";
  const localizedCounty = weather.county && weather.county.toLowerCase() !== effectiveCityName.toLowerCase() && weather.county.toLowerCase() !== (weather.district || "").toLowerCase()
    ? localizeLocationName(weather.county, currentLang)
    : "";
  const localizedState = weather.state && weather.state.toLowerCase() !== effectiveCityName.toLowerCase()
    ? localizeLocationName(weather.state, currentLang)
    : "";
  const localizedCountry = effectiveCountry && effectiveCountry.toLowerCase() !== effectiveCityName.toLowerCase() && effectiveCountry.toLowerCase() !== (weather.state || "").toLowerCase()
    ? localizeLocationName(effectiveCountry, currentLang)
    : "";

  const isIndia =
    (weather.country || "").toLowerCase().includes("india") ||
    (weather.city || "").toLowerCase().includes("bangalore") ||
    (weather.city || "").toLowerCase().includes("bengaluru") ||
    currentLang === "kn" ||
    (weather.lat >= 6 && weather.lat <= 38 && weather.lon >= 68 && weather.lon <= 98);

  const [standard, setStandard] = useState<AqiStandard>(() => {
    try {
      const saved = localStorage.getItem("aetheria_aqi_standard");
      if (saved === "cpcb" || saved === "us_epa" || saved === "european") return saved;
    } catch {}
    return isIndia ? "cpcb" : "us_epa";
  });

  useEffect(() => {
    const handleSync = (e: any) => {
      if (e.detail && (e.detail === "cpcb" || e.detail === "us_epa" || e.detail === "european")) {
        setStandard(e.detail);
      }
    };
    window.addEventListener("aqi-standard-change", handleSync);
    return () => window.removeEventListener("aqi-standard-change", handleSync);
  }, []);

  const [liveAqi, setLiveAqi] = useState<any>(weather.airQuality);

  useEffect(() => {
    setLiveAqi(weather.airQuality);
  }, [weather.airQuality]);

  useEffect(() => {
    const handleLiveAqi = (e: any) => {
      if (e.detail) setLiveAqi(e.detail);
    };
    window.addEventListener("aetheria:live-aqi-update", handleLiveAqi);
    return () => window.removeEventListener("aetheria:live-aqi-update", handleLiveAqi);
  }, []);

  const aqiConfig = resolveAqiConfig(liveAqi || weather.airQuality, standard);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className="glass-panel rounded-3xl p-6 md:p-8 relative overflow-hidden backdrop-blur-xl border border-white/10"
    >
      {/* Top Header: Location, Action Buttons, Date & Time */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 relative z-10">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
            <MapPin size={20} className="text-sky-400 shrink-0" />
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white m-0">
              {localizedCity}
            </h1>
            {localizedDistrict && localizedDistrict !== localizedCity && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 font-medium whitespace-nowrap">
                {localizedDistrict}
              </span>
            )}
            {localizedCounty && localizedCounty !== localizedCity && localizedCounty !== localizedDistrict && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 font-medium whitespace-nowrap">
                {localizedCounty}
              </span>
            )}
            {weather.postcode && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-medium whitespace-nowrap">
                {formatLocalizedNumber(weather.postcode, currentLang)}
              </span>
            )}
            {localizedState && localizedState !== localizedCity && localizedState !== localizedDistrict && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-slate-300 font-medium whitespace-nowrap">
                {localizedState}
              </span>
            )}
            {localizedCountry && localizedCountry !== localizedCity && localizedCountry !== localizedState && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/80 font-medium whitespace-nowrap">
                {localizedCountry}
              </span>
            )}
          </div>
          {weather.fullAddress && weather.fullAddress !== weather.city && (
            <p className="text-xs text-sky-300/80 font-medium mb-1 truncate">
              📍 {cleanFullAddress(weather.fullAddress, currentLang)}
            </p>
          )}
          <p className="text-xs md:text-sm text-slate-400 font-medium flex items-center gap-2 whitespace-nowrap mt-1">
            <span>{currentDate}</span>
            <span className="opacity-40">•</span>
            <span className="text-slate-300 font-mono">{currentTime}</span>
          </p>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-1.5 shrink-0 self-start sm:self-auto">
          {onOpenNewsReport && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onOpenNewsReport}
              title={t("liveNewsReport")}
              className="h-9 w-9 flex items-center justify-center rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 shadow-sm transition-all"
            >
              <Radio size={15} className="text-rose-400 animate-pulse" />
            </motion.button>
          )}

          {onOpenReportModal && (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={onOpenReportModal}
              title={t("reportWeather")}
              className="h-9 px-3 flex items-center gap-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 text-xs font-semibold whitespace-nowrap shadow-sm transition-all"
            >
              <Users size={14} className="shrink-0" />
              <span>{t("reportWeather")}</span>
            </motion.button>
          )}

          {onRefresh && (
            <motion.button
              whileTap={{ rotate: 180 }}
              onClick={onRefresh}
              title={t("refreshWeather")}
              className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-colors border border-white/10"
            >
              <RefreshCw size={15} />
            </motion.button>
          )}

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={onTogglePin}
            title={isPinned ? t("unpinCity") : t("pinCity")}
            className={`h-9 w-9 flex items-center justify-center rounded-xl transition-all border ${
              isPinned
                ? "bg-amber-500/20 text-amber-400 border-amber-500/30"
                : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border-white/10"
            }`}
          >
            {isPinned ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
          </motion.button>
        </div>
      </div>

      {/* Main Temperature Display */}
      <div className="mt-6 mb-4 flex items-center gap-4 flex-wrap relative z-10">
        <motion.div
          key={weather.temp}
          initial={{ scale: 0.95, opacity: 0.8 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-6xl sm:text-7xl lg:text-8xl font-light tracking-tighter text-white font-sans shrink-0"
        >
          {formatTemp(weather.temp)}
        </motion.div>

        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-300">
            <span className="flex items-center text-emerald-400">
              <ArrowUp size={14} className="mr-0.5" />
              {formatTemp(weather.tempMax)}
            </span>
            <span className="text-slate-500">•</span>
            <span className="flex items-center text-sky-400">
              <ArrowDown size={14} className="mr-0.5" />
              {formatTemp(weather.tempMin)}
            </span>
          </div>
          <p className="text-xs text-slate-300 font-medium">
            {t("feelsLike")} <span className="text-white font-semibold">{formatTemp(weather.feelsLike)}</span>
          </p>
        </div>
      </div>

      {/* Weather Condition Box - Placed cleanly beneath temperature exactly as in user image */}
      <div className="mb-5 relative z-10">
        <div className="inline-flex items-center gap-3.5 bg-white/5 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/10 shadow-sm max-w-full">
          <div className="shrink-0 flex items-center justify-center">
            <WeatherIcon condition={weather.condition} iconCode={weather.icon} size={40} />
          </div>
          <div className="min-w-0 pr-2">
            <div className="text-base sm:text-lg font-bold text-white capitalize leading-tight whitespace-nowrap">
              {translatedCondition}
            </div>
            <div className="text-xs text-slate-300 font-medium mt-1 leading-tight whitespace-nowrap">
              {weather.cloudiness !== undefined
                ? `${t("cloudCover")}: ${formatLocalizedNumber(weather.cloudiness, currentLang)}%`
                : (translatedDesc && translatedDesc.trim().toLowerCase() !== translatedCondition.trim().toLowerCase()
                    ? translatedDesc
                    : "")}
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry Strip: AQI Badge, Sensor Calibration, and Crowd Consensus */}
      <div className="flex items-center gap-2.5 flex-wrap mb-4 relative z-10">
        {/* Live Air Quality Index Badge */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            const el = document.getElementById("air-quality-section");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          }}
          className={`flex items-center gap-1.5 text-[11px] px-3 py-1 rounded-full border font-semibold shadow-sm transition-all cursor-pointer whitespace-nowrap ${aqiConfig.badgeBg} ${aqiConfig.border}`}
          title={aqiConfig.standardName}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-xs">🍃</span>
          <span>
            {standard === "cpcb" ? "CPCB" : standard === "us_epa" ? "EPA" : "EAQI"}: {formatLocalizedNumber(aqiConfig.aqi, currentLang)}
          </span>
          <span className="opacity-60">•</span>
          <span>{t(aqiConfig.categoryKey as TranslationKey)}</span>
        </motion.button>

        {isCalibrated && (
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/30 font-medium whitespace-nowrap shadow-sm">
            <CheckCircle2 size={13} className="text-emerald-400 shrink-0" />
            <span>{t("groundTruthCalibrated")}</span>
            {stationCode && (
              <span className="opacity-80 font-mono text-[10px] bg-emerald-500/25 px-1.5 py-0.5 rounded ml-1 whitespace-nowrap">
                {stationCode}
              </span>
            )}
          </div>
        )}

        {crowdVerifiedCount !== undefined && crowdVerifiedCount > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-indigo-300 bg-indigo-500/15 px-3 py-1 rounded-full border border-indigo-500/30 font-medium whitespace-nowrap shadow-sm">
            <Users size={13} className="text-indigo-400 shrink-0" />
            <span>{formatLocalizedNumber(crowdVerifiedCount, currentLang)} {t("verifiedByUsers")}</span>
          </div>
        )}
      </div>

      {/* Bottom status bar */}
      <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400 relative z-10">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />
          <span className="text-slate-300 font-medium">{t("liveSync")}</span>
          {isSimulated && (
            <span className="px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px] font-semibold border border-blue-500/30">
              {t("simulatedMode")}
            </span>
          )}
        </div>
        <div>
          {t("updatedJustNow")}
        </div>
      </div>
    </motion.div>
  );
};
