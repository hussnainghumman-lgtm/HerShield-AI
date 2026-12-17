import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Compass, X, ArrowRight, ArrowLeft } from "lucide-react";
import { useRegion } from "../../context/RegionContext";

const DONE_KEY = "hershield_tour_done";

// The first matching element that is actually on screen (e.g. desktop vs phone menu).
function findTarget(name) {
  return [...document.querySelectorAll(`[data-tour="${name}"]`)].find((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

function readDone() {
  try {
    return localStorage.getItem(DONE_KEY) === "1";
  } catch {
    return false;
  }
}
function saveDone() {
  try {
    localStorage.setItem(DONE_KEY, "1");
  } catch {
    // ignore
  }
}

/**
 * A short, optional tour for first-time visitors. A small chip offers it once;
 * it never opens by itself and never covers the SOS button. ?tour=1 restarts it.
 */
export default function FirstVisitTour({ enabled = true }) {
  const { t } = useRegion() || {};
  const [params, setParams] = useSearchParams();
  const [chip, setChip] = useState(false);
  const [step, setStep] = useState(-1);
  const [rect, setRect] = useState(null);
  const cardRef = useRef(null);

  const steps = [
    { target: "sos", title: t?.tourSosTitle || "SOS", text: t?.tourSosText || "Opens a message with your location for the people you choose. HerShield never calls anyone by itself." },
    { target: "quick-exit", title: t?.tourExitTitle || "Quick Exit", text: t?.tourExitText || "Switches straight to a harmless study page if someone looks at your screen. You can also press Esc twice." },
    { target: "location", title: t?.tourLocTitle || "Help nearby", text: t?.tourLocText || "Find police, hospitals, pharmacies and women's support near you, with walking routes." },
    { target: "region", title: t?.tourRegionTitle || "Your country and language", text: t?.tourRegionText || "Check that this shows your country, so the emergency numbers are right for you." },
  ];

  // Offer the chip once, a moment after the first visit.
  useEffect(() => {
    if (!enabled || readDone()) return undefined;
    const id = window.setTimeout(() => setChip(true), 1500);
    return () => window.clearTimeout(id);
  }, [enabled]);

  // ?tour=1 (from the footer) starts it again.
  useEffect(() => {
    if (!params.get("tour")) return undefined;
    setChip(false);
    const next = new URLSearchParams(params);
    next.delete("tour");
    setParams(next, { replace: true });
    // Wait for the page to settle (the router scrolls to the top first).
    window.setTimeout(() => setStep(0), 700);
    return undefined;
  }, [params, setParams]);

  const finish = useCallback(() => {
    saveDone();
    setStep(-1);
    setChip(false);
  }, []);

  const place = useCallback(() => {
    if (step < 0) return;
    const el = findTarget(steps[step].target);
    if (!el) return setRect(null);
    const r = el.getBoundingClientRect();
    setRect({ top: r.top, left: r.left, width: r.width, height: r.height });
  }, [step]);

  useEffect(() => {
    if (step < 0) return undefined;
    const el = findTarget(steps[step].target);
    if (el) {
      // Phones: put the part near the top, the card docks at the bottom.
      const narrow = window.innerWidth < 640;
      const r = el.getBoundingClientRect();
      const y = narrow ? r.top + window.scrollY - 80 : r.top + window.scrollY - Math.max(80, (window.innerHeight - r.height) / 2);
      const header = steps[step].target === "region" || steps[step].target === "quick-exit";
      window.scrollTo({ top: header ? 0 : Math.max(0, y), behavior: "smooth" });
    }
    const id = window.setTimeout(place, 450);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, { passive: true });
    const onKey = (e) => e.key === "Escape" && finish();
    window.addEventListener("keydown", onKey);
    cardRef.current?.focus();
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place);
      window.removeEventListener("keydown", onKey);
    };
  }, [step, place, finish]);

  if (step < 0) {
    if (!chip) return null;
    return (
      <div className="fixed bottom-4 start-4 z-40 flex items-center gap-1 rounded-full bg-white dark:bg-slate-900 ring-1 ring-violet-200 dark:ring-white/15 shadow-lg ps-1 pe-1 py-1 motion-safe:animate-[hs-toast_0.5s_ease-out]">
        <button
          type="button"
          onClick={() => {
            setChip(false);
            setStep(0);
          }}
          className="inline-flex items-center gap-2 rounded-full bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold px-4 py-2"
        >
          <Compass className="w-4 h-4" />
          {t?.tourChip || "New here? Take a 30-second tour"}
        </button>
        <button
          type="button"
          onClick={finish}
          aria-label={t?.tourNoThanks || "No thanks"}
          title={t?.tourNoThanks || "No thanks"}
          className="w-9 h-9 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  const s = steps[step];
  const pad = 8;
  const below = rect ? rect.top + rect.height + 220 < window.innerHeight : true;
  const cardH = cardRef.current?.offsetHeight || 200;
  const rawTop = rect ? (below ? rect.top + rect.height + pad + 10 : rect.top - pad - 10 - cardH) : window.innerHeight / 2 - cardH / 2;
  const narrow = window.innerWidth < 640;
  const cardTop = narrow ? window.innerHeight - cardH - 12 : Math.min(Math.max(12, rawTop), window.innerHeight - cardH - 12);
  const cardLeft = narrow ? 12 : rect ? Math.min(Math.max(12, rect.left), window.innerWidth - 332) : window.innerWidth / 2 - 160;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {/* Dimmed page with a window around the highlighted part */}
      {rect ? (
        <div
          aria-hidden="true"
          className="absolute rounded-2xl ring-4 ring-violet-400 transition-all duration-300 pointer-events-none"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(15, 10, 40, 0.55)",
          }}
        />
      ) : (
        <div aria-hidden="true" className="absolute inset-0 bg-navy-950/55" />
      )}
      <div
        ref={cardRef}
        tabIndex={-1}
        className="absolute w-[320px] max-w-[calc(100vw-24px)] max-sm:w-[calc(100vw-24px)] rounded-2xl bg-white dark:bg-slate-900 ring-1 ring-violet-100 dark:ring-white/10 shadow-2xl p-4 focus:outline-none transition-all duration-300"
        style={{ top: cardTop, left: cardLeft }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-violet-700 dark:text-violet-300">
            {step + 1} / {steps.length}
          </span>
          <button type="button" onClick={finish} className="text-xs font-semibold text-slate-500 hover:text-navy-900 dark:hover:text-white">
            {t?.tourSkip || "Skip tour"}
          </button>
        </div>
        <h2 id="tour-title" className="mt-1 text-base font-bold text-navy-900 dark:text-white">{s.title}</h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{s.text}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setStep((v) => Math.max(0, v - 1))}
            disabled={step === 0}
            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 disabled:opacity-0"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t?.tourBack || "Back"}
          </button>
          <button
            type="button"
            onClick={() => (step === steps.length - 1 ? finish() : setStep((v) => v + 1))}
            className="inline-flex items-center gap-1 rounded-lg bg-violet-600 hover:bg-violet-500 px-4 py-2 text-sm font-bold text-white"
          >
            {step === steps.length - 1 ? t?.tourDone || "Done" : t?.tourNext || "Next"}
            {step < steps.length - 1 && <ArrowRight className="w-4 h-4 rtl:rotate-180" />}
          </button>
        </div>
      </div>
    </div>
  );
}
