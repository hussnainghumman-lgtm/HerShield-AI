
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
import {
  aiPillarImg,
  contactsPillarImg,
  locationPillarImg,
  educationPillarImg,
  healthPillarImg,
} from "../assets/pillarImages";

// Day-mode colours for the feature cards (one colour per section).
const PILLAR_TONES = {
  violet: { card: "from-violet-50 via-white to-fuchsia-50 border-violet-200/80 hover:border-violet-300", blob: "bg-violet-200/50", bigIcon: "text-violet-300", iconTile: "bg-violet-600 text-white shadow-md shadow-violet-500/25", link: "text-violet-700" },
  teal: { card: "from-teal-50 via-white to-emerald-50 border-teal-200/80 hover:border-teal-300", blob: "bg-teal-200/50", bigIcon: "text-teal-300", iconTile: "bg-teal-600 text-white shadow-md shadow-teal-500/25", link: "text-teal-700" },
  sky: { card: "from-sky-50 via-white to-cyan-50 border-sky-200/80 hover:border-sky-300", blob: "bg-sky-200/50", bigIcon: "text-sky-300", iconTile: "bg-sky-600 text-white shadow-md shadow-sky-500/25", link: "text-sky-700" },
  rose: { card: "from-rose-50 via-white to-orange-50 border-rose-200/80 hover:border-rose-300", blob: "bg-rose-200/50", bigIcon: "text-rose-300", iconTile: "bg-rose-600 text-white shadow-md shadow-rose-500/25", link: "text-rose-700" },
  amber: { card: "from-amber-50 via-white to-yellow-50 border-amber-200/80 hover:border-amber-300", blob: "bg-amber-200/50", bigIcon: "text-amber-300", iconTile: "bg-amber-500 text-white shadow-md shadow-amber-500/25", link: "text-amber-700" },
  pink: { card: "from-pink-50 via-white to-rose-50 border-pink-200/80 hover:border-pink-300", blob: "bg-pink-200/50", bigIcon: "text-pink-300", iconTile: "bg-pink-600 text-white shadow-md shadow-pink-500/25", link: "text-pink-700" },
  fuchsia: { card: "from-fuchsia-50 via-white to-purple-50 border-fuchsia-200/80 hover:border-fuchsia-300", blob: "bg-fuchsia-200/50", bigIcon: "text-fuchsia-300", iconTile: "bg-fuchsia-600 text-white shadow-md shadow-fuchsia-500/25", link: "text-fuchsia-700" },
};

