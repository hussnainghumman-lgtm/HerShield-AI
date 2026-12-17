import React from "react";
import { AlertTriangle, Globe, Languages } from "lucide-react";
import { useRegion } from "../context/RegionContext";

export default function SafetyBanner() {
  const {
    regionId,
    setRegionId,
    currentRegion,
    regions,
    language,
    setLanguage,
    languageOptions,
    t,
  } = useRegion();

  return (
    <div className="bg-gradient-to-r from-navy-950 via-brand-950 to-navy-950 text-slate-100 text-[11px] sm:text-xs py-1.5 sm:py-2 px-3 sm:px-4 border-b border-brand-500/30 print:hidden">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <AlertTriangle className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-brand-200 shrink-0" />
          <p className="leading-snug flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
            <span className="hidden sm:inline">
              <strong>{t.safetyNoticePrefix}</strong> {t.safetyNoticeBody}
            </span>
            <strong className="sm:hidden text-brand-100">{t.safetyNoticePrefix}</strong>
            <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-red-600/25 border border-red-400/50 text-red-100 font-bold">
              {t.immediateHelpLabel} {currentRegion.summary}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 overflow-x-auto">
          <label data-tour="region" className="inline-flex items-center gap-1 text-[11px] text-slate-300 shrink-0">
            <Globe className="w-3.5 h-3.5 text-brand-200 shrink-0" />
            <select
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              aria-label="Select country or region for emergency helplines"
              className="bg-navy-800 dark:bg-slate-900 text-slate-100 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-brand-500 max-w-[175px] sm:max-w-none"
            >
              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.label}: {region.emergency}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1 text-[11px] text-slate-300 shrink-0">
            <Languages className="w-3.5 h-3.5 text-brand-200 shrink-0" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Select interface language"
              className="bg-navy-800 dark:bg-slate-900 text-slate-100 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {languageOptions.map((item) => (
                <option key={item.code} value={item.code}>
                  {item.nativeName}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </div>
  );
}
