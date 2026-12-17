import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  PhoneIncoming,
  MapPin,
  Timer,
  Users,
  Activity,
  BookOpen,
  EyeOff,
  Languages,
  Route,
  Radio,
  HeartHandshake,
  ShieldCheck,
  ArrowRight,
  Quote,
  LifeBuoy,
  Award,
  Globe2,
} from "lucide-react";

import { useRegion, LANGUAGE_OPTIONS } from "../../context/RegionContext";
import Reveal from "../Reveal";
import { SAFETY_RESOURCES, EDUCATION_MODULES } from "../../data/mockData";
import { REGION_EMERGENCY, SUPPORT_LINES } from "../../data/supportLines";
import { EmergencyButtons, SupportLine } from "../resources/EmergencyNumbers";

// Light "breathing" sections that sit between the busy panels on the homepage.

const WRAP = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";

/** A slow ribbon of what HerShield can do. Pauses on hover; still for reduced motion. */
export function FeatureRibbon() {
  const { t } = useRegion() || {};
  const items = [
    { icon: PhoneIncoming, label: t?.ribbonFakeCall || "Fake call", tone: "text-rose-600" },
    { icon: MapPin, label: t?.ribbonLive || "Live location", tone: "text-sky-600" },
    { icon: Timer, label: t?.ribbonCheckIn || "Check-in timer", tone: "text-violet-600" },
    { icon: Users, label: t?.ribbonContacts || "Trusted contacts", tone: "text-teal-600" },
    { icon: Activity, label: t?.ribbonTracker || "Symptom tracker", tone: "text-fuchsia-600" },
    { icon: BookOpen, label: t?.ribbonGuides || "Offline guides", tone: "text-amber-600" },
    { icon: EyeOff, label: t?.ribbonQuickExit || "Quick exit", tone: "text-slate-600" },
    { icon: Languages, label: `${LANGUAGE_OPTIONS.length} ${t?.numLanguages || "languages"}`, tone: "text-indigo-600" },
  ];
  const row = (hidden) => (
    <ul aria-hidden={hidden} className="flex shrink-0 items-center gap-3 pe-3">
      {items.map(({ icon: Icon, label, tone }) => (
        <li
          key={label}
          className="inline-flex items-center gap-2 rounded-full bg-white/80 dark:bg-white/5 ring-1 ring-violet-100 dark:ring-white/10 px-4 py-2 text-sm font-semibold text-navy-900 dark:text-slate-100 whitespace-nowrap"
        >
          <Icon className={`w-4 h-4 ${tone} dark:opacity-90`} />
          {label}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="py-5 overflow-hidden group [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <div className="flex w-max motion-safe:animate-[hs-marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}

const STATEMENTS = [
  "Trust your instinct. If something feels wrong, it's okay to leave.",
  "Your safety is never an overreaction.",
  "Asking for help is a strength, not a burden.",
  "You decide who knows where you are.",
  "Knowing your options is a kind of power.",
];

/** One big line, no box – words appear one by one as it scrolls in. Changes each day. */
export function StatementBand() {
  const { t } = useRegion() || {};
  const lines = Array.isArray(t?.statements) ? t.statements : STATEMENTS;
  const line = lines[Math.floor(Date.now() / 86400000) % lines.length];
  return (
    <Reveal as="section" className="py-12 sm:py-20">
      <figure className={`${WRAP} text-center`}>
        <Quote className="mx-auto w-8 h-8 text-violet-400 dark:text-violet-300" aria-hidden="true" />
        <blockquote className="mt-4 mx-auto max-w-3xl text-2xl sm:text-4xl font-semibold leading-snug tracking-tight text-violet-800 dark:text-violet-200">
          {line.split(" ").map((word, i) => (
            <span
              key={`${word}-${i}`}
              style={{ transitionDelay: `${150 + i * 70}ms` }}
              className="inline-block motion-safe:opacity-0 motion-safe:translate-y-2 motion-safe:transition motion-safe:duration-500 [.hs-shown_&]:opacity-100 [.hs-shown_&]:translate-y-0"
            >
              {word}&nbsp;
            </span>
          ))}
        </blockquote>
      </figure>
    </Reveal>
  );
}

function CountUp({ to, run }) {
  const [n, setN] = useState(run ? 0 : to);
  useEffect(() => {
    if (!run) return undefined;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      setN(to);
      return undefined;
    }
    let frame;
    const start = window.performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / 1400);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [run, to]);
  return <>{n}</>;
}

/** Full-width band of true numbers that count up when it scrolls in (no box). */
export function NumbersBand() {
  const { t, localizedContent } = useRegion() || {};
  const ref = useRef(null);
  const [run, setRun] = useState(false);
  const guides = (localizedContent?.safetyResources || SAFETY_RESOURCES).length;
  const lessons = (localizedContent?.educationModules || EDUCATION_MODULES).length;
  const regions = Object.values(REGION_EMERGENCY).filter((list) => list.length > 0).length;
  const stats = [
    { n: LANGUAGE_OPTIONS.length, icon: Languages, label: t?.numLanguages || "languages" },
    { n: guides, icon: LifeBuoy, label: t?.numGuides || "safety guides" },
    { n: lessons, icon: Award, label: t?.numLessons || "lessons with badges" },
    { n: regions, icon: Globe2, label: t?.numRegions || "regions with checked emergency numbers" },
  ];

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) {
      setRun(true);
      return undefined;
    }
    const io = new window.IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRun(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative my-6 overflow-hidden bg-gradient-to-br from-violet-900 via-navy-950 to-fuchsia-950 text-white">
      <div aria-hidden="true" className="absolute -top-24 start-[10%] w-80 h-80 rounded-full bg-pink-500/25 blur-3xl" />
      <div aria-hidden="true" className="absolute -bottom-24 end-[8%] w-96 h-96 rounded-full bg-sky-500/20 blur-3xl" />
      <div aria-hidden="true" className="absolute inset-0 opacity-[0.07] [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:22px_22px]" />
      <dl className={`${WRAP} relative grid grid-cols-2 lg:grid-cols-4 gap-y-10 py-14 sm:py-16`}>
        {stats.map(({ n, icon: Icon, label }) => (
          <div key={label} className="flex flex-col items-center text-center px-2">
            <Icon className="w-9 h-9 text-white/90" strokeWidth={1.4} aria-hidden="true" />
            <dd className="mt-4 text-4xl sm:text-5xl font-extrabold tabular-nums">
              <CountUp to={n} run={run} />
            </dd>
            <dt className="mt-2 text-sm sm:text-base text-violet-100/90 max-w-[14rem]">{label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Features shown as one walk home. */
export function SaferEveningStory() {
  const { t } = useRegion() || {};
  const steps = [
    { icon: Route, tone: "from-sky-400 to-sky-600", title: t?.storyPlanTitle || "Plan the route", text: t?.storyPlanText || "Find police, pharmacies and open places along the way.", to: "/location" },
    { icon: Timer, tone: "from-violet-400 to-violet-600", title: t?.storyCheckTitle || "Start a check-in", text: t?.storyCheckText || "Pick 20 minutes. If you don't check in, SOS opens.", to: "/dashboard" },
    { icon: Radio, tone: "from-pink-400 to-pink-600", title: t?.storyLiveTitle || "Share a live walk", text: t?.storyLiveText || "Your contact follows you on a map until you're home.", to: "/location" },
    { icon: ShieldCheck, tone: "from-emerald-400 to-emerald-600", title: t?.storySafeTitle || "Tap “I'm safe”", text: t?.storySafeText || "The timer stops and your live link ends.", to: "/dashboard" },
  ];
  return (
    <section className={`${WRAP} py-10`}>
      <div className="text-center max-w-2xl mx-auto mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600 dark:text-pink-300">{t?.storyEyebrow || "How it helps"}</p>
        <h2 className="mt-2 text-3xl font-bold text-navy-900 dark:text-white">{t?.storyTitle || "A safer evening, in 4 steps"}</h2>
      </div>
      <Reveal as="ol" className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <span
          aria-hidden="true"
          className="hidden lg:block absolute top-11 start-[12%] end-[12%] border-t-2 border-dashed border-violet-200 dark:border-white/15 origin-left rtl:origin-right motion-safe:scale-x-0 motion-safe:transition-transform motion-safe:duration-[1400ms] motion-safe:delay-300 [.hs-shown_&]:scale-x-100"
        />
        {steps.map(({ icon: Icon, tone, title, text, to }, i) => (
          <li
            key={title}
            style={{ transitionDelay: `${200 + i * 250}ms` }}
            className="relative text-center motion-safe:opacity-0 motion-safe:translate-y-4 motion-safe:transition motion-safe:duration-700 [.hs-shown_&]:opacity-100 [.hs-shown_&]:translate-y-0"
          >
            <Link to={to} className="group block rounded-2xl p-4 hover:bg-white/70 dark:hover:bg-white/5 transition">
              <span className={`relative mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br ${tone} text-white flex items-center justify-center shadow-lg transition group-hover:-translate-y-1`}>
                <Icon className="w-6 h-6" />
                <span className="absolute -top-2 -end-2 w-6 h-6 rounded-full bg-white dark:bg-slate-900 text-[11px] font-extrabold text-navy-900 dark:text-white ring-2 ring-violet-100 dark:ring-white/10 flex items-center justify-center">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-4 font-bold text-navy-900 dark:text-white">{title}</h3>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{text}</p>
            </Link>
          </li>
        ))}
      </Reveal>
    </section>
  );
}

/**
 * Calm ending before the footer: "You're not alone" and the numbers for the
 * user's country. Everything else is one tap away in Safety Guides.
 */
export function ClosingBand() {
  const { t, regionId, currentRegion } = useRegion() || {};
  const mine = REGION_EMERGENCY[regionId] || [];
  const lines = (SUPPORT_LINES[regionId] || SUPPORT_LINES.intl || []).slice(0, 2);
  return (
    <section className={`${WRAP} pt-6 pb-14`}>
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-50 via-violet-50 to-sky-50 dark:from-violet-950/60 dark:via-navy-950 dark:to-pink-950/40 ring-1 ring-violet-100 dark:ring-white/10 px-6 py-8 sm:px-10 sm:py-10 shadow-[0_20px_50px_-25px_rgba(91,33,182,0.35)]">
        <div aria-hidden="true" className="absolute -top-24 -end-20 w-72 h-72 rounded-full bg-pink-200/40 dark:bg-pink-500/10 blur-2xl" />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-center">
          <div>
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-pink-500/25">
              <HeartHandshake className="w-6 h-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-navy-900 dark:text-white">
              {t?.closeTitle || "You're not alone."}
            </h2>
            <p className="mt-2 max-w-md text-slate-600 dark:text-slate-300">
              {t?.closeText || "Free, confidential support is there for you – today or whenever you're ready."}
            </p>
            <Link to="/resources" className="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-violet-700 dark:text-violet-300 hover:underline">
              {t?.closeGuides || "Explore the guides"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>

          <div className="rounded-2xl bg-white/85 dark:bg-slate-900/80 ring-1 ring-violet-100 dark:ring-white/10 p-5 space-y-4">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {(t?.numForRegion || "Showing numbers for {region}.").replace("{region}", currentRegion?.label || "")}
            </p>
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-red-700 dark:text-red-300">
                {t?.numDangerTitle || "In danger right now"}
              </p>
              <EmergencyButtons t={t} numbers={mine} size="sm" />
            </div>
            {lines.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                  {t?.numSupportTitle || "Free, confidential support"}
                </p>
                <ul className="space-y-1.5">
                  {lines.map((line) => (
                    <SupportLine key={line.name} t={t} line={line} compact />
                  ))}
                </ul>
              </div>
            )}
            <Link
              to="/resources?numbers=1"
              className="flex items-center justify-between gap-2 border-t border-violet-100 dark:border-white/10 pt-3 text-sm font-semibold text-navy-900 dark:text-white hover:text-violet-700 dark:hover:text-violet-300"
            >
              {t?.closeAllNumbers || "All numbers and helplines, other countries too"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t?.numChecked || "Numbers checked against official sources in December 2026. HerShield does not place calls for you."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
