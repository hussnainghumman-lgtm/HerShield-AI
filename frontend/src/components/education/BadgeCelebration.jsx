import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

// Sparks fly out from the badge in a circle (positions are fixed, so the
// burst looks the same every time).
const SPARKS = Array.from({ length: 14 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const dist = 140 + (i % 3) * 26;
  return {
    dx: `${Math.round(Math.cos(angle) * dist)}px`,
    dy: `${Math.round(Math.sin(angle) * dist)}px`,
    color: ["#2dd4bf", "#f472b6", "#fbbf24", "#a78bfa"][i % 4],
    size: 8 + (i % 3) * 3,
    delay: (i % 4) * 60,
  };
});

/**
 * Pop-up shown once when a lesson badge is earned: the badge pops into the
 * middle of the screen, glows and throws a few sparks. Respects
 * "reduce motion" (then it simply appears). Esc, the button or a click
 * outside closes it.
 */
export default function BadgeCelebration({ icon: Icon, lessonTitle, earned, total, nextMod, onClose, t }) {
  const primaryRef = useRef(null);

  useEffect(() => {
    const previous = document.activeElement;
    primaryRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous && typeof previous.focus === "function") previous.focus();
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-6">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm motion-safe:animate-msg-in cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="badge-celebration-title"
        className="relative w-full max-w-sm rounded-[32px] bg-white dark:bg-slate-900 px-6 pt-10 pb-6 text-center shadow-2xl motion-safe:animate-chat-in"
      >
        <div className="relative mx-auto mb-6 flex h-36 w-36 items-center justify-center">
          {/* glow rings */}
          <span aria-hidden="true" className="absolute inset-0 rounded-full border-4 border-teal-300/70 motion-safe:animate-badge-ring" />
          <span aria-hidden="true" className="absolute inset-0 rounded-full border-4 border-amber-300/60 motion-safe:animate-badge-ring [animation-delay:1100ms]" />
          {/* the badge: pops in, then glows */}
          <span className="relative flex h-32 w-32 motion-safe:animate-badge-pop">
            <span aria-hidden="true" className="absolute inset-0 rounded-full shadow-[0_0_32px_8px_rgba(45,212,191,0.5)] motion-safe:animate-badge-glow" />
            <span className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-teal-400 via-emerald-500 to-teal-700 ring-4 ring-white dark:ring-slate-900">
              <span className="absolute inset-2 rounded-full border-2 border-dashed border-white/40" aria-hidden="true" />
              {Icon && <Icon className="relative w-14 h-14 text-white drop-shadow" aria-hidden="true" />}
              <span
                aria-hidden="true"
                className="absolute -inset-y-6 left-0 w-10 bg-white/50 blur-md -translate-x-[120%] motion-safe:animate-badge-shine motion-reduce:hidden"
              />
            </span>
          </span>
          {/* sparks, drawn on top so they burst out of the badge */}
          {SPARKS.map((s, i) => (
            <span
              key={i}
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 -ml-1 -mt-1 rounded-full opacity-0 motion-safe:animate-badge-spark"
              style={{ "--dx": s.dx, "--dy": s.dy, width: s.size, height: s.size, background: s.color, animationDelay: `${250 + s.delay}ms` }}
            />
          ))}
        </div>

        <p className="text-xs font-bold uppercase tracking-widest text-teal-700 dark:text-teal-300">
          {fill(t?.eduBadgeCount || "{n} of {total} badges", { n: earned, total })}
        </p>
        <h2 id="badge-celebration-title" className="mt-1 text-2xl font-extrabold tracking-tight text-navy-900 dark:text-white">
          {t?.eduBadgeEarned || "Badge earned"}
        </h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{lessonTitle}</p>

        <div className="mt-6 flex flex-col gap-2">
          {nextMod ? (
            <Link
              ref={primaryRef}
              to={`/education/${nextMod.id}`}
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold shadow-md shadow-brand-700/25 transition"
            >
              {t?.eduNextLesson || "Next lesson"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          ) : (
            <Link
              ref={primaryRef}
              to="/education"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold shadow-md shadow-brand-700/25 transition"
            >
              {t?.eduAllLessons || "All lessons"}
            </Link>
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-full text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition"
          >
            {t?.cardClose || "Close"}
          </button>
        </div>
      </div>
    </div>
  );
}
