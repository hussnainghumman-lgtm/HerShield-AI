import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import LessonHelpBox from "../components/education/LessonHelpBox";
import BadgeCelebration from "../components/education/BadgeCelebration";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Lightbulb,
  RotateCcw,
} from "lucide-react";
import { EDUCATION_MODULES } from "../data/mockData";
import { useRegion } from "../context/RegionContext";
import useEducationProgress from "../hooks/useEducationProgress";
import { lessonIcon, lessonStyle } from "../components/education/lessonVisuals";
import {
  fillTemplate,
  lessonSteps,
  quizForModule,
} from "../utils/educationUtils";

// Keyed by lesson so moving to the next lesson starts fresh.
export default function EducationLessonPage() {
  const { moduleId } = useParams();
  return <Lesson key={moduleId} moduleId={moduleId} />;
}

function Lesson({ moduleId }) {
  const { t, localizedContent } = useRegion() || {};
  const modules = localizedContent?.educationModules || EDUCATION_MODULES;
  const index = modules.findIndex((m) => m.id === moduleId);
  const mod = index >= 0 ? modules[index] : null;
  const nextMod = index >= 0 ? modules[index + 1] : null;

  const { completed, steps: reached, reachStep, complete, restart } = useEducationProgress();
  const steps = useMemo(() => lessonSteps(mod), [mod]);
  const quiz = quizForModule(mod);
  const isDone = mod ? completed.includes(mod.id) : false;

  // Reopen where the reader left off; a finished lesson starts at step 1.
  const [step, setStep] = useState(() => {
    if (!mod || completed.includes(mod.id)) return 0;
    return Math.min(reached[mod.id] ?? 0, Math.max(0, lessonSteps(mod).length - 1));
  });
  const [pick, setPick] = useState(isDone && quiz ? quiz.answer : null);
  // Badge pop-up, shown once right after finishing the lesson.
  const [celebrate, setCelebrate] = useState(false);
  const closeCelebration = useCallback(() => setCelebrate(false), []);

  useEffect(() => {
    if (mod) reachStep(mod.id, step);
  }, [mod, step, reachStep]);

  if (!mod) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-lg font-semibold text-navy-900 dark:text-white">
          {t?.eduNotFound || "We couldn't find that lesson."}
        </p>
        <Link to="/education" className="inline-flex items-center gap-2 font-bold text-brand-700 dark:text-brand-300">
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          {t?.eduAllLessons || "All lessons"}
        </Link>
      </div>
    );
  }

  const Icon = lessonIcon(mod.id);
  const style = lessonStyle(mod.id);
  const current = steps[step];
  const isLast = step === steps.length - 1;
  const answeredRight = quiz ? pick === quiz.answer : true;
  const canFinish = isLast && answeredRight;

  const finish = () => {
    if (!canFinish) return;
    complete(mod.id);
    setCelebrate(true);
  };
  const startAgain = () => {
    restart(mod.id);
    setPick(null);
    setStep(0);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <Link
            to="/education"
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-brand-400 transition shrink-0"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            {t?.eduAllLessons || "All lessons"}
          </Link>
          <span className={`hidden sm:flex w-12 h-12 shrink-0 items-center justify-center rounded-2xl ${style.tile}`}>
            <Icon className="w-6 h-6" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-navy-900 dark:text-white">
              {mod.title}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {mod.level} · {mod.duration}
            </p>
          </div>
        </div>
        <ol className="flex items-center gap-1.5">
          {steps.map((_, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setStep(i)}
                aria-label={fillTemplate(t?.eduStepOf || "Step {n} of {total}", { n: i + 1, total: steps.length })}
                aria-current={i === step ? "step" : undefined}
                className="flex items-center h-6"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    i === step ? "w-8 bg-brand-600" : i < step ? "w-2 bg-brand-600" : "w-2 bg-brand-200 dark:bg-white/15"
                  }`}
                />
              </button>
            </li>
          ))}
        </ol>
      </header>

      <div className="flex flex-wrap gap-6 items-start">
        <div className="flex-[999_1_560px] min-w-0 flex flex-col gap-6">
        <section className="min-w-0 flex flex-col overflow-hidden rounded-[28px] border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900">
          <div className={`relative h-48 sm:h-56 flex items-center justify-center bg-gradient-to-br ${style.hero}`}>
            <span aria-hidden="true" className="absolute w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-white/60 dark:bg-white/5" />
            <span key={step} className="relative motion-safe:animate-msg-in">
              {current?.kind === "practice" ? (
                <Lightbulb className="w-20 h-20 sm:w-24 sm:h-24" strokeWidth={1.4} aria-hidden="true" />
              ) : (
                <Icon className="w-20 h-20 sm:w-24 sm:h-24" strokeWidth={1.4} aria-hidden="true" />
              )}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-3 p-6 sm:p-8">
            <p className="text-sm font-bold text-brand-700 dark:text-brand-300">
              {fillTemplate(t?.eduStepOf || "Step {n} of {total}", { n: step + 1, total: steps.length })}
              {current?.kind === "practice" && ` · ${t?.eduPractise || "Practise it"}`}
            </p>
            <p
              key={`text-${step}`}
              aria-live="polite"
              className="text-xl sm:text-2xl font-bold leading-snug text-navy-900 dark:text-white motion-safe:animate-msg-in"
            >
              {current?.text}
            </p>
            <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="min-h-[48px] px-5 rounded-full border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-brand-400 disabled:opacity-40 disabled:hover:border-slate-200 transition"
              >
                {t?.eduBack || "Back"}
              </button>
              {!isLast && (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold shadow-md shadow-brand-700/25 transition"
                >
                  {t?.eduNext || "Next"}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </button>
              )}
              {isLast && !isDone && (
                <button
                  type="button"
                  onClick={finish}
                  disabled={!canFinish}
                  className="min-h-[48px] px-6 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold shadow-md shadow-brand-700/25 disabled:bg-brand-300 disabled:shadow-none dark:disabled:bg-brand-900 transition"
                >
                  {t?.eduFinish || "Finish lesson"}
                </button>
              )}
              {isLast && isDone && nextMod && (
                <Link
                  to={`/education/${nextMod.id}`}
                  className="inline-flex items-center gap-2 min-h-[48px] px-6 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold shadow-md shadow-brand-700/25 transition"
                >
                  {t?.eduNextLesson || "Next lesson"}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
              )}
              {isLast && !isDone && !canFinish && (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {t?.eduFinishHint || "Answer the question to finish this lesson."}
                </p>
              )}
            </div>
          </div>
        </section>

          <LessonHelpBox lessonId={mod.id} />
        </div>

        <div className="flex-[1_1_340px] min-w-0 flex flex-col gap-6">
          {quiz && (
            <section className="rounded-[28px] border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900 p-6 flex flex-col gap-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-amber-700 dark:text-amber-300">
                <Lightbulb className="w-4 h-4" aria-hidden="true" />
                {t?.eduQuizTitle || "What would you do?"}
              </h2>
              <p className="text-[15px] font-semibold leading-relaxed text-navy-900 dark:text-white">
                {quiz.question}
              </p>
              <div className="flex flex-col gap-2.5" role="group" aria-label={quiz.question}>
                {quiz.options.map((option, i) => {
                  const chosen = pick === i;
                  const right = chosen && i === quiz.answer;
                  const wrong = chosen && i !== quiz.answer;
                  return (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setPick(i)}
                      aria-pressed={chosen}
                      className={`text-start min-h-[48px] px-4 py-3 rounded-2xl border-2 text-sm leading-relaxed transition ${
                        right
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100"
                          : wrong
                            ? "border-rose-600 bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100"
                            : "border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-brand-400"
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {pick !== null && (
                <p
                  aria-live="polite"
                  className={`rounded-2xl px-4 py-3 text-sm leading-relaxed motion-safe:animate-msg-in ${
                    pick === quiz.answer
                      ? "bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-100"
                      : "bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-100"
                  }`}
                >
                  <strong className="font-bold">
                    {pick === quiz.answer
                      ? t?.eduQuizRight || "Good call."
                      : t?.eduQuizWrong || "Not quite. Try another answer."}
                  </strong>{" "}
                  {pick === quiz.answer && quiz.explanation}
                </p>
              )}
            </section>
          )}

          {!isDone && (
            <p className="flex items-start gap-2.5 px-2 text-sm text-slate-500 dark:text-slate-400">
              <Award className="w-4 h-4 mt-0.5 shrink-0 text-brand-400" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-slate-700 dark:text-slate-200">
                  {t?.eduBadgeLocked || "Earn this lesson's badge"}
                </strong>{" "}
                · {t?.eduBadgeLockedText || "Reach the last step and answer the question to unlock it."}
              </span>
            </p>
          )}

          {isDone && (
          <section
            className={`rounded-[28px] p-5 flex flex-col gap-3 transition ${
              isDone
                ? "bg-emerald-50 border border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/30"
                : "bg-white dark:bg-slate-900 border border-dashed border-brand-200 dark:border-white/15"
            }`}
          >
            <div className="flex items-center gap-4">
              <span
                className={`flex w-14 h-14 shrink-0 items-center justify-center rounded-2xl ${
                  isDone ? "bg-emerald-600 text-white" : "bg-brand-50 text-brand-400 dark:bg-white/5"
                }`}
              >
                {isDone ? <Icon className="w-7 h-7" aria-hidden="true" /> : <Award className="w-7 h-7" aria-hidden="true" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold text-navy-900 dark:text-white">
                  {isDone ? t?.eduBadgeEarned || "Badge earned" : t?.eduBadgeLocked || "Earn this lesson's badge"}
                </p>
                <p className="mt-0.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {isDone
                    ? t?.eduBadgeEarnedText || "Added to your progress on the Education page."
                    : t?.eduBadgeLockedText || "Reach the last step and answer the question to unlock it."}
                </p>
              </div>
            </div>
            {isDone && (
              <button
                type="button"
                onClick={startAgain}
                className="self-start inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full text-sm font-semibold text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-500/10 transition"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                {t?.eduStartAgain || "Start again"}
              </button>
            )}
          </section>
          )}

        </div>
      </div>
      {celebrate && (
        <BadgeCelebration
          icon={Icon}
          lessonTitle={mod.title}
          earned={completed.length}
          total={modules.length}
          nextMod={nextMod}
          onClose={closeCelebration}
          t={t}
        />
      )}
    </div>
  );
}
