import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { NotebookPen, CheckSquare, Plus } from "lucide-react";
import { useRegion } from "../context/RegionContext";

const INITIAL_NOTES = [
  "Review weekly transit timetable and express bus departure times",
  "Finish reading chapter 4 notes for evening study session",
  "Pick up groceries and pharmacy essentials on the way home",
  "Check weekend library study room reservation",
];

export default function FocusNotesPage() {
  const navigate = useNavigate();
  const { t, localizedContent } = useRegion() || {};
  const starterNotes = localizedContent?.focusNotes || INITIAL_NOTES;
  const [customNotes, setCustomNotes] = useState([]);
  const [draft, setDraft] = useState("");

  const notes = [...customNotes, ...starterNotes];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = t?.focusTitle || "Daily Study & Transit Notes";
    return () => {
      document.title = previousTitle;
    };
  }, [t?.focusTitle]);

  const handleAddNote = (e) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    setCustomNotes((prev) => [cleaned, ...prev.slice(0, 10)]);
    setDraft("");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <NotebookPen className="w-5 h-5 text-slate-700" />
            <h1 className="text-lg font-semibold text-slate-900">
              {t?.focusTitle || "Daily Study & Transit Notes"}
            </h1>
          </div>
          <span className="text-xs text-slate-500">
            {t?.focusPersonal || "Personal Scratchpad"}
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-8 space-y-6">
        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t?.focusPlaceholder || "Add a quick reminder or study task..."}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" />
            {t?.focusAdd || "Add"}
          </button>
        </form>

        <section className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
          {notes.map((note, idx) => (
            <div key={`${idx}-${note.slice(0, 16)}`} className="px-5 py-3.5 flex items-start gap-3">
              <CheckSquare className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
              <p className="text-sm text-slate-700">{note}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="max-w-3xl w-full mx-auto px-6 py-6 flex items-center justify-between text-xs text-slate-400">
        <span>{t?.focusFooter || "Local browser scratchpad — notes clear on reload"}</span>
        <button
          type="button"
          onClick={() => navigate("/", { replace: true })}
          className="text-slate-500 hover:text-slate-800 underline transition"
        >
          {t?.trackReturnHome || "Return to HerShield AI"}
        </button>
      </footer>
    </div>
  );
}
