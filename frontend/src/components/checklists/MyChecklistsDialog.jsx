import React, { useEffect, useState } from "react";
import { ChevronDown, ListChecks } from "lucide-react";
import InfoDialog from "../cards/InfoDialog";
import ChecklistCard from "./ChecklistCard";
import { checklistProgress } from "../../utils/chatUtils";
import { checklistOrigin } from "./checklistOriginUtil";

/**
 * "My checklists" pop-up: a short list (name + progress) so it stays tidy
 * however many are saved. One checklist opens at a time, as the full
 * editable card (tick, edit, add, download, print).
 */
const GROUPS = [
  { id: "safety", key: "originSafety", fallback: "Safety", dot: "bg-teal-500", text: "text-teal-800 dark:text-teal-200" },
  { id: "health", key: "originHealth", fallback: "Health", dot: "bg-pink-500", text: "text-pink-800 dark:text-pink-200" },
  { id: "assistant", key: "originAssistant", fallback: "AI assistant", dot: "bg-brand-500", text: "text-brand-800 dark:text-brand-200" },
];

export default function MyChecklistsDialog({ open, onClose, checklists, onChange, onDelete, initialOpenId, isGuest, t }) {
  const [openId, setOpenId] = useState(initialOpenId || null);
  useEffect(() => {
    if (open) setOpenId(initialOpenId || null);
  }, [open, initialOpenId]);

  const sorted = [...checklists].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  // One section per place the checklist came from, in a fixed order.
  const groups = GROUPS.map((g) => ({ ...g, items: sorted.filter((c) => checklistOrigin(c) === g.id) })).filter(
    (g) => g.items.length > 0
  );

  return (
    <InfoDialog
      open={open}
      onClose={onClose}
      icon={ListChecks}
      tone="brand"
      eyebrow={
        isGuest
          ? t?.resChecklistsGuest || "Saved on this device. Log in to keep them on all your devices."
          : t?.resChecklistsSynced || "Also on your Dashboard."
      }
      title={`${t?.resMyChecklists || "My checklists"} (${checklists.length})`}
      closeLabel={t?.cardClose || "Close"}
    >
      {sorted.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 px-5 py-6 text-sm text-slate-600 dark:text-slate-300">
          {t?.resChecklistsEmpty || "Open a guide and tap “Save as my checklist” to keep your own copy here."}
        </p>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
          <section key={group.id} aria-labelledby={`lists-${group.id}`} className="flex flex-col gap-2">
            <h3 id={`lists-${group.id}`} className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wide ${group.text}`}>
              <span aria-hidden="true" className={`w-2 h-2 rounded-full ${group.dot}`} />
              {t?.[group.key] || group.fallback}
              <span className="font-semibold text-slate-400">({group.items.length})</span>
            </h3>
        <ul className="flex flex-col gap-2">
          {group.items.map((checklist) => {
            const { done, total, percent } = checklistProgress(checklist);
            const isOpen = openId === checklist.id;
            return (
              <li key={checklist.id}>
                {isOpen ? (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => setOpenId(null)}
                      aria-expanded="true"
                      className="self-end inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-brand-700 dark:text-slate-400"
                    >
                      {t?.resChecklistCollapse || "Show list"}
                      <ChevronDown className="w-4 h-4 rotate-180" aria-hidden="true" />
                    </button>
                    <ChecklistCard
                      checklist={checklist}
                      onChange={onChange}
                      onDelete={() => {
                        onDelete(checklist.id);
                        setOpenId(null);
                      }}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setOpenId(checklist.id)}
                    aria-expanded="false"
                    className="w-full flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 px-4 py-3 text-start hover:border-brand-400 transition"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-semibold text-navy-900 dark:text-white">{checklist.title}</span>
                      <span className="mt-1.5 flex flex-wrap items-center gap-2">
                        <span className="h-1.5 flex-1 max-w-[160px] rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                          <span
                            className={`block h-full rounded-full ${percent === 100 ? "bg-emerald-500" : "bg-brand-500"}`}
                            style={{ width: `${percent}%` }}
                          />
                        </span>
                        <span className="text-xs tabular-nums text-slate-500 dark:text-slate-400">
                          {done}/{total}
                        </span>
                      </span>
                    </span>
                    <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
          </section>
          ))}
        </div>
      )}
    </InfoDialog>
  );
}
