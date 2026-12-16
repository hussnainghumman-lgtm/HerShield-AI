import React, { useState } from "react";
import { ChevronDown, ListChecks } from "lucide-react";

import { useRegion } from "../../context/RegionContext";
import { useSavedChecklists } from "../../hooks/useSavedChecklists";
import { checklistProgress } from "../../utils/chatUtils";
import { checklistOrigin } from "./checklistOriginUtil";
import InfoDialog from "../cards/InfoDialog";
import ChecklistCard from "./ChecklistCard";

const GROUPS = [
  { id: "safety", key: "originSafety", fallback: "Safety", dot: "bg-teal-500", bar: "bg-teal-500" },
  { id: "health", key: "originHealth", fallback: "Health", dot: "bg-pink-500", bar: "bg-pink-500" },
  { id: "assistant", key: "originAssistant", fallback: "AI assistant", dot: "bg-violet-500", bar: "bg-violet-500" },
];

/**
 * Saved checklists in the member side menu: one folder per place they came from,
 * closed until tapped, so the list never pushes the page down. A checklist opens
 * in the pop-up, where it can be ticked, edited, downloaded or printed.
 */
export default function ChecklistSidebar() {
  const { t } = useRegion() || {};
  const { checklists, update, remove } = useSavedChecklists();
  const [openGroup, setOpenGroup] = useState(null);
  const [openId, setOpenId] = useState(null);

  const sorted = [...checklists].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const openChecklist = checklists.find((c) => c.id === openId) || null;
  const openGroupInfo = openChecklist ? GROUPS.find((g) => g.id === checklistOrigin(openChecklist)) : null;
  const groups = GROUPS.map((g) => ({ ...g, items: sorted.filter((c) => checklistOrigin(c) === g.id) }));

  return (
    <div className="mt-3 pt-3 border-t border-violet-100 dark:border-white/10">
      <p className="px-1 mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <ListChecks className="w-3.5 h-3.5" />
        {t?.checklistsTitle || "Saved checklists"}
        <span className="ms-auto tabular-nums">{checklists.length}</span>
      </p>

      {checklists.length === 0 ? (
        <p className="px-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {t?.dashChecklistsEmpty || "Save a checklist from a Safety Guide, Women's Health or the AI assistant."}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {groups.map((group) => {
            const open = openGroup === group.id;
            const empty = group.items.length === 0;
            return (
              <li key={group.id}>
                <button
                  type="button"
                  onClick={() => setOpenGroup(open ? null : group.id)}
                  disabled={empty}
                  aria-expanded={open}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-white/5 disabled:opacity-50 disabled:hover:bg-transparent transition"
                >
                  <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${group.dot}`} />
                  <span className="flex-1 text-start">{t?.[group.key] || group.fallback}</span>
                  <span className="text-xs tabular-nums text-slate-400">{group.items.length}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
                </button>
                {open && (
                  <ul className="ms-4 mt-1 mb-1 ps-3 border-s-2 border-violet-100 dark:border-white/10 flex flex-col gap-0.5 max-h-64 overflow-y-auto">
                    {group.items.map((checklist) => {
                      const { done, total, percent } = checklistProgress(checklist);
                      return (
                        <li key={checklist.id}>
                          <button
                            type="button"
                            onClick={() => setOpenId(checklist.id)}
                            className="w-full text-start rounded-lg px-2.5 py-1.5 hover:bg-violet-50 dark:hover:bg-white/5"
                          >
                            <span dir="auto" className="block truncate text-[13px] font-medium text-navy-900 dark:text-slate-100">
                              {checklist.title}
                            </span>
                            <span className="mt-1 flex items-center gap-2">
                              <span className="h-1 flex-1 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                                <span
                                  className={`block h-full rounded-full ${percent === 100 ? "bg-emerald-500" : group.bar}`}
                                  style={{ width: `${percent}%` }}
                                />
                              </span>
                              <span className="text-[10px] tabular-nums text-slate-400">
                                {done}/{total}
                              </span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {/* Only the checklist you picked opens. */}
      <InfoDialog
        open={Boolean(openChecklist)}
        onClose={() => setOpenId(null)}
        icon={ListChecks}
        tone="brand"
        eyebrow={t?.checklistsTitle || "Saved checklists"}
        title={openGroupInfo ? t?.[openGroupInfo.key] || openGroupInfo.fallback : ""}
        closeLabel={t?.cardClose || "Close"}
      >
        {openChecklist && (
          <ChecklistCard
            checklist={openChecklist}
            onChange={update}
            onDelete={() => {
              remove(openChecklist.id);
              setOpenId(null);
            }}
          />
        )}
      </InfoDialog>
    </div>
  );
}
