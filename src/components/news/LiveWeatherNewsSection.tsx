import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Radio,
  Search,
  ExternalLink,
  Flame,
  Snowflake,
  Compass,
  MapPin,
  ArrowLeft,
  ShieldAlert,
  Wind,
} from "lucide-react";
import type { CurrentWeather, DailyForecastItem } from "../../../convex/weather/types";
import {
  getLocalizedNewsArticles,
  type WeatherNewsArticle,
} from "../../services/weatherNewsService";
import { WeatherArticleModal } from "./WeatherArticleModal";
import { LocalNewsReporterDesk } from "./LocalNewsReporterDesk";
import { SurroundingAreasDesk } from "./SurroundingAreasDesk";
import { useLanguage } from "../../context/LanguageContext";
import { formatLocalizedTimeAgo, getSeverityLabel, localizeLocationName } from "../../services/i18n";

interface LiveWeatherNewsSectionProps {
  weather: CurrentWeather;
  daily?: DailyForecastItem[];
  unit: "metric" | "imperial";
  pinnedCities?: { id: string; name: string; country: string; lat: number; lon: number; county?: string; state?: string }[];
  onSelectCity?: (loc: { lat: number; lon: number; name: string; country: string; county?: string; state?: string }) => void;
  onBackToForecast?: () => void;
  onOpenReportModal?: () => void;
}

export const LiveWeatherNewsSection: React.FC<LiveWeatherNewsSectionProps> = ({
  weather,
  daily,
  unit,
  pinnedCities,
  onSelectCity,
  onBackToForecast,
  onOpenReportModal,
}) => {
  const { currentLang, t } = useLanguage();

  const locationDisplayName = useMemo(
    () => localizeLocationName(weather.district || weather.city || weather.county || "Local Area", currentLang),
    [weather.district, weather.city, weather.county, currentLang]
  );

  const [selectedArticle, setSelectedArticle] = useState<WeatherNewsArticle | null>(null);
  const [newsFilter, setNewsFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Location-specific, genuine weather news articles
  const localizedArticles = useMemo(
    () => getLocalizedNewsArticles(currentLang, weather, unit),
    [currentLang, weather, unit]
  );

  const filteredNews = localizedArticles.filter((item) => {
    const matchesCategory = newsFilter === "all" || item.category === newsFilter;
    const matchesSearch =
      !searchQuery ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.region.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Top Location Bar: Quick Location Switcher for Live News */}
      <div className="glass-panel rounded-2xl p-3 md:p-4 backdrop-blur-xl border border-white/10 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {onBackToForecast && (
            <button
              onClick={onBackToForecast}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-semibold transition-all"
            >
              <ArrowLeft size={14} />
              <span>{t("forecastDashboard")}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium px-2.5 py-1 rounded-xl bg-white/5 border border-white/10">
            <MapPin size={13} className="text-rose-400 shrink-0" />
            <span className="text-slate-400">{t("activeCounty") || "Location"}:</span>
            <span className="font-semibold text-white">{locationDisplayName}</span>
          </div>
        </div>

        {pinnedCities && pinnedCities.length > 0 && onSelectCity && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 max-w-full">
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap hidden sm:inline mr-1">
              {t("favorites") || "Locations"}:
            </span>
            {pinnedCities.map((c) => {
              const isCurrent =
                c.name.toLowerCase() === weather.city.toLowerCase() ||
                (c.lat === weather.lat && c.lon === weather.lon);
              return (
                <button
                  key={c.id}
                  onClick={() => onSelectCity(c)}
                  className={`text-xs px-2.5 py-1 rounded-xl whitespace-nowrap transition-all border ${
                    isCurrent
                      ? "bg-rose-500/25 text-rose-200 border-rose-500/40 font-semibold shadow-sm"
                      : "bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border-white/10"
                  }`}
                >
                  {localizeLocationName(c.name, currentLang)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* FEATURED: Local News Reporter Desk & Day-to-Day Stories */}
      <LocalNewsReporterDesk
        weather={weather}
        daily={daily}
        unit={unit}
        onOpenReportModal={onOpenReportModal}
      />

      {/* Surrounding Localities Live News Channel Desk */}
      <SurroundingAreasDesk
        weather={weather}
        unit={unit}
      />

      {/* SECTION: Global Breaking Weather News Feed */}
      <div className="space-y-4">
        {/* News Feed Header & Filter Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg md:text-xl font-bold tracking-tight text-white flex items-center gap-2">
              <Radio size={18} className="text-rose-400" />
              <span>{t("newsWire")}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {t("newsWireSubtitle")}
            </p>
          </div>

          {/* Search within news */}
          <div className="relative w-full md:w-64">
            <Search size={14} className="absolute left-3 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t("searchNewsPlaceholder")}
              className="w-full bg-white/10 hover:bg-white/15 focus:bg-white/20 text-white placeholder-slate-400 pl-9 pr-3 py-2 rounded-xl border border-white/10 text-xs outline-none"
            />
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {[
            { id: "all", label: t("allNews"), icon: Compass },
            { id: "severe", label: t("severeStorms"), icon: ShieldAlert },
            { id: "tropical", label: t("cyclonesMarine"), icon: Wind },
            { id: "winter", label: t("winterStorms"), icon: Snowflake },
            { id: "heat", label: t("heatwaves"), icon: Flame },
            { id: "climate", label: t("climateOrbit"), icon: Compass },
          ].map((cat) => {
            const Icon = cat.icon;
            const active = newsFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setNewsFilter(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all shrink-0 ${
                  active
                    ? "bg-sky-500 text-white shadow-md shadow-sky-500/20"
                    : "bg-white/5 hover:bg-white/10 text-slate-300 border border-white/5"
                }`}
              >
                <Icon size={13} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* News Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNews.map((article, index) => {
            const sevBadge =
              article.severity === "CRITICAL"
                ? "bg-rose-500/20 text-rose-300 border-rose-500/40"
                : article.severity === "WARNING"
                ? "bg-amber-500/20 text-amber-300 border-amber-500/40"
                : "bg-sky-500/20 text-sky-300 border-sky-500/40";

            return (
              <motion.div
                key={article.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05, duration: 0.4 }}
                onClick={() => setSelectedArticle(article)}
                className="glass-panel rounded-3xl p-5 border border-white/10 hover:border-white/20 transition-all flex flex-col justify-between cursor-pointer group hover:-translate-y-0.5"
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${sevBadge}`}
                    >
                      {getSeverityLabel(article.severity, currentLang)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {formatLocalizedTimeAgo(article.publishedTime, currentLang)}
                    </span>
                  </div>

                  {/* Title */}
                  <h4 className="text-sm font-semibold text-white group-hover:text-sky-300 transition-colors line-clamp-3 min-h-[3rem] leading-snug mb-2">
                    {article.title}
                  </h4>

                  {/* Summary */}
                  <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed mb-4">
                    {article.summary}
                  </p>
                </div>

                {/* Footer Metrics & Region */}
                <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="truncate pr-2 font-medium text-slate-300">
                    {article.region}
                  </span>
                  <span className="flex items-center gap-1 text-sky-400 group-hover:translate-x-0.5 transition-transform shrink-0">
                    <span>{t("readReport")}</span>
                    <ExternalLink size={12} />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filteredNews.length === 0 && (
          <div className="glass-panel rounded-2xl p-8 text-center text-slate-400 text-xs">
            {t("noNewsFound")}
          </div>
        )}
      </div>

      {/* Modal reader for any selected article */}
      <WeatherArticleModal
        article={selectedArticle}
        onClose={() => setSelectedArticle(null)}
      />
    </div>
  );
};
