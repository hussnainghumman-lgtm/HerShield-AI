import React, { useState, useEffect } from "react";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronUp,
  Lightbulb,
} from "lucide-react";
import { EDUCATION_MODULES } from "../data/mockData";
import { useRegion } from "../context/RegionContext";

const EDU_PROGRESS_KEY = "hershield_edu_completed";
const ALL_FILTER = "__ALL__";

export default function EducationPage() {
  const { language, t, localizedContent } = useRegion() || {};
  const modules = localizedContent?.educationModules || EDUCATION_MODULES;

  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(EDU_PROGRESS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [expandedId, setExpandedId] = useState(modules[0]?.id || null);
  const [selectedLevel, setSelectedLevel] = useState(ALL_FILTER);

  useEffect(() => {
    setSelectedLevel(ALL_FILTER);
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(EDU_PROGRESS_KEY, JSON.stringify(completedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedIds]);

  const toggleComplete = (id) => {
    setCompletedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const levels = [ALL_FILTER, ...new Set(modules.map((m) => m.level))];
  const visibleModules =
    selectedLevel === ALL_FILTER
      ? modules
      : modules.filter((m) => m.level === selectedLevel);

  const progress = Math.round(
    (completedIds.length / modules.length) * 100
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-gradient-to-r from-navy-900 to-brand-800 text-white rounded-2xl p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center">
        <div>
          <div className="flex items-center gap-2 text-brand-200 text-sm font-semibold mb-2">
            <BookOpen className="w-4 h-4" />
            {t?.eduBadge || "Empowerment Learning Hub"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.eduTitle || "Education & Awareness"}
          </h1>
          <p className="text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
            {t?.eduSubtitle ||
              "Practical, self-paced modules covering women's rights, situational awareness, self-defence basics, digital safety, boundaries, and reporting literacy."}{" "}
            ({modules.length})
          </p>
        </div>

        <div className="bg-white/10 border border-white/20 rounded-xl p-4 min-w-[210px]">
          <p className="text-xs text-brand-100 font-medium">
            {t?.eduProgressLabel || "Saved Browser Progress"} ({completedIds.length}/{modules.length})
          </p>
          <p className="text-2xl font-bold mt-1">
            {progress}
            {t?.eduCompleteSuffix || "% Complete"}
          </p>
          <div className="w-full h-2 bg-white/20 rounded-full mt-2 overflow-hidden">
            <div
              className="h-full bg-brand-200 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Level Filter */}
      <div className="flex flex-wrap gap-2">
        {levels.map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setSelectedLevel(lvl)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              selectedLevel === lvl
                ? "bg-brand-700 text-white"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {lvl === ALL_FILTER ? t?.resAll || "All" : lvl}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleModules.map((mod) => {
          const isExpanded = expandedId === mod.id;
          const isDone = completedIds.includes(mod.id);

          return (
            <div
              key={mod.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm"
            >
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300">
                      {mod.level}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="w-3.5 h-3.5" />
                      {mod.duration}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-navy-900 dark:text-slate-100">{mod.title}</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{mod.description}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(mod.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                      isDone
                        ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                        : "bg-slate-100 dark:bg-slate-800 text-navy-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isDone
                      ? t?.eduCompletedBtn || "Completed"
                      : t?.eduMarkCompleteBtn || "Mark Complete"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : mod.id)}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    aria-label="Toggle module details"
                  >
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="px-6 pb-6 pt-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 space-y-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-navy-700 dark:text-slate-300 mb-2">
                      {t?.eduKeyTakeaways || "Key Takeaways"}
                    </p>
                    <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300 list-disc ps-5">
                      {mod.keyTakeaways.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ul>
                  </div>

                  {mod.scenarioTip && (
                    <div className="bg-white dark:bg-slate-900 border border-brand-200 dark:border-brand-800 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-navy-800 dark:text-slate-200">
                      <Lightbulb className="w-4 h-4 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold text-brand-800 dark:text-brand-300">
                          {t?.eduScenarioTip || "Scenario Practice Tip:"}{" "}
                        </span>
                        {mod.scenarioTip}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
