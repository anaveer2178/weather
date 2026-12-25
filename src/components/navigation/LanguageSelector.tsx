import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { Globe, Check, Search, X, ChevronDown } from "lucide-react";
import { WORLD_LANGUAGES, type LanguageMeta } from "../../services/i18n";
import { useLanguage } from "../../context/LanguageContext";

export const LanguageSelector: React.FC = () => {
  const { currentLang, currentMeta, setLanguage, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Focus search input when opened (only on desktop to prevent mobile keyboard from blocking the list)
  useEffect(() => {
    if (isOpen) {
      if (typeof window !== "undefined" && window.innerWidth >= 640) {
        setTimeout(() => searchInputRef.current?.focus(), 80);
      }
    } else {
      setSearch("");
    }
  }, [isOpen]);

  // Escape key listener & prevent body scroll on mobile when modal is open
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKey);
      document.body.style.overflow = "hidden";
      return () => {
        window.removeEventListener("keydown", handleKey);
        document.body.style.overflow = "";
      };
    }
  }, [isOpen]);

  // Filter languages by search query
  const filteredLanguages = WORLD_LANGUAGES.filter((item: LanguageMeta) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.englishName.toLowerCase().includes(q) ||
      item.code.toLowerCase().includes(q)
    );
  });

  const handleSelect = (code: string) => {
    setLanguage(code);
    setIsOpen(false);
  };

  const modalContent = isOpen ? (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md transition-all">
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0"
        onClick={() => setIsOpen(false)}
        aria-hidden="true"
      />

      <div
        className="relative w-full sm:w-[440px] h-[82vh] max-h-[85dvh] sm:h-[620px] bg-[#0d1524] border border-white/20 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col z-10 animate-in fade-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Drag Indicator Bar */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-12 h-1.5 bg-white/25 rounded-full" />
        </div>

        {/* Header & Search */}
        <div className="p-4 border-b border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Globe size={18} className="text-sky-400" />
              <span>{t("selectLanguage")}</span>
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close language selector"
            >
              <X size={20} />
            </button>
          </div>

          <div className="relative">
            <Search
              size={16}
              className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("searchLanguages")}
              className="w-full bg-white/10 focus:bg-white/15 text-white placeholder-slate-400 pl-10 pr-9 py-2.5 rounded-xl border border-white/15 text-sm outline-none transition-all focus:border-sky-400/50"
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                className="absolute right-3 top-3 text-slate-400 hover:text-white"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Languages List */}
        <div className="overflow-y-auto divide-y divide-white/5 p-2 pb-12 sm:pb-3 flex-1 scrollbar-thin scrollbar-thumb-white/10 overscroll-contain">
          {filteredLanguages.length === 0 ? (
            <div className="p-6 text-center text-sm text-slate-400">
              {search}
            </div>
          ) : (
            filteredLanguages.map((lang: LanguageMeta) => {
              const isSelected = lang.code === currentLang;
              return (
                <button
                  key={lang.code}
                  onClick={() => handleSelect(lang.code)}
                  className={`w-full text-left px-3.5 py-3 rounded-xl flex items-center justify-between text-sm transition-colors min-h-[48px] ${
                    isSelected
                      ? "bg-sky-500/25 text-white font-semibold border border-sky-500/30 shadow-sm"
                      : "hover:bg-white/10 text-slate-300 active:bg-white/15"
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-xl shrink-0 leading-none">{lang.flag}</span>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-white truncate text-sm">
                          {lang.name}
                        </span>
                        {lang.rtl && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 font-medium">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate mt-0.5">
                        {lang.englishName} ({lang.code})
                      </div>
                    </div>
                  </div>

                  {isSelected && <Check size={18} className="text-sky-400 shrink-0 ml-2" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {/* Trigger Button in Header */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        title={t("selectLanguage")}
        className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 text-xs font-semibold backdrop-blur-md transition-all shadow-sm group active:scale-95 shrink-0"
      >
        <Globe size={15} className="text-sky-400 group-hover:rotate-12 transition-transform" />
        <span className="text-base leading-none">{currentMeta.flag}</span>
        <span className="font-medium uppercase tracking-wider text-[11px]">
          {currentMeta.code}
        </span>
        <ChevronDown size={13} className="text-slate-400 transition-transform duration-200 group-hover:translate-y-0.5" />
      </button>

      {/* Portal directly to document.body to escape any parent transform/filter */}
      {typeof document !== "undefined" && modalContent ? createPortal(modalContent, document.body) : null}
    </>
  );
};
