import React from "react";
import { PhoneCall } from "lucide-react";
import { useRegion } from "../context/RegionContext";

export default function ImmediateDangerCallout({
  suffixText,
  rightAction = null,
  className = "",
  size = "normal",
}) {
  const big = size === "large";
  const { currentRegion, t } = useRegion() || {};
  const primaryDial =
    (currentRegion?.emergency || "112").match(/\d+/)?.[0] || "112";
  const policeDial =
    (currentRegion?.police || "").match(/^\d+$/)?.[0] || "";
  const showPoliceDial = Boolean(policeDial && policeDial !== primaryDial);

  return (
    <div
      role="note"
      className={`rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 ${big ? "px-4 py-3.5 sm:px-5" : "px-3.5 py-2.5"} flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${className}`}
    >
      <div className="flex items-start sm:items-center gap-2.5 min-w-0">
        <span className={`${big ? "w-10 h-10 rounded-xl" : "w-7 h-7 rounded-lg"} bg-red-600 text-white flex items-center justify-center shrink-0 mt-0.5 sm:mt-0`}>
          <PhoneCall className={big ? "w-5 h-5" : "w-3.5 h-3.5"} />
        </span>
        <p className={`${big ? "text-sm sm:text-base" : "text-xs sm:text-[13px]"} leading-snug text-red-950 dark:text-red-100 font-medium`}>
          <span className="font-bold text-red-900 dark:text-red-200">
            {t?.sosDangerPrefix || "In immediate danger"}
            {currentRegion ? ` (${currentRegion.label})` : ""},
          </span>{" "}
          {t?.sosCallDirectly || "call"}{" "}
          <strong className="font-extrabold text-red-700 dark:text-red-300 underline decoration-red-400 underline-offset-2">
            {currentRegion
              ? currentRegion.summary
              : "112 (Emergency) / 110 (Police)"}
          </strong>{" "}
          {suffixText ?? t?.sosDirectlyWord ?? "directly."}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href={`tel:${primaryDial}`}
          className={`inline-flex items-center gap-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold ${big ? "px-5 py-2.5 text-base" : "px-3 py-1.5 text-xs"} tabular-nums shadow-sm transition`}
        >
          <PhoneCall className={big ? "w-4 h-4" : "w-3.5 h-3.5"} />
          {primaryDial}
        </a>
        {showPoliceDial && (
          <a
            href={`tel:${policeDial}`}
            className={`inline-flex items-center gap-1.5 rounded-lg ${big ? "px-5 py-2.5 text-base" : "px-3 py-1.5 text-xs"} border border-red-300 dark:border-red-700 bg-white dark:bg-slate-900 hover:bg-red-100 dark:hover:bg-red-900/60 text-red-800 dark:text-red-200 font-bold tabular-nums transition`}
          >
            <PhoneCall className={big ? "w-4 h-4" : "w-3.5 h-3.5"} />
            {policeDial}
          </a>
        )}
        {rightAction}
      </div>
    </div>
  );
}
