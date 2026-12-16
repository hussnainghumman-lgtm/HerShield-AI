import React, { useEffect, useRef, useState } from "react";
import {
  Trash2,
  ListChecks,
  Pencil,
  Check,
  Plus,
  RotateCcw,
  X,
  Download,
  Printer,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import ChecklistOrigin from "./ChecklistOrigin";
import { checklistProgress } from "../../utils/chatUtils";
import {
  checklistToText,
  checklistFileName,
  checklistToPrintHtml,
} from "../../utils/checklistExport";

const RTL_LANGUAGES = new Set(["ar", "ur"]);

function downloadText(checklist) {
  const blob = new Blob([checklistToText(checklist)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = checklistFileName(checklist, "txt");
  link.click();
  URL.revokeObjectURL(url);
}

// Prints from a hidden frame, so no new tab opens. The print dialog also offers "Save as PDF".
function printChecklist(checklist, options) {
  const frame = document.createElement("iframe");
  frame.setAttribute("aria-hidden", "true");
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;right:0;bottom:0";
  frame.srcdoc = checklistToPrintHtml(checklist, options);
  frame.onload = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    window.setTimeout(() => frame.remove(), 1000);
  };
  document.body.appendChild(frame);
}

/**
 * A saved checklist you can keep using:
 * - tick items off; add an item to any section (+ next to its heading) or at the end
 * - "Start again" unticks everything so it can be reused, e.g. every trip
 * - download as text, or print / save as PDF
 * - Edit mode: rename it, change items, move them up/down, remove them (saved with "Done")
 * Every saved change is passed to onChange(updatedChecklist).
 */
export default function ChecklistCard({ checklist, onChange, onDelete, className = "" }) {
  const { t, language } = useRegion() || {};
  // While editing, changes go to a draft and are saved once with "Done"
  const [draft, setDraft] = useState(null);
  const editing = draft !== null;
  const [newItem, setNewItem] = useState("");
  const [addingTo, setAddingTo] = useState(null); // section name being added to
  const [sectionItem, setSectionItem] = useState("");
  const sectionInputRef = useRef(null);
  useEffect(() => {
    if (addingTo !== null) sectionInputRef.current?.focus();
  }, [addingTo]);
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

  // Moving past a heading moves the item into the neighbouring section.
  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const item = next[index];
    const neighbour = next[target];
    if ((neighbour.section || "") !== (item.section || "")) {
      next[index] = { ...item, section: neighbour.section || "" };
    } else {
      next[index] = neighbour;
      next[target] = item;
    }
    setItems(next);
  };

  const insertItem = (text, section) => {
    const clean = text.trim().slice(0, 200);
    if (!clean) return;
    const lastIndexInSection = items.reduce(
      (found, item, i) => ((item.section || "") === section ? i : found),
      -1
    );
    const next = [...items];
    next.splice(lastIndexInSection === -1 ? next.length : lastIndexInSection + 1, 0, {
      text: clean,
      done: false,
      section,
    });
    setItems(next);
  };

  const addAtEnd = (e) => {
    e.preventDefault();
    const lastSection = items.length ? items[items.length - 1].section || "" : "";
    insertItem(newItem, lastSection);
    setNewItem("");
  };

  const addToSection = (e) => {
    e.preventDefault();
    insertItem(sectionItem, addingTo);
    setSectionItem("");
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
  const smallInput =
    "flex-1 min-w-0 rounded-lg border bg-white dark:bg-navy-950/60 px-2.5 py-1.5 text-sm text-slate-700 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400/50";
  const addButton =
    "p-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/10 transition";

  // Render in sections, keeping each item's index in the full list
  const groups = [];
  items.forEach((item, index) => {
    const section = item.section || "";
    const last = groups[groups.length - 1];
    if (last && last.section === section) last.entries.push({ item, index });
    else groups.push({ section, entries: [{ item, index }] });
  });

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
              className={`${smallInput} w-full font-semibold border-brand-300 dark:border-brand-400/40`}
            />
          ) : (
            <h3 dir="auto" className="font-semibold text-navy-950 dark:text-white leading-snug">
              {checklist.title}
            </h3>
          )}
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            <ChecklistOrigin checklist={checklist} t={t} />
            <span>
              {savedOn && `${savedOn} · `}
              <span className="tabular-nums">
                {done}/{total}
              </span>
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
            <>
              <button
                type="button"
                onClick={() => downloadText(checklist)}
                aria-label={t?.checklistDownload || "Download"}
                title={t?.checklistDownload || "Download"}
                className={iconButton}
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  printChecklist(checklist, {
                    lang: language || "en",
                    dir: RTL_LANGUAGES.has(language) ? "rtl" : "ltr",
                    footer: "HerShield AI",
                  })
                }
                aria-label={t?.checklistPrint || "Print or save as PDF"}
                title={t?.checklistPrint || "Print or save as PDF"}
                className={iconButton}
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingTo(null);
                  setDraft({ ...checklist, items: [...items] });
                }}
                aria-label={t?.checklistEdit || "Edit"}
                title={t?.checklistEdit || "Edit"}
                className={iconButton}
              >
                <Pencil className="w-4 h-4" />
              </button>
              {onDelete && (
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
            </>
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

      <div className="px-2 pt-2.5" dir="auto">
        {groups.map((group, gi) => (
          <div key={`${checklist.id}-g${gi}`}>
            {group.section && (
              <div className="flex items-center justify-between gap-2 px-2 pt-2 pb-1">
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  {group.section}
                </p>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingTo(addingTo === group.section ? null : group.section);
                      setSectionItem("");
                    }}
                    aria-label={`${t?.checklistAddToSection || "Add to this section"}: ${group.section}`}
                    title={t?.checklistAddToSection || "Add to this section"}
                    className="inline-flex items-center gap-1 px-1.5 py-1 rounded-md text-[11px] font-semibold text-slate-400 hover:text-brand-700 hover:bg-brand-50 dark:hover:text-brand-200 dark:hover:bg-white/10 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}
            <ul>
              {group.entries.map(({ item, index }) => (
                <li key={`${checklist.id}-${index}`}>
                  {editing ? (
                    <div className="flex items-center gap-1 px-2 py-1">
                      <div className="flex flex-col">
                        <button
                          type="button"
                          onClick={() => moveItem(index, -1)}
                          disabled={index === 0}
                          aria-label={t?.checklistMoveUp || "Move up"}
                          title={t?.checklistMoveUp || "Move up"}
                          className="p-0.5 rounded text-slate-400 hover:text-brand-700 dark:hover:text-brand-200 disabled:opacity-30 transition"
                        >
                          <ChevronUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(index, 1)}
                          disabled={index === items.length - 1}
                          aria-label={t?.checklistMoveDown || "Move down"}
                          title={t?.checklistMoveDown || "Move down"}
                          className="p-0.5 rounded text-slate-400 hover:text-brand-700 dark:hover:text-brand-200 disabled:opacity-30 transition"
                        >
                          <ChevronDown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <input
                        value={item.text}
                        onChange={(e) => editItem(index, e.target.value.slice(0, 200))}
                        aria-label={`${t?.checklistEdit || "Edit"} ${index + 1}`}
                        className={`${smallInput} border-slate-200 dark:border-white/15`}
                      />
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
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
                        onChange={() => toggleItem(index)}
                        className="mt-0.5 w-4 h-4 shrink-0 accent-brand-600 cursor-pointer"
                      />
                      <span className={item.done ? "line-through text-slate-400 dark:text-slate-500" : ""}>
                        {item.text}
                      </span>
                    </label>
                  )}
                </li>
              ))}
            </ul>
            {!editing && group.section && addingTo === group.section && (
              <form onSubmit={addToSection} className="flex items-center gap-1.5 px-2 py-1.5">
                <input
                  ref={sectionInputRef}
                  value={sectionItem}
                  onChange={(e) => setSectionItem(e.target.value)}
                  placeholder={t?.checklistAddItem || "Add an item…"}
                  aria-label={`${t?.checklistAddToSection || "Add to this section"}: ${group.section}`}
                  dir="auto"
                  className={`${smallInput} border-brand-300 dark:border-brand-400/40`}
                />
                <button
                  type="submit"
                  disabled={!sectionItem.trim()}
                  aria-label={t?.checklistAddItem || "Add an item"}
                  className={addButton}
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        ))}
      </div>

      <div className="px-3 pt-2 pb-3 flex flex-wrap items-center gap-2">
        <form onSubmit={addAtEnd} className="flex-1 min-w-[12rem] flex items-center gap-1.5">
          <input
            value={newItem}
            onChange={(e) => setNewItem(e.target.value)}
            placeholder={t?.checklistAddItem || "Add an item…"}
            aria-label={t?.checklistAddItem || "Add an item…"}
            dir="auto"
            className={`${smallInput} bg-transparent border-dashed border-slate-300 dark:border-white/20 focus:border-solid focus:border-brand-400`}
          />
          <button
            type="submit"
            disabled={!newItem.trim()}
            aria-label={t?.checklistAddItem || "Add an item"}
            className={addButton}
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
