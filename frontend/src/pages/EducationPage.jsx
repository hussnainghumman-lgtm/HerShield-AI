import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Check } from "lucide-react";
import { EDUCATION_MODULES } from "../data/mockData";
import { useRegion } from "../context/RegionContext";
import { educationPillarImg } from "../assets/pillarImages";
import useEducationProgress from "../hooks/useEducationProgress";
import { lessonIcon, lessonStyle } from "../components/education/lessonVisuals";
import {
  EDU_TOPICS,
  fillTemplate,
  filterModulesByTopic,
  lessonPercent,
  lessonStatus,
  lessonSteps,
  nextLessonToContinue,
  shortLessonTitle,
} from "../utils/educationUtils";

const TOPIC_LABEL_KEYS = {
  all: ["eduTopicAll", "All topics"],
  everyday: ["eduTopicEveryday", "Everyday safety"],
  online: ["eduTopicOnline", "Online safety"],
  support: ["eduTopicSupport", "Helping & boundaries"],
  rights: ["eduTopicRights", "Rights & money"],
};

function ProgressRing({ done, total, label }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const share = total ? done / total : 0;
  return (
    <div className="relative w-24 h-24 shrink-0">
      <svg viewBox="0 0 96 96" className="w-24 h-24 -rotate-90" aria-hidden="true">
        <circle cx="48" cy="48" r={r} fill="none" strokeWidth="10" className="stroke-brand-100 dark:stroke-white/10" />
        {share > 0 && (
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={`${c * share} ${c}`}
            className="stroke-brand-600 dark:stroke-brand-400 transition-all duration-700"
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-extrabold tabular-nums text-navy-900 dark:text-white">
          {done}/{total}
        </span>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{label}</span>
      </div>
    </div>
  );
}

export default function EducationPage() {
  const { t, localizedContent } = useRegion() || {};
  const modules = localizedContent?.educationModules || EDUCATION_MODULES;
  const { completed, steps } = useEducationProgress();
  const [topic, setTopic] = useState("all");

  const cards = useMemo(
    () =>
      filterModulesByTopic(modules, topic).map((mod) => {
        const percent = lessonPercent({
          completed: completed.includes(mod.id),
          furthestStep: steps[mod.id],
          totalSteps: lessonSteps(mod).length,
        });
        return { mod, percent, status: lessonStatus(percent) };
      }),
    [modules, topic, completed, steps]
  );

  const doneCount = modules.filter((m) => completed.includes(m.id)).length;
  const nextUp = nextLessonToContinue(modules, completed, steps);
  const nextStarted = nextUp && steps[nextUp.id] != null;

  const statusLabel = (status, percent) =>
    status === "done"
      ? t?.eduStatusDone || "Done"
      : status === "progress"
        ? `${percent}%`
        : t?.eduStatusNew || "New";
  const ctaLabel = (status) =>
    status === "done"
      ? t?.eduReview || "Review"
      : status === "progress"
        ? t?.eduContinueBtn || "Continue"
        : t?.eduStart || "Start";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <section className="flex flex-wrap gap-6 items-stretch">
        <div className="relative flex-[999_1_520px] min-w-0 overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-950 via-navy-900 to-navy-950 text-white p-8 sm:p-10 shadow-sm">
          <img
            src={educationPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-y-0 right-0 h-full w-2/3 object-cover opacity-40 [mask-image:linear-gradient(to_left,black_30%,transparent)] motion-safe:animate-breathe"
          />
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(167,139,250,.45),transparent_70%)]"
          />
          <div className="relative">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand-200">
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              {t?.eduBadge || "Empowerment Learning Hub"}
            </p>
            <h1 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight">
              {t?.eduHeroTitle || "Learn at your own pace"}
            </h1>
            <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-300">
              {fillTemplate(
                t?.eduHeroSub ||
                  "{count} short lessons on staying safe, your rights and helping others. Pick any card to start.",
                { count: modules.length }
              )}
            </p>
            {nextUp && (
              <Link
                to={`/education/${nextUp.id}`}
                className="mt-6 inline-flex items-center gap-2 max-w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-brand-800 shadow-lg shadow-brand-950/30 hover:-translate-y-0.5 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 transition-all"
              >
                <span className="truncate">
                  {!nextStarted && doneCount === 0
                    ? t?.eduStartFirst || "Start the first lesson"
                    : fillTemplate(t?.eduContinue || "Continue: {title}", {
                        title: shortLessonTitle(nextUp.title),
                      })}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div className="flex-[1_1_300px] rounded-[28px] border border-brand-100 dark:border-white/10 bg-white dark:bg-slate-900 p-6 sm:p-7 flex flex-col gap-5">
          <div className="flex items-center gap-5">
            <ProgressRing done={doneCount} total={modules.length} label={t?.eduDoneWord || "done"} />
            <div>
              <h2 className="text-base font-bold text-navy-900 dark:text-white">
                {t?.eduProgressTitle || "Your progress"}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {t?.eduProgressNote || "Saved on this device. Finish a lesson to earn its badge."}
              </p>
            </div>
          </div>
          <div>
            <p className="sr-only">{t?.eduBadgesLabel || "Badges"}</p>
            <ul className="grid grid-cols-8 gap-1.5">
              {modules.map((mod) => {
                const Icon = lessonIcon(mod.id);
                const earned = completed.includes(mod.id);
                return (
                  <li key={mod.id}>
                    <span
                      title={earned ? shortLessonTitle(mod.title) : undefined}
                      className={`flex w-full aspect-square items-center justify-center rounded-lg sm:rounded-xl transition ${
                        earned
                          ? `${lessonStyle(mod.id).tile} motion-safe:animate-chat-in`
                          : "border-2 border-dashed border-brand-200 dark:border-white/15"
                      }`}
                    >
                      {earned && <Icon className="w-1/2 h-1/2" aria-label={shortLessonTitle(mod.title)} />}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      <nav aria-label={t?.eduTopicAll || "All topics"} className="flex flex-wrap gap-2.5">
        {["all", ...EDU_TOPICS].map((id) => {
          const [key, fallback] = TOPIC_LABEL_KEYS[id];
          const active = topic === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTopic(id)}
              aria-pressed={active}
              className={`min-h-[44px] px-5 rounded-full text-sm font-semibold border transition ${
                active
                  ? "bg-brand-700 border-brand-700 text-white shadow-md shadow-brand-700/25"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-400 hover:text-brand-700 dark:hover:text-brand-200"
              }`}
            >
              {t?.[key] || fallback}
            </button>
          );
        })}
      </nav>

      <ul className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cards.map(({ mod, percent, status }, index) => {
          const Icon = lessonIcon(mod.id);
          const style = lessonStyle(mod.id);
          return (
            <li
              key={mod.id}
              className="motion-safe:animate-msg-in"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <Link
                to={`/education/${mod.id}`}
                className="group h-full flex flex-col overflow-hidden rounded-3xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition-all duration-200"
              >
                <div className={`relative h-32 flex items-center justify-center ${style.tile}`}>
                  <Icon
                    className="w-11 h-11 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span
                    className={`absolute top-3 end-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                      status === "done"
                        ? "bg-emerald-700 text-white"
                        : "bg-white/90 dark:bg-slate-900/80 text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {status === "done" && <Check className="w-3 h-3" aria-hidden="true" />}
                    {statusLabel(status, percent)}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {mod.level} · {mod.duration}
                  </p>
                  <h2 className="text-[17px] font-bold leading-snug text-navy-900 dark:text-white">
                    {shortLessonTitle(mod.title)}
                  </h2>
                  <p className="flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                    {mod.description}
                  </p>
                  <div className="mt-1.5 h-1.5 rounded-full bg-slate-100 dark:bg-white/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        status === "done" ? "bg-emerald-600" : "bg-brand-600"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                  <span className="mt-1.5 inline-flex items-center gap-1.5 group-hover:gap-2.5 text-sm font-bold text-brand-700 dark:text-brand-300 transition-all">
                    {ctaLabel(status)}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