export default function HomePage() {
  const { user, loading } = useAuth();
  const { t } = useRegion() || {};

  // Each card has its own colour in day mode; at night the cards keep the
  // dark artwork look.
  const pillars = [
    {
      title: t?.pillarAiTitle || "AI Safety Assistant",
      desc:
        t?.pillarAiDesc ||
        "Explore guidance on personal safety planning, digital privacy, and available support options.",
      icon: Bot,
      to: "/assistant",
      image: aiPillarImg,
      tone: "violet",
      spanClass: "sm:col-span-2 lg:col-span-2",
    },
    {
      title: t?.pillarContactsTitle || "Trusted Contacts Network",
      desc:
        t?.pillarContactsDesc ||
        "Save your trusted contacts so you can alert them in one tap via SOS, WhatsApp, SMS, or Email.",
      icon: Users,
      to: "/contacts",
      image: contactsPillarImg,
      tone: "teal",
    },
    {
      title: t?.pillarLocationTitle || "My Location & Nearby Help",
      desc:
        t?.pillarLocationDesc ||
        "View your location on an interactive map and discover nearby police stations, hospitals, pharmacies and women's support services.",
      icon: MapPin,
      to: "/location",
      image: locationPillarImg,
      tone: "sky",
    },
    {
      title: t?.navResources || "Safety Resources",
      desc:
        t?.pillarResourcesDesc ||
        "Step-by-step safety guides, checklists you can save and edit, and helpline numbers for your country.",
      icon: LifeBuoy,
      to: "/resources",
      image: locationPillarImg,
      imagePosition: "object-right",
      tone: "rose",
    },
    {
      title: t?.pillarEducationTitle || "Education & Awareness",
      desc:
        t?.pillarEducationDesc ||
        "Explore learning modules on situational awareness, online safety, and bystander support.",
      icon: BookOpen,
      to: "/education",
      image: educationPillarImg,
      tone: "amber",
    },
    {
      title: t?.pillarHealthTitle || "Women's Health Hub",
      desc:
        t?.pillarHealthDesc ||
        "Explore supportive wellness information, cycle literacy, and preventive care resources.",
      icon: HeartPulse,
      to: "/health",
      image: healthPillarImg,
      tone: "pink",
    },
    {
      title: t?.pillarTrackerTitle || "Symptom Tracker",
      desc:
        t?.pillarTrackerDesc ||
        "Log your cycle and symptoms in a few taps, see your trends, and share a summary with your doctor.",
      icon: Activity,
      to: "/health/pcos-tracker",
      image: healthPillarImg,
      imagePosition: "object-left",
      tone: "fuchsia",
    },
  ];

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
          <HeroVisual page="home" className="hidden lg:block h-[420px]" />
          </div>
        </div>
      </section>

      {/* Emergency SOS & Nearby Help */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        <SOSButton />
        <NearbyHelpExplorer compact />
      </section>

      {/* Core Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <h2 className="text-3xl font-bold text-navy-900 dark:text-slate-100">
            {t?.homeSectionTitle || "Designed for Clarity, Privacy & Confidence"}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {t?.homeSectionSubtitle ||
              "Explore safety tools, trusted contacts, location-based information, educational content, and supportive resources."}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map(({ title, desc, icon: Icon, to, image, imagePosition, tone, spanClass }) => {
            const c = PILLAR_TONES[tone] || PILLAR_TONES.violet;
            return (
              <Link
                key={to}
                to={to}
                className={`group relative overflow-hidden rounded-2xl border p-6 min-h-[230px] flex flex-col justify-between transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 bg-gradient-to-br ${c.card} dark:from-navy-950 dark:via-navy-900 dark:to-brand-900 dark:border-slate-800 dark:hover:border-brand-500 ${spanClass || ""}`}
              >
                {/* Night: the dark artwork */}
                <img
                  src={image}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className={`absolute inset-0 h-full w-full object-cover ${imagePosition || "object-center"} opacity-85 hidden dark:block group-hover:scale-105 transition-transform duration-500 ease-out`}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 hidden dark:block bg-gradient-to-t from-navy-950/95 via-navy-950/75 to-navy-950/35"
                />
                {/* Day: a soft colour shape with a large icon */}
                <div
                  aria-hidden="true"
                  className={`absolute -top-10 -end-10 w-40 h-40 rounded-full ${c.blob} dark:hidden transition-transform duration-500 group-hover:scale-110`}
                />
                <Icon
                  aria-hidden="true"
                  className={`absolute top-6 end-6 w-14 h-14 ${c.bigIcon} dark:hidden transition-transform duration-500 group-hover:rotate-6`}
                  strokeWidth={1.5}
                />

                <div className="relative z-10">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center mb-5 transition-all duration-300 group-hover:scale-105 ${c.iconTile} dark:bg-white/15 dark:backdrop-blur-md dark:border dark:border-white/20 dark:text-brand-200 dark:group-hover:bg-brand-600 dark:group-hover:text-white`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold tracking-tight text-navy-900 dark:text-white pe-14 dark:pe-0">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-200 max-w-md">
                    {desc}
                  </p>
                </div>

                <span
                  className={`relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${c.link} dark:text-brand-200 dark:group-hover:text-white transition-colors`}
                >
                  {t?.exploreAction || "Explore"}
                  <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
