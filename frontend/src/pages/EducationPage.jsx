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
import {
  educationPillarImg,
  getArtworkForTopic,
} from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";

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
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center shadow-sm">
        <img
          src={educationPillarImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
        />
        <div className="relative z-10">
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

        <div className="relative z-10 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 min-w-[210px]">
          <p className="text-xs text-brand-100 font-medium tabular-nums">
            {t?.eduProgressLabel || "Saved Browser Progress"} ({completedIds.length}/{modules.length})
          </p>
          <p className="text-2xl font-bold mt-1 tabular-nums">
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
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
              selectedLevel === lvl
                ? "bg-brand-700 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {lvl === ALL_FILTER ? t?.resAll || "All" : lvl}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visibleModules.map((mod, index) => {
          const isExpanded = expandedId === mod.id;
          const isDone = completedIds.includes(mod.id);
          const artwork = getArtworkForTopic(
            `${mod.title} ${mod.description}`,
            educationPillarImg,
            index
          );

          return (
            <ModuleArtworkCard
              key={mod.id}
              image={artwork.image}
              imagePosition={artwork.position}
              scrimVariant="standard"
              interactive
            >
              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2 text-xs">
                    <span className="font-semibold text-brand-200">
                      {mod.level}
                    </span>
                    <span aria-hidden="true" className="text-slate-400">
                      ·
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-300">
                      <Clock className="w-3.5 h-3.5 text-brand-200" />
                      {mod.duration}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-slate-200 mt-1.5 leading-relaxed max-w-3xl">
                    {mod.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleComplete(mod.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap border backdrop-blur-md transition ${
                      isDone
                        ? "bg-emerald-500/25 text-emerald-200 border-emerald-400/50"
                        : "bg-white/10 text-white border-white/20 hover:bg-white/20"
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
                    className="p-2 rounded-xl border border-white/20 bg-white/10 backdrop-blur-md text-white hover:bg-white/20 transition"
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
                <div className="px-6 pb-6 pt-4 border-t border-white/15 bg-navy-950/45 backdrop-blur-sm space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-brand-200 mb-2">
                      {t?.eduKeyTakeaways || "Key Takeaways"}
                    </p>
                    <ul className="space-y-2 text-sm text-slate-100 list-disc ps-5">
                      {mod.keyTakeaways.map((point, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {mod.scenarioTip && (
                    <div className="bg-white/[0.08] backdrop-blur-md border border-brand-300/30 rounded-xl p-4 flex items-start gap-2.5 text-xs text-slate-100">
                      <Lightbulb className="w-4 h-4 text-brand-200 shrink-0 mt-0.5" />
                      <div className="leading-relaxed">
                        <span className="font-semibold text-brand-200">
                          {t?.eduScenarioTip || "Scenario Practice Tip:"}{" "}
                        </span>
                        {mod.scenarioTip}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </ModuleArtworkCard>
          );
        })}
      </div>
    </div>
  );
}

