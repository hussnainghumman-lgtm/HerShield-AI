import React from "react";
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
  ChevronDown,
  Quote,
} from "lucide-react";

import { useRegion } from "../../context/RegionContext";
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
    { icon: Languages, label: t?.ribbonLanguages || "8 languages", tone: "text-indigo-600" },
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

/** One big line on a soft band – changes each day. */
export function StatementBand() {
  const { t } = useRegion() || {};
  const lines = t?.statements || STATEMENTS;
  const line = lines[Math.floor(Date.now() / 86400000) % lines.length];
  return (
    <section className="relative py-14 sm:py-20 my-6 overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-pink-100/70 via-violet-100/70 to-sky-100/70 dark:from-pink-500/10 dark:via-violet-500/10 dark:to-sky-500/10" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-300 to-transparent dark:via-violet-500/40" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-pink-300 to-transparent dark:via-pink-500/40" />
      <figure className={`${WRAP} relative text-center`}>
        <Quote className="mx-auto w-8 h-8 text-violet-400 dark:text-violet-300" aria-hidden="true" />
        <blockquote className="mt-4 mx-auto max-w-3xl text-2xl sm:text-4xl font-semibold leading-snug tracking-tight bg-gradient-to-r from-violet-700 via-fuchsia-600 to-pink-600 dark:from-violet-300 dark:via-fuchsia-300 dark:to-pink-300 bg-clip-text text-transparent">
          {line}
        </blockquote>
        <figcaption className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
          HerShield
        </figcaption>
      </figure>
    </section>
  );
}

/** Big, true numbers. */
export function NumbersBand() {
  const { t, localizedContent } = useRegion() || {};
  const guides = (localizedContent?.safetyResources || SAFETY_RESOURCES).length;
  const lessons = (localizedContent?.educationModules || EDUCATION_MODULES).length;
  const stats = [
    { n: "8", label: t?.numLanguages || "languages" },
    { n: String(guides), label: t?.numGuides || "safety guides" },
    { n: String(lessons), label: t?.numLessons || "lessons with badges" },
    { n: "1", label: t?.numTap || "tap to open SOS" },
  ];
  return (
    <section className={`${WRAP} py-8`}>
      <dl className="grid grid-cols-2 lg:grid-cols-4 gap-y-6 rounded-3xl bg-gradient-to-br from-navy-950 via-violet-950 to-navy-900 px-6 py-8 text-white shadow-[0_20px_50px_-20px_rgba(76,29,149,0.6)]">
        {stats.map((s, i) => (
          <div key={s.label} className={`text-center ${i > 0 ? "lg:border-s lg:border-white/10" : ""}`}>
            <dt className="sr-only">{s.label}</dt>
            <dd className="text-4xl sm:text-5xl font-extrabold tabular-nums bg-gradient-to-b from-white to-violet-200 bg-clip-text text-transparent">
              {s.n}
            </dd>
            <dd className="mt-1 text-sm text-violet-200">{s.label}</dd>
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
      <ol className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <span aria-hidden="true" className="hidden lg:block absolute top-7 start-[12%] end-[12%] border-t-2 border-dashed border-violet-200 dark:border-white/15" />
        {steps.map(({ icon: Icon, tone, title, text, to }, i) => (
          <li key={title} className="relative text-center">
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
      </ol>
    </section>
  );
}

/**
 * Calm ending before the footer: "You're not alone", the numbers for the
 * user's country, and every other country folded away until asked for.
 */
export function ClosingBand() {
  const { t, regions = [], regionId, currentRegion } = useRegion() || {};
  const mine = REGION_EMERGENCY[regionId] || [];
  const lines = (SUPPORT_LINES[regionId] || SUPPORT_LINES.intl || []).slice(0, 2);
  const others = regions.filter((r) => r.id !== regionId);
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
            {others.length > 0 && (
              <details className="group border-t border-violet-100 dark:border-white/10 pt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-navy-900 dark:text-white [&::-webkit-details-marker]:hidden">
                  {t?.numOtherRegions || "Numbers for other countries"}
                  <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2 max-h-72 overflow-y-auto pe-1">
                  {others.map((region) => (
                    <li key={region.id} className="rounded-xl bg-slate-50 dark:bg-white/5 p-3 flex flex-col gap-2">
                      <p className="text-sm font-bold text-navy-900 dark:text-white">{region.label}</p>
                      <EmergencyButtons t={t} numbers={REGION_EMERGENCY[region.id] || []} size="sm" />
                      <ul className="flex flex-col gap-1">
                        {(SUPPORT_LINES[region.id] || []).map((line) => (
                          <SupportLine key={line.name} t={t} line={line} compact />
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t?.numChecked || "Numbers checked against official sources in December 2026. HerShield does not place calls for you."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
