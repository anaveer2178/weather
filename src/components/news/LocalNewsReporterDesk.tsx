import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mic,
  Volume2,
  Square,
  Calendar,
  Users,
  CheckCircle2,
  Car,
  ShieldCheck,
} from "lucide-react";
import type { CurrentWeather, DailyForecastItem } from "../../../convex/weather/types";
import {
  generateDayToDayReporterStories,
  generateCommunityFieldReports,
  audioBroadcast,
  type DailyReporterStory,
} from "../../services/weatherNewsService";
import { getLocalNewsStrings } from "../../services/localNewsI18n";
import { WeatherIcon } from "../weather/WeatherIcon";
import { useLanguage } from "../../context/LanguageContext";
import { formatLocalizedNumber } from "../../services/i18n";

interface LocalNewsReporterDeskProps {
  weather: CurrentWeather;
  daily?: DailyForecastItem[];
  unit: "metric" | "imperial";
  onOpenReportModal?: () => void;
  compact?: boolean;
}

export const LocalNewsReporterDesk: React.FC<LocalNewsReporterDeskProps> = ({
  weather,
  daily,
  unit,
  onOpenReportModal,
  compact = false,
}) => {
  const { currentLang, currentMeta, t } = useLanguage();

  const stories = useMemo(
    () => generateDayToDayReporterStories(daily, weather, unit, currentLang),
    [daily, weather, unit, currentLang]
  );

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const activeStory: DailyReporterStory = stories[selectedDayIndex] || stories[0];

  const communityReports = useMemo(
    () => generateCommunityFieldReports(weather, currentLang),
    [weather, currentLang]
  );

  // Audio broadcast playback state
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [activeSpokenLine, setActiveSpokenLine] = useState<string>("");

  // Stop audio when component unmounts or language changes
  useEffect(() => {
    return () => {
      audioBroadcast.stop();
    };
  }, []);

  useEffect(() => {
    audioBroadcast.stop();
    setIsPlayingAudio(false);
    setActiveSpokenLine("");
  }, [currentLang]);

  const handleToggleAudio = () => {
    if (!activeStory) return;
    if (isPlayingAudio) {
      audioBroadcast.stop();
      setIsPlayingAudio(false);
    } else {
      setAudioError(null);
      audioBroadcast.speak(
        activeStory.fullSpeechScript,
        () => setIsPlayingAudio(true),
        () => {
          setIsPlayingAudio(false);
          setActiveSpokenLine("");
        },
        (err) => {
          setIsPlayingAudio(false);
          setActiveSpokenLine("");
          setAudioError(typeof err === "string" ? err : "Speech synthesis error.");
        },
        currentMeta.bcp47,
        activeStory.phoneticSpeechScript,
        (chunk) => setActiveSpokenLine(chunk)
      );
    }
  };

  const handleSelectDay = (index: number) => {
    if (isPlayingAudio) {
      audioBroadcast.stop();
      setIsPlayingAudio(false);
      setActiveSpokenLine("");
    }
    setSelectedDayIndex(index);
  };

  const s = useMemo(() => getLocalNewsStrings(currentLang), [currentLang]);

  const reporterTitle = s.reporterTitle;
  const onAirLabel = s.onAirLabel;
  const listenLabel = s.listenLabel;
  const stopLabel = s.stopLabel;
  const dayToDayHeading = s.dayToDayHeading;
  const communityHeading = s.communityHeading;
  const fileReportLabel = s.fileReportLabel;

  return (
    <div className="space-y-4">
      {/* Main Reporter Studio Card */}
      <div className="glass-panel rounded-3xl p-5 md:p-7 backdrop-blur-xl border border-rose-500/30 bg-gradient-to-br from-rose-950/20 via-slate-900/60 to-sky-950/25 relative overflow-hidden shadow-2xl">
        {/* Background atmospheric gradient */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header: Reporter Badge, Live Status & Audio Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10 relative z-10">
          <div className="flex items-center gap-3">
            {/* Reporter Avatar with Microphone Pulse */}
            <div className="relative">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-rose-600/30 border border-white/20">
                <Mic size={24} className="animate-pulse" />
              </div>
              <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-slate-900 animate-ping" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse shrink-0" />
                  {onAirLabel}
                </span>
                <span className="text-[11px] text-slate-300 font-medium">
                  {reporterTitle}
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5 leading-snug break-words">
                {activeStory?.bureau}
              </h3>
            </div>
          </div>

          {/* Action button: Speech broadcast */}
          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={handleToggleAudio}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-semibold transition-all border shadow-lg ${
                isPlayingAudio
                  ? "bg-rose-500 text-white border-rose-400 shadow-rose-500/30 animate-pulse"
                  : "bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 border-rose-500/40"
              }`}
            >
              {isPlayingAudio ? (
                <>
                  <Square size={14} className="fill-current" />
                  <span>{stopLabel}</span>
                </>
              ) : (
                <>
                  <Volume2 size={14} />
                  <span>{listenLabel}</span>
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Audio Waveform Bar when playing */}
        <AnimatePresence>
          {isPlayingAudio && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="my-3 px-4 py-2.5 rounded-2xl bg-rose-950/40 border border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-200 overflow-hidden min-w-0"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="flex items-end gap-1 h-4">
                  {[40, 80, 50, 100, 70, 90, 60, 30].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-rose-400 rounded-full animate-bounce"
                      style={{
                        height: `${h}%`,
                        animationDelay: `${i * 0.12}s`,
                      }}
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold">
                    {currentMeta.flag} {reporterTitle} ({currentMeta.name}) -{" "}
                    <strong>{activeStory?.dayLabel}</strong>
                  </div>
                  {activeSpokenLine && (
                    <div className="text-[11px] text-rose-100/90 mt-0.5 leading-snug break-words">
                      “{activeSpokenLine}”
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => {
                  audioBroadcast.stop();
                  setIsPlayingAudio(false);
                }}
                className="text-xs text-rose-300 hover:underline ml-2"
              >
                {t("mute")}
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {audioError && (
          <div className="my-3 p-3 rounded-xl bg-amber-500/20 text-amber-200 text-xs">
            {audioError}
          </div>
        )}

        {/* Day-to-Day Navigation Strip */}
        <div className="my-4">
          <div className="flex items-center justify-between mb-2 text-xs text-slate-300 font-semibold">
            <span className="flex items-center gap-1.5 text-white">
              <Calendar size={14} className="text-sky-400" />
              <span>{dayToDayHeading}</span>
            </span>
            <span className="text-[11px] text-slate-400">
              {formatLocalizedNumber(stories.length, currentLang)} {s.daysLabel}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar scrollbar-none">
            {stories.map((story, idx) => {
              const isSelected = idx === selectedDayIndex;
              return (
                <button
                  key={story.dayId}
                  onClick={() => handleSelectDay(idx)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-2xl text-xs font-semibold whitespace-nowrap transition-all border shrink-0 ${
                    isSelected
                      ? "bg-rose-500/30 text-white border-rose-500/50 shadow-md shadow-rose-500/10"
                      : "bg-white/5 hover:bg-white/10 text-slate-300 border-white/5"
                  }`}
                >
                  <WeatherIcon condition={story.condition} iconCode={story.icon} size={18} />
                  <span>{story.dayLabel}</span>
                  <span className="text-[11px] opacity-80 font-mono">
                    {formatLocalizedNumber(story.maxTemp, currentLang)}°
                  </span>
                  {story.pop > 0.1 && (
                    <span className="text-[10px] text-sky-400">
                      {formatLocalizedNumber(Math.round(story.pop * 100), currentLang)}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day's Local Reporter Story Card */}
        {activeStory && (
          <motion.div
            key={activeStory.dayId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3.5 bg-black/25 p-4 sm:p-5 rounded-2xl border border-white/5"
          >
            <div>
              <div className="flex items-center gap-2 text-xs text-rose-300 font-semibold mb-1">
                <span>{activeStory.byline}</span>
                <span className="opacity-40">•</span>
                <span className="text-slate-400">{activeStory.dayLabel}</span>
              </div>
              <h4 className="text-base sm:text-lg font-bold text-white leading-snug">
                {activeStory.headline}
              </h4>
            </div>

            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              {activeStory.leadParagraph}
            </p>

            {/* Commute and Transit Guidance */}
            <div className="p-3 rounded-xl bg-sky-500/10 border border-sky-500/20 text-xs text-slate-200 space-y-1">
              <div className="font-semibold text-sky-300 flex items-center gap-1.5">
                <Car size={14} />
                <span>{t("transitGuidance")}</span>
              </div>
              <p className="leading-relaxed">{activeStory.commuteImpact}</p>
            </div>

            {/* Daily Recommended Gear Advisory */}
            {activeStory.gearAdvice && activeStory.gearAdvice.length > 0 && (
              <div className="pt-2 border-t border-white/5">
                <div className="text-[11px] font-semibold text-slate-400 mb-2 flex items-center gap-1">
                  <ShieldCheck size={13} className="text-emerald-400" />
                  <span>{s.guidelinesHeading}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {activeStory.gearAdvice.map((gear, i) => (
                    <div
                      key={i}
                      className="text-xs text-slate-200 bg-white/5 px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-2"
                    >
                      <span>{gear}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Community Eyewitness Reports Strip */}
      {!compact && communityReports && communityReports.length > 0 && (
        <div className="glass-panel rounded-3xl p-5 md:p-6 backdrop-blur-xl border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="text-sm md:text-base font-bold text-white flex items-center gap-2">
                <Users size={16} className="text-indigo-400" />
                <span>{communityHeading}</span>
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                {s.verifiedTelemetry}
              </p>
            </div>

            {onOpenReportModal && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onOpenReportModal}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/40 text-xs font-semibold transition-all shrink-0 self-start sm:self-auto"
              >
                <Mic size={14} className="text-indigo-400" />
                <span>{fileReportLabel}</span>
              </motion.button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {communityReports.map((report) => (
              <div
                key={report.id}
                className="p-3.5 rounded-2xl bg-white/5 border border-white/5 flex flex-col justify-between gap-2.5 hover:bg-white/10 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span className="font-semibold text-slate-200">{report.neighborhood}</span>
                    <span className="font-mono">{report.timestampStr}</span>
                  </div>
                  <div className="text-xs font-bold text-emerald-400 mb-1">
                    {report.condition} • {formatLocalizedNumber(report.temp, currentLang)}°C
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">
                    "{report.comment}"
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 size={11} />
                    <span>{s.verifiedBadge}</span>
                  </span>
                  <span>{report.observerName}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
