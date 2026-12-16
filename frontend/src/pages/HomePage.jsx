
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

export default function HomePage() {
  const { user, loading } = useAuth();
  const { t } = useRegion() || {};

  const pillars = [
    {
      title: t?.pillarAiTitle || "AI Safety Assistant",
      desc:
        t?.pillarAiDesc ||
        "Explore guidance on personal safety planning, digital privacy, and available support options.",
      icon: Bot,
      to: "/assistant",
      image: aiPillarImg,
      spanClass: "lg:col-span-2",
    },
    {
      title: t?.pillarContactsTitle || "Trusted Contacts Network",
      desc:
        t?.pillarContactsDesc ||
        "Save your trusted contacts so you can alert them in one tap via SOS, WhatsApp, SMS, or Email.",
      icon: Users,
      to: "/contacts",
      image: contactsPillarImg,
      spanClass: "lg:col-span-2",
    },
    {
      title: t?.pillarLocationTitle || "My Location & Nearby Help",
      desc:
        t?.pillarLocationDesc ||
        "View your location on an interactive map and discover nearby police stations, hospitals, pharmacies and women's support services.",
      icon: MapPin,
      to: "/location",
      image: locationPillarImg,
      spanClass: "lg:col-span-2",
    },
    {
      title: t?.pillarEducationTitle || "Education & Awareness",
      desc:
        t?.pillarEducationDesc ||
        "Explore learning modules on situational awareness, online safety, and bystander support.",
      icon: BookOpen,
      to: "/education",
      image: educationPillarImg,
      spanClass: "lg:col-span-3",
    },
    {
      title: t?.pillarHealthTitle || "Women's Health Hub",
      desc:
        t?.pillarHealthDesc ||
        "Explore supportive wellness information, cycle literacy, and preventive care resources.",
      icon: HeartPulse,
      to: "/health",
      image: healthPillarImg,
      spanClass: "md:col-span-2 lg:col-span-3",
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
          {pillars.map(({ title, desc, icon: Icon, to, image, spanClass }) => (
            <Link
              key={to}
              to={to}
              className={`group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-6 sm:p-7 min-h-[250px] hover:border-brand-500 hover:shadow-xl transition-all duration-300 flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${spanClass}`}
            >
              <img
                src={image}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-85 group-hover:scale-105 group-hover:opacity-95 transition-all duration-500 ease-out"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-950/75 to-navy-950/35 group-hover:from-navy-950/90 group-hover:via-navy-950/65 group-hover:to-navy-950/25 transition-colors duration-300"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-brand-800/35 via-transparent to-brand-500/15 opacity-80 group-hover:opacity-100 transition-opacity duration-300"
              />

              <div className="relative z-10">
                <div className="w-11 h-11 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center mb-5 group-hover:bg-brand-600 group-hover:border-brand-400 group-hover:text-white group-hover:scale-105 transition-all duration-300">
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="text-lg font-bold text-white tracking-tight">
                  {title}
                </h3>

                <p className="mt-2 text-sm text-slate-200 leading-relaxed max-w-md">
                  {desc}
                </p>
              </div>

              <span className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-200 group-hover:text-white transition-colors">
                {t?.exploreAction || "Explore"}{" "}
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
