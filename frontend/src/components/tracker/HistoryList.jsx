import React, { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import { EntryChips } from "./TrendsPanel";
import { formatDay } from "./trackerUi";

/** Most recent entries as short cards; "Show all" reveals the rest. Remove asks once. */
export default function HistoryList({ logs, onEdit, onDelete, deletingId, t, language }) {
  const [showAll, setShowAll] = useState(false);
  const [confirmId, setConfirmId] = useState(null);
  const visible = showAll ? logs : logs.slice(0, 7);

  return (
    <div className="space-y-3">
      <ul className="space-y-2.5">
        {visible.map((log) => (
          <li
            key={log.id}
            className="flex flex-col sm:flex-row sm:items-center gap-3 rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900 p-4"
          >
            <div className="sm:w-40 shrink-0">
              <p className="text-sm font-bold text-navy-900 dark:text-white">{formatDay(log.logDate, language)}</p>
              <p className="text-xs text-slate-400 tabular-nums">{log.logDate}</p>
            </div>
            <EntryChips log={log} t={t} className="flex-1" />
            <div className="flex items-center gap-1 self-end sm:self-center">
              {confirmId === log.id ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onDelete(log.id);
                      setConfirmId(null);
                    }}
                    disabled={deletingId === log.id}
                    className="min-h-[40px] px-3 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
                  >
                    {deletingId === log.id ? t?.pcosRemoving || "Removing…" : t?.trConfirmRemove || "Yes, remove"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(null)}
                    className="min-h-[40px] px-3 rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10"
                  >
                    {t?.pcosCancelEdit || "Cancel"}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onEdit(log)}
                    aria-label={`${t?.pcosEdit || "Edit"} ${log.logDate}`}
                    className="flex w-10 h-10 items-center justify-center rounded-full text-slate-500 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-white/10 dark:text-slate-300"
                  >
                    <Pencil className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmId(log.id)}
                    aria-label={`${t?.pcosRemove || "Remove"} ${log.logDate}`}
                    className="flex w-10 h-10 items-center justify-center rounded-full text-slate-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-500/10 dark:text-slate-300"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
      {logs.length > 7 && (
        <button
          type="button"
          onClick={() => setShowAll((v) => !v)}
          className="w-full min-h-[44px] rounded-full border border-slate-200 dark:border-white/10 text-sm font-semibold text-brand-700 dark:text-brand-300 hover:bg-brand-50 dark:hover:bg-white/5"
        >
          {showAll ? t?.trShowLess || "Show fewer" : (t?.trShowAll || "Show all ({n})").replace("{n}", logs.length)}
        </button>
      )}
    </div>
  );
}
