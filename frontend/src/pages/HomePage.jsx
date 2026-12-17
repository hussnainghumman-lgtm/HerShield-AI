
import HeroVisual from "../components/HeroVisual";
import React from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  Bot,
  Users,
  BookOpen,
  HeartPulse,
  ArrowRight,
  Lock,
  MapPin,
  LayoutDashboard,
  LogIn,
  LifeBuoy,
  Activity,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import SOSButton from "../components/SOSButton";
import NearbyHelpExplorer from "../components/NearbyHelpExplorer";
import { YourSpace, CheckInTimer, TipOfTheDay } from "../components/home/HomeExtras";
import Reveal from "../components/Reveal";
import HeroToasts from "../components/home/HeroToasts";
import FirstVisitTour from "../components/home/FirstVisitTour";
import { FeatureRibbon, StatementBand, NumbersBand, SaferEveningStory, ClosingBand } from "../components/home/FlowBands";

// Order of the homepage sections under the hero.
export const HOME_ORDER = ["ribbon", "sos", "statement", "location", "story", "space", "numbers", "explore", "tip", "closing"];

// Day-mode colours for the feature cards (one colour per section).
const PILLAR_TONES = {
  violet: { card: "from-violet-50 via-white to-fuchsia-50 border-violet-200/80 hover:border-violet-300", blob: "bg-violet-200/50 dark:bg-violet-500/15", bigIcon: "text-violet-300 dark:text-violet-300/50", iconTile: "bg-violet-600 text-white shadow-md shadow-violet-500/25", link: "text-violet-700 dark:text-violet-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-violet-950/50 dark:border-violet-400/20 dark:hover:border-violet-400/50" },
  teal: { card: "from-teal-50 via-white to-emerald-50 border-teal-200/80 hover:border-teal-300", blob: "bg-teal-200/50 dark:bg-teal-500/15", bigIcon: "text-teal-300 dark:text-teal-300/50", iconTile: "bg-teal-600 text-white shadow-md shadow-teal-500/25", link: "text-teal-700 dark:text-teal-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-teal-950/50 dark:border-teal-400/20 dark:hover:border-teal-400/50" },
  sky: { card: "from-sky-50 via-white to-cyan-50 border-sky-200/80 hover:border-sky-300", blob: "bg-sky-200/50 dark:bg-sky-500/15", bigIcon: "text-sky-300 dark:text-sky-300/50", iconTile: "bg-sky-600 text-white shadow-md shadow-sky-500/25", link: "text-sky-700 dark:text-sky-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-sky-950/50 dark:border-sky-400/20 dark:hover:border-sky-400/50" },
  rose: { card: "from-rose-50 via-white to-orange-50 border-rose-200/80 hover:border-rose-300", blob: "bg-rose-200/50 dark:bg-rose-500/15", bigIcon: "text-rose-300 dark:text-rose-300/50", iconTile: "bg-rose-600 text-white shadow-md shadow-rose-500/25", link: "text-rose-700 dark:text-rose-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-rose-950/50 dark:border-rose-400/20 dark:hover:border-rose-400/50" },
  amber: { card: "from-amber-50 via-white to-yellow-50 border-amber-200/80 hover:border-amber-300", blob: "bg-amber-200/50 dark:bg-amber-500/15", bigIcon: "text-amber-300 dark:text-amber-300/50", iconTile: "bg-amber-500 text-white shadow-md shadow-amber-500/25", link: "text-amber-700 dark:text-amber-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-amber-950/50 dark:border-amber-400/20 dark:hover:border-amber-400/50" },
  pink: { card: "from-pink-50 via-white to-rose-50 border-pink-200/80 hover:border-pink-300", blob: "bg-pink-200/50 dark:bg-pink-500/15", bigIcon: "text-pink-300 dark:text-pink-300/50", iconTile: "bg-pink-600 text-white shadow-md shadow-pink-500/25", link: "text-pink-700 dark:text-pink-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-pink-950/50 dark:border-pink-400/20 dark:hover:border-pink-400/50" },
  fuchsia: { card: "from-fuchsia-50 via-white to-purple-50 border-fuchsia-200/80 hover:border-fuchsia-300", blob: "bg-fuchsia-200/50 dark:bg-fuchsia-500/15", bigIcon: "text-fuchsia-300 dark:text-fuchsia-300/50", iconTile: "bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/25", link: "text-fuchsia-700 dark:text-fuchsia-300", night: "dark:from-slate-900 dark:via-navy-950 dark:to-fuchsia-950/50 dark:border-fuchsia-400/20 dark:hover:border-fuchsia-400/50" },
};

