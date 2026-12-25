import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Radio,
  Car,
  Train,
  Wrench,
  ShoppingBag,
  Trees,
  MapPin,
  Clock,
  ChevronRight,
  X,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import type { CurrentWeather } from "../../../convex/weather/types";
import {
  generateSurroundingAreaReports,
  type SurroundingAreaReport,
} from "../../services/weatherNewsService";
import { fetchRealLocationNews } from "../../services/realNewsService";
import { getLocalNewsStrings } from "../../services/localNewsI18n";
import { useLanguage } from "../../context/LanguageContext";
import { formatLocalizedNumber, localizeLocationName } from "../../services/i18n";

interface SurroundingAreasDeskProps {
  weather: CurrentWeather;
  unit?: "metric" | "imperial";
  compact?: boolean;
}

export const SurroundingAreasDesk: React.FC<SurroundingAreasDeskProps> = ({
  weather,
}) => {
  const { currentLang } = useLanguage();

  const initialReports = useMemo(
    () => generateSurroundingAreaReports(weather, "metric", currentLang),
    [weather, currentLang]
  );

  const [reports, setReports] = useState<SurroundingAreaReport[]>(initialReports);
  const [isLoadingReal, setIsLoadingReal] = useState<boolean>(false);
  const [isRealLiveStream, setIsRealLiveStream] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    setReports(initialReports);
    setIsRealLiveStream(false);
    setIsLoadingReal(true);
    fetchRealLocationNews(weather, currentLang)
      .then((res) => {
        if (isMounted && res && res.length > 0) {
          setReports(res);
          setIsRealLiveStream(res.some((r) => r.isRealNews));
          setIsLoadingReal(false);
        }
      })
      .catch(() => {
        if (isMounted) setIsLoadingReal(false);
      });

    return () => {
      isMounted = false;
    };
  }, [weather.city, weather.district, weather.county, weather.lat, weather.lon, currentLang]);

  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeModalReport, setActiveModalReport] = useState<SurroundingAreaReport | null>(null);

  const filteredReports = useMemo(() => {
    if (selectedCategory === "all") return reports;
    return reports.filter((r) => r.categoryKey === selectedCategory);
  }, [reports, selectedCategory]);

  const baseLoc = weather.district || weather.city || "Local Area";
  const localizedCity = localizeLocationName(baseLoc, currentLang);
  const s = useMemo(() => getLocalNewsStrings(currentLang), [currentLang]);

  const sectionTitle = s.sectionTitle;
  const sectionSubtitle = s.sectionSubtitlePrefix
    ? `${s.sectionSubtitlePrefix} ${localizedCity}: ${s.sectionSubtitleSuffix}`
    : `${localizedCity} ${s.sectionSubtitleSuffix}`;

  const allLabel = s.allLabel;
  const trafficLabel = s.trafficLabel;
  const metroLabel = s.metroLabel;
  const civicLabel = s.civicLabel;
  const marketLabel = s.marketLabel;
  const communityLabel = s.communityLabel;

  const liveLabel = s.onAirLabel;
  const activeCountLabel = s.activeCountLabel;
  const readFullStoryLabel = s.readFullStoryLabel;

  const getCategoryIcon = (catKey: string) => {
    switch (catKey) {
      case "traffic":
        return <Car size={13} className="text-sky-400" />;
      case "metro":
        return <Train size={13} className="text-emerald-400" />;
      case "civic":
        return <Wrench size={13} className="text-amber-400" />;
      case "market":
        return <ShoppingBag size={13} className="text-rose-400" />;
      case "environment":
      case "culture":
      default:
        return <Trees size={13} className="text-teal-400" />;
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-5 md:p-7 backdrop-blur-xl border border-rose-500/25 bg-gradient-to-br from-slate-900/90 via-slate-950/80 to-rose-950/20 space-y-5 relative overflow-hidden shadow-2xl w-full">
      {/* Background glow accent */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10 pb-4 border-b border-white/10">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-rose-600/25 border border-white/20">
            <Radio size={22} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                isRealLiveStream
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "bg-rose-500/20 text-rose-300 border border-rose-500/40"
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${isRealLiveStream ? "bg-emerald-400 animate-pulse" : "bg-rose-400 animate-ping"}`} />
                <span>{isRealLiveStream ? s.verifiedRealBadge : liveLabel}</span>
              </span>
              <h3 className="text-base sm:text-lg lg:text-xl font-bold text-white tracking-tight leading-snug">
                {sectionTitle}
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-2xl">
              {sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start md:self-auto">
          {isLoadingReal && (
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5 font-medium">
              <Loader2 size={13} className="animate-spin text-rose-400" />
              <span>{s.syncingNewsLabel}</span>
            </span>
          )}
          <span className="text-xs font-semibold text-rose-300 bg-rose-500/15 border border-rose-500/30 px-3 py-1.5 rounded-xl shadow-sm">
            {formatLocalizedNumber(reports.length, currentLang)} {activeCountLabel}
          </span>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none py-1 relative z-10">
        {[
          { id: "all", label: allLabel },
          { id: "traffic", label: trafficLabel },
          { id: "metro", label: metroLabel },
          { id: "civic", label: civicLabel },
          { id: "market", label: marketLabel },
          { id: "environment", label: communityLabel },
        ].map((tab) => {
          const active = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setSelectedCategory(tab.id)}
              className={`text-xs px-3.5 py-1.5 rounded-xl font-medium transition-all border whitespace-nowrap shadow-sm ${
                active
                  ? "bg-rose-500 text-white border-rose-400 shadow-md shadow-rose-500/20 font-semibold"
                  : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/10"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Surrounding News Channel Cards Grid - 4 Columns on Large Desktop, 2 on Tablet, 1 on Mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 relative z-10">
        {filteredReports.map((item, index) => {
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.04, duration: 0.35 }}
              onClick={() => setActiveModalReport(item)}
              className="group p-5 rounded-2xl bg-slate-900/85 hover:bg-slate-900 border border-white/10 hover:border-rose-500/50 transition-all cursor-pointer flex flex-col justify-between shadow-md hover:shadow-2xl hover:-translate-y-1 h-full overflow-hidden min-w-0"
            >
              <div className="flex flex-col flex-1 min-w-0">
                {/* Top Badge: Category & Timestamp */}
                <div className="flex items-center justify-between text-[11px] gap-2 mb-3 min-w-0">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200 bg-white/10 px-2.5 py-0.5 rounded-lg border border-white/10 min-w-0 max-w-[65%] truncate">
                    {getCategoryIcon(item.categoryKey)}
                    <span className="truncate">{item.category}</span>
                  </span>

                  <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1 whitespace-nowrap shrink-0">
                    <Clock size={11} className="shrink-0" />
                    <span>{item.updatedAgo}</span>
                  </span>
                </div>

                {/* Locality & Sub-zone */}
                <div className="flex items-start justify-between gap-2 mb-2 min-w-0">
                  <div className="flex items-center gap-1.5 text-xs text-rose-300 font-bold min-w-0">
                    <MapPin size={14} className="text-rose-400 shrink-0" />
                    <span className="leading-snug truncate">{item.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-300 font-medium px-2 py-0.5 rounded-md bg-white/10 border border-white/10 whitespace-nowrap shrink-0 max-w-[50%] truncate">
                    {item.directionLabel} • {formatLocalizedNumber(item.distanceKm, currentLang)} {s.kmLabel}
                  </span>
                </div>

                {/* Punchy News Channel Headline */}
                <h4 className="text-sm font-bold text-white group-hover:text-rose-200 transition-colors leading-snug mb-2.5 line-clamp-2 min-h-[2.5rem]">
                  {item.headline}
                </h4>

                {/* Daily Happening News Story Box */}
                <div className="p-3 rounded-xl bg-black/45 border border-white/5 text-xs text-slate-200 space-y-1 flex-1 mb-3">
                  <p className="line-clamp-3 leading-relaxed text-slate-300 text-xs">
                    "{item.happening}"
                  </p>
                </div>
              </div>

              {/* Footer: Reporter Byline & Status Pill */}
              <div className="space-y-2 pt-2.5 border-t border-white/10 mt-auto">
                <div className="flex items-center justify-between text-[11px] gap-2">
                  <span className="text-[11px] text-slate-400 font-medium truncate">
                    {item.reporterName}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 whitespace-nowrap shrink-0">
                    <CheckCircle2 size={11} />
                    <span>{item.statusBadge}</span>
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
                  <span className="text-[11px] font-semibold text-sky-300 truncate pr-2">
                    {item.transitStatus}
                  </span>
                  {item.articleUrl ? (
                    <a
                      href={item.articleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 font-semibold group/link"
                      title={s.readOriginalStory}
                    >
                      <span className="underline underline-offset-2">{readFullStoryLabel}</span>
                      <ExternalLink size={12} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                    </a>
                  ) : (
                    <span className="flex items-center gap-0.5 text-rose-400 group-hover:translate-x-0.5 transition-transform font-medium whitespace-nowrap shrink-0">
                      <span>{readFullStoryLabel}</span>
                      <ChevronRight size={13} />
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Detailed News Story Modal */}
      <AnimatePresence>
        {activeModalReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-panel rounded-3xl p-6 sm:p-7 max-w-xl w-full border border-rose-500/30 bg-slate-900/95 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Top Header */}
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                    <span>{activeModalReport.category}</span>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium">
                    <MapPin size={13} className="text-rose-400" />
                    <span className="font-semibold text-white">
                      {activeModalReport.name}
                    </span>
                    <span className="opacity-40">•</span>
                    <span>
                      {activeModalReport.directionLabel} (
                      {formatLocalizedNumber(activeModalReport.distanceKm, currentLang)}{" "}
                      {s.kmAwayLabel})
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveModalReport(null)}
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-300 flex items-center justify-center transition-colors shrink-0"
                >
                  <X size={16} />
                </button>
              </div>

              {/* News Headline */}
              <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                {activeModalReport.headline}
              </h2>

              {/* Byline & Timestamp */}
              <div className="flex items-center justify-between text-xs text-slate-400 py-1.5 px-3 rounded-xl bg-white/5 border border-white/5">
                <span className="font-semibold text-rose-300">
                  {activeModalReport.reporterName}
                </span>
                <span className="font-mono">{activeModalReport.updatedAgo}</span>
              </div>

              {/* Full News Story */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs sm:text-sm text-slate-200 leading-relaxed space-y-2">
                <div className="text-[11px] font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Radio size={13} className="animate-pulse" />
                  <span>
                    {s.groundDispatchLabel}
                  </span>
                </div>
                <p>{activeModalReport.happening}</p>
              </div>

              {/* Commuter / Local Action Directive */}
              <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-xs text-slate-200 space-y-1">
                <div className="font-semibold text-sky-300 flex items-center gap-1.5">
                  <Car size={14} />
                  <span>{s.commuteHeading}</span>
                </div>
                <p className="leading-relaxed">{activeModalReport.transitStatus}</p>
              </div>

              {/* External Real News Article Link */}
              {activeModalReport.articleUrl && (
                <div className="p-3.5 rounded-2xl bg-gradient-to-r from-rose-950/40 via-amber-950/30 to-slate-900 border border-rose-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
                  <div className="space-y-0.5">
                    <div className="text-[11px] font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-emerald-400" />
                      <span>{s.verifiedOriginalArticle}</span>
                    </div>
                    <p className="text-xs text-slate-300">
                      {s.readOnPortalPrefix} {activeModalReport.reporterName}
                    </p>
                  </div>
                  <a
                    href={activeModalReport.articleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white text-xs font-bold shadow-md shadow-rose-600/30 whitespace-nowrap transition-all"
                  >
                    <span>{s.readOriginalStory}</span>
                    <ExternalLink size={13} />
                  </a>
                </div>
              )}

              {/* Verification & Close Toolbar */}
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
                  <CheckCircle2 size={15} />
                  <span>{s.verifiedBadge}</span>
                </div>

                <button
                  onClick={() => setActiveModalReport(null)}
                  className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition-all"
                >
                  {s.closeLabel}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
