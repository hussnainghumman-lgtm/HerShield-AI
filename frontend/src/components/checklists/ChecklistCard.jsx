import React, { useState } from "react";
import { Trash2, ListChecks, Pencil, Check, Plus, RotateCcw, X } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { checklistProgress } from "../../utils/chatUtils";

/**
 * A saved checklist you can keep using:
 * - tick items off, add new items, and "Start again" (untick everything) to reuse it, e.g. every trip
 * - Edit mode: rename it, change any item's text, remove items
 * Every change is passed to onChange(updatedChecklist) and saved by the caller.
 */
export default function ChecklistCard({ checklist, onChange, onDelete, className = "" }) {
  const { t, language } = useRegion() || {};
  // While editing, changes go to a draft and are saved once with "Done"
  const [draft, setDraft] = useState(null);
  const editing = draft !== null;
  const [newItem, setNewItem] = useState("");
  const current = editing ? draft : checklist;
  const { done, total, percent } = checklistProgress(current);
  const items = Array.isArray(current.items) ? current.items : [];
  const savedOn = checklist.createdAt
    ? new Date(checklist.createdAt).toLocaleDateString(language || undefined, {
        day: "numeric",
        month: "short",
      })
    : "";

  const change = (patch) => {
    if (editing) setDraft((prev) => ({ ...prev, ...patch }));
    else onChange?.({ ...checklist, ...patch });
  };
  const setItems = (next) => change({ items: next });
  const toggleItem = (index) =>
    setItems(items.map((item, i) => (i === index ? { ...item, done: !item.done } : item)));
  const editItem = (index, text) =>
    setItems(items.map((item, i) => (i === index ? { ...item, text } : item)));
  const removeItem = (index) => setItems(items.filter((_, i) => i !== index));
  const startAgain = () => setItems(items.map((item) => ({ ...item, done: false })));

  const addItem = (e) => {
    e.preventDefault();
    const text = newItem.trim();
    if (!text) return;
    const lastSection = items.length ? items[items.length - 1].section || "" : "";
    setItems([...items, { text: text.slice(0, 200), done: false, section: lastSection }]);
    setNewItem("");
  };

  const finishEditing = () => {
    // Drop items that were emptied while editing, and never leave the title blank
    onChange?.({
      ...draft,
      title: (draft.title || "").trim() || checklist.title || "Checklist",
      items: items.map((item) => ({ ...item, text: item.text.trim() })).filter((item) => item.text),
    });
    setDraft(null);
  };

  const iconButton =
    "p-2 rounded-lg text-slate-400 hover:text-brand-700 hover:bg-brand-50 dark:hover:text-brand-200 dark:hover:bg-white/10 transition";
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
          {editing ? (
            <input
              value={draft.title || ""}
              onChange={(e) => change({ title: e.target.value.slice(0, 80) })}
              aria-label={t?.checklistRename || "Checklist name"}
              dir="auto"
              className="w-full rounded-lg border border-brand-300 dark:border-brand-400/40 bg-white dark:bg-navy-950/60 px-2.5 py-1.5 text-sm font-semibold text-navy-950 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-400"
            />
          ) : (
            <h3 dir="auto" className="font-semibold text-navy-950 dark:text-white leading-snug">
              {checklist.title}
            </h3>
          )}
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {savedOn && `${savedOn} · `}
            <span className="tabular-nums">
              {done}/{total}
            </span>
          </p>
        </div>
        <div className="flex items-center -m-1 shrink-0">
          {editing ? (
            <button
              type="button"
              onClick={finishEditing}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-brand-600 hover:bg-brand-500 text-white transition"
            >
              <Check className="w-3.5 h-3.5" />
              {t?.checklistDone || "Done"}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setDraft({ ...checklist, items: [...items] })}
              aria-label={t?.checklistEdit || "Edit"}
              title={t?.checklistEdit || "Edit"}
              className={iconButton}
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          {onDelete && !editing && (
            <button
              type="button"
              onClick={onDelete}
              aria-label={t?.checklistDelete || "Delete checklist"}
              title={t?.checklistDelete || "Delete checklist"}
              className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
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

      <ul className="px-2 pt-2.5" dir="auto">
        {items.map((item, i) => {
          const showSection = item.section && item.section !== lastSection;
          lastSection = item.section;
          return (
            <li key={`${checklist.id}-${i}`}>
              {showSection && (
                <p className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {item.section}
                </p>
              )}
              {editing ? (
                <div className="flex items-center gap-2 px-2 py-1">
                  <input
                    value={item.text}
                    onChange={(e) => editItem(i, e.target.value.slice(0, 200))}
                    aria-label={`${t?.checklistEdit || "Edit"} ${i + 1}`}
                    className="flex-1 min-w-0 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-navy-950/60 px-2.5 py-1.5 text-sm text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    aria-label={t?.checklistRemoveItem || "Remove item"}
                    title={t?.checklistRemoveItem || "Remove item"}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="flex items-start gap-2.5 px-2 py-1.5 rounded-xl text-sm text-slate-700 dark:text-slate-200 cursor-pointer hover:bg-slate-50 dark:hover:bg-white/5 transition">
                  <input
                    type="checkbox"
                    checked={Boolean(item.done)}
                    onChange={() => toggleItem(i)}
                    className="mt-0.5 w-4 h-4 shrink-0 accent-brand-600 cursor-pointer"
                  />
                  <span className={item.done ? "line-through text-slate-400 dark:text-slate-500" : ""}>
                    {item.text}
                  </span>
                </label>
              )}
            </li>
          );
        })}
      </ul>

      <div className="px-3 pt-2 pb-3 flex flex-wrap items-center gap-2">
        <form onSubmit={addItem} className="flex-1 min-w-[12rem] flex items-center gap-1.5">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder={t?.checklistAddItem || "Add an item…"}
            aria-label={t?.checklistAddItem || "Add an item…"}
            dir="auto"
            className="flex-1 min-w-0 rounded-lg border border-dashed border-slate-300 dark:border-white/20 bg-transparent px-2.5 py-1.5 text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-solid focus:border-brand-400 focus:ring-2 focus:ring-brand-400/40"
          />
          <button
            type="submit"
            disabled={!newItem.trim()}
            aria-label={t?.checklistAddItem || "Add an item"}
            className="p-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
        {!editing && done > 0 && (
          <button
            type="button"
            onClick={startAgain}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-500/10 hover:bg-brand-100 dark:hover:bg-brand-500/20 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t?.checklistRestart || "Start again"}
          </button>
        )}
      </div>
    </article>
  );
}