export default function HomePage() {
  const { user, loading } = useAuth();
  const { t } = useRegion() || {};

  // Each card has its own colour, by day and by night.
  const pillars = [
    {
      title: t?.cardAiTitle || "AI Assistant",
      desc: t?.cardAiDesc || "Ask private safety questions, any time.",
      icon: Bot,
      to: "/assistant",
      tone: "violet",
    },
    {
      title: t?.cardContactsTitle || "Trusted Contacts",
      desc: t?.cardContactsDesc || "Choose who SOS alerts in one tap.",
      icon: Users,
      to: "/contacts",
      tone: "teal",
    },
    {
      title: t?.cardResourcesTitle || "Safety Guides",
      desc: t?.cardResourcesDesc || "Step-by-step guides and helplines.",
      icon: LifeBuoy,
      to: "/resources",
      tone: "rose",
    },
    {
      title: t?.cardEducationTitle || "Learn",
      desc: t?.cardEducationDesc || "Short lessons that earn you badges.",
      icon: BookOpen,
      to: "/education",
      tone: "amber",
    },
    {
      title: t?.cardHealthTitle || "Women's Health",
      desc: t?.cardHealthDesc || "Clear, friendly health topics.",
      icon: HeartPulse,
      to: "/health",
      tone: "pink",
    },
    {
      title: t?.cardTrackerTitle || "Symptom Tracker",
      desc: t?.cardTrackerDesc || "Log your cycle in a few taps.",
      icon: Activity,
      to: "/health/pcos-tracker",
      tone: "fuchsia",
    },
  ];

  const blocks = {
    ribbon: <FeatureRibbon />,
    sos: (
      <section data-tour="sos" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <SOSButton />
      </section>
    ),
    statement: <StatementBand />,
    numbers: <NumbersBand />,
    location: (
      <section data-tour="location" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <NearbyHelpExplorer compact />
      </section>
    ),
    space: (
      <>
          {/* Members: your space + check-in timer. Guests get the "safer evening" steps instead. */}
          {user && (
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-5 items-start">
              <YourSpace />
              <CheckInTimer />
            </section>
          )}
      </>
    ),
    explore: (
      <>
          {/* Core Features */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="text-center max-w-2xl mx-auto mb-8">
              <h2 className="text-3xl font-bold text-navy-900 dark:text-slate-100">
                {t?.homeExploreTitle || "Explore HerShield"}
              </h2>
              <p className="mt-3 text-slate-600 dark:text-slate-300">
                {t?.homeExploreDesc || "Everything in one place. Pick where you want to start."}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {pillars.map(({ title, desc, icon: Icon, to, tone, spanClass }, index) => {
                const c = PILLAR_TONES[tone] || PILLAR_TONES.violet;
                return (
                  <Reveal key={to} delay={index * 90} className={spanClass || ""}>
                  <Link
                    to={to}
                    className={`h-full group relative overflow-hidden rounded-2xl border p-6 min-h-[200px] flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 bg-gradient-to-br ${c.card} ${c.night}`}
                  >
                    {/* A soft colour shape with a large icon (day and night) */}
                    <div
                      aria-hidden="true"
                      className={`absolute -top-10 -end-10 w-40 h-40 rounded-full ${c.blob} transition-transform duration-500 group-hover:scale-110`}
                    />
                    <Icon
                      aria-hidden="true"
                      className={`absolute top-6 end-6 w-14 h-14 ${c.bigIcon} transition-transform duration-500 group-hover:rotate-6`}
                      strokeWidth={1.5}
                    />

                    <div className="relative z-10">
                      <div
                        className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-105 ${c.iconTile} dark:shadow-none`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <h3 className="text-lg font-bold tracking-tight text-navy-900 dark:text-white pe-14">
                        {title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-200 max-w-md">
                        {desc}
                      </p>
                    </div>

                    <span
                      className={`relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${c.link} transition-colors`}
                    >
                      {t?.exploreAction || "Explore"}
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                    </span>
                  </Link>
                  </Reveal>
                );
              })}
            </div>
          </section>
      </>
    ),
    tip: <TipOfTheDay />,
    story: <SaferEveningStory />,
    closing: <ClosingBand />,
  };
  // Preview builds can try another order with ?layout=a,b,c (not in the live site).
  const previewLayout =
    import.meta.env.VITE_LAYOUT_PREVIEW && typeof window !== "undefined"
      ? new URLSearchParams(window.location.search).get("layout")
      : null;
  const order = previewLayout ? previewLayout.split(",").filter((id) => blocks[id]) : HOME_ORDER;

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-violet-100 to-sky-100 text-navy-950 dark:from-navy-950 dark:via-navy-900 dark:to-brand-800 dark:text-white">
        {/* Colour glows: by day peach, pink and mint; by night magenta and violet */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(520px_360px_at_85%_20%,rgba(251,191,36,0.22),transparent_70%),radial-gradient(520px_380px_at_65%_95%,rgba(244,114,182,0.25),transparent_70%),radial-gradient(420px_320px_at_5%_100%,rgba(45,212,191,0.18),transparent_70%)] dark:bg-[radial-gradient(520px_360px_at_85%_20%,rgba(219,39,119,0.28),transparent_70%),radial-gradient(520px_380px_at_65%_95%,rgba(124,58,237,0.35),transparent_70%),radial-gradient(420px_320px_at_5%_100%,rgba(20,184,166,0.14),transparent_70%)]"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-10 sm:pt-8 sm:pb-12 lg:pt-10 lg:pb-14">
          <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-10 items-center">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/70 border border-white text-brand-800 shadow-sm dark:shadow-none dark:bg-white/10 dark:border-white/20 dark:text-brand-100 text-xs font-medium mb-4">
              <ShieldCheck className="w-4 h-4 text-pink-600 dark:text-brand-200" />
              {t?.homeBadge || "Women's Safety, Knowledge & Support Platform"}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {t?.homeHeroTitlePre || "Empowering Women with "}
              <span className="bg-gradient-to-r from-pink-600 via-fuchsia-600 to-violet-700 dark:from-pink-300 dark:via-fuchsia-300 dark:to-violet-300 bg-clip-text text-transparent">
                {t?.homeHeroTitleAccent || "Proactive Safety"}
              </span>
              {t?.homeHeroTitlePost || " & Trusted Knowledge."}
            </h1>

            <p className="mt-4 text-lg text-slate-700 dark:text-slate-200 leading-relaxed">
              {t?.homeHeroDesc ||
                "HerShield AI brings together safety guidance, trusted contact management, location-based nearby help, awareness education, and women's health resources in one supportive workspace."}
            </p>

            <div className="mt-6 flex flex-wrap gap-4">
              {!loading && user ? (
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg transition"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  {t?.openDashboard || "Open Dashboard"}
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-lg transition"
                  >
                    {t?.createFreeAccount || "Create Free Account"}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/70 hover:bg-white border border-white text-navy-900 shadow-sm dark:shadow-none dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/20 dark:text-white font-semibold transition"
                  >
                    <LogIn className="w-4 h-4" />
                    {t?.login || "Log In"}
                  </Link>
                </>
              )}

              <Link
                to="/assistant"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/70 hover:bg-white border border-white text-navy-900 shadow-sm dark:shadow-none dark:bg-white/10 dark:hover:bg-white/20 dark:border-white/20 dark:text-white font-semibold transition"
              >
                {t?.tryAiAssistant || "Try AI Safety Assistant"}
              </Link>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <Lock className="w-4 h-4 text-brand-600 dark:text-brand-200 shrink-0" />
              <span>
                {t?.homePrivacyNote ||
                  "Your account and trusted contacts stay private. Location stays in your browser until you send an SOS or live link."}
              </span>
            </div>

            <p className="mt-4 pt-3 border-t border-navy-900/10 dark:border-white/15 text-xs sm:text-sm tracking-wide text-slate-700 dark:text-slate-200">
              <span className="font-bold text-brand-700 dark:text-brand-200">Design By HSVATA</span>{" "}
              <span className="text-slate-400 mx-1">–</span>{" "}
              <span className="font-medium text-navy-800 dark:text-white/90">
                Six Minds. One Vision. Infinite Possibilities.
              </span>
            </p>
          </div>
          <div className="relative hidden lg:block">
            <HeroVisual page="home" className="h-[420px]" />
            <HeroToasts className="absolute top-8 start-0 w-72" />
          </div>
          </div>
        </div>
      </section>

      <FirstVisitTour enabled={!loading && !user} />
      {order.map((id) => (
        <Reveal key={id} data-home-block={id} className={id === "ribbon" || id === "numbers" ? "" : "mt-4 sm:mt-8"}>
          {blocks[id]}
        </Reveal>
      ))}
    </div>
  );
}
