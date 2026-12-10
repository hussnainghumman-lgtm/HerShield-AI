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
    <div className="bg-navy-900 text-slate-100 text-xs py-2 px-4 border-b border-brand-700/40 print:hidden">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-brand-200 shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-snug">
            <strong>{t.safetyNoticePrefix}</strong> {t.safetyNoticeBody}{" "}
            <span className="text-brand-200 font-semibold">
              {t.immediateHelpLabel} {currentRegion.summary}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
            <Globe className="w-3.5 h-3.5 text-brand-200" />
            <select
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              aria-label="Select country or region for emergency helplines"
              className="bg-navy-800 text-slate-100 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-medium focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.label}: {region.emergency}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-300">
            <Languages className="w-3.5 h-3.5 text-brand-200" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              aria-label="Select interface language"
              className="bg-navy-800 text-slate-100 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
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
