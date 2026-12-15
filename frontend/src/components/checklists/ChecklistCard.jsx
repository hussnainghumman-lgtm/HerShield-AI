import React from "react";
import { Trash2, ListChecks } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { checklistProgress } from "../../utils/chatUtils";

/** A saved checklist with tick-off items grouped under their headings. */
export default function ChecklistCard({ checklist, onToggle, onDelete, className = "" }) {
  const { t, language } = useRegion() || {};
  const { done, total, percent } = checklistProgress(checklist);
  const savedOn = checklist.createdAt
    ? new Date(checklist.createdAt).toLocaleDateString(language || undefined, {
        day: "numeric",
        month: "short",
      })
    : "";

  let lastSection = null;

  return (
    <article
      className={`rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-navy-900/80 shadow-sm overflow-hidden ${className}`}
    >
      <header className="flex items-start gap-3 px-4 pt-4">
        <div className="w-9 h-9 rounded-xl bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 flex items-center justify-center shrink-0">
          <ListChecks className="w-5 h-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 dir="auto" className="font-semibold text-navy-950 dark:text-white leading-snug">
            {checklist.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {savedOn && `${savedOn} · `}
            <span className="tabular-nums">
              {done}/{total}
            </span>
          </p>
        </div>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            aria-label={t?.checklistDelete || "Delete checklist"}
            title={t?.checklistDelete || "Delete checklist"}
            className="p-2 -m-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </header>

      <div className="px-4 pt-3">
        <div
          className="h-1.5 rounded-full bg-brand-100 dark:bg-white/10 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={done}
        >
          <div
            className="h-full rounded-full bg-brand-600 dark:bg-brand-400 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ul className="px-2 py-2.5" dir="auto">
        {checklist.items.map((item, i) => {
          const showSection = item.section && item.section !== lastSection;
          lastSection = item.section;
          return (
            <li key={`${checklist.id}-${i}`}>
              {showSection && (
                <p className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {item.section}
                </p>
              )}
              <label className="flex items-start gap-2.5 px-2 py-1.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition">
                <input
                  type="checkbox"
                  checked={Boolean(item.done)}
                  onChange={() => onToggle?.(i)}
                  className="mt-0.5 w-4 h-4 shrink-0 accent-brand-600 cursor-pointer"
                />
                <span className={item.done ? "line-through text-slate-400 dark:text-slate-500" : ""}>
                  {item.text}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
