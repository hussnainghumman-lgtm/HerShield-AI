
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
    },
    {
      title: t?.pillarContactsTitle || "Trusted Contacts Network",
      desc:
        t?.pillarContactsDesc ||
        "Save your trusted contacts so you can alert them in one tap via SOS, WhatsApp, SMS, or Email.",
      icon: Users,
      to: "/contacts",
    },
    {
      title: t?.pillarLocationTitle || "My Location & Nearby Help",
      desc:
        t?.pillarLocationDesc ||
        "View your location on an interactive map and discover nearby police stations, hospitals, pharmacies and women's support services.",
      icon: MapPin,
      to: "/location",
    },
    {
      title: t?.pillarEducationTitle || "Education & Awareness",
      desc:
        t?.pillarEducationDesc ||
        "Explore learning modules on situational awareness, online safety, and bystander support.",
      icon: BookOpen,
      to: "/education",
    },
    {
      title: t?.pillarHealthTitle || "Women's Health Hub",
      desc:
        t?.pillarHealthDesc ||
        "Explore supportive wellness information, cycle literacy, and preventive care resources.",
      icon: HeartPulse,
      to: "/health",
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-navy-950 via-navy-900 to-brand-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-brand-100 text-xs font-medium mb-6">
              <ShieldCheck className="w-4 h-4 text-brand-200" />
              {t?.homeBadge || "Women's Safety, Knowledge & Support Platform"}
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {t?.homeHeroTitlePre || "Empowering Women with "}
              <span className="text-brand-200">
                {t?.homeHeroTitleAccent || "Proactive Safety"}
              </span>
              {t?.homeHeroTitlePost || " & Trusted Knowledge."}
            </h1>

            <p className="mt-6 text-lg text-slate-200 leading-relaxed">
              {t?.homeHeroDesc ||
                "HerShield AI brings together safety guidance, trusted contact management, location-based nearby help, awareness education, and women's health resources in one supportive workspace."}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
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
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition"
                  >
                    <LogIn className="w-4 h-4" />
                    {t?.login || "Log In"}
                  </Link>
                </>
              )}

              <Link
                to="/assistant"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition"
              >
                {t?.tryAiAssistant || "Try AI Safety Assistant"}
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-2 text-xs text-slate-300">
              <Lock className="w-4 h-4 text-brand-200 shrink-0" />
              <span>
                {t?.homePrivacyNote ||
                  "Your account and trusted contacts stay private. Location stays in your browser until you send an SOS or live link."}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Emergency SOS & Nearby Help */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <SOSButton />
        <NearbyHelpExplorer compact />
      </section>

      {/* Core Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-navy-900 dark:text-slate-100">
            {t?.homeSectionTitle || "Designed for Clarity, Privacy & Confidence"}
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            {t?.homeSectionSubtitle ||
              "Explore safety tools, trusted contacts, location-based information, educational content, and supportive resources."}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map(({ title, desc, icon: Icon, to }) => (
            <Link
              key={to}
              to={to}
              className="group bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 hover:border-brand-500 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center mb-4 group-hover:bg-brand-700 group-hover:text-white transition">
                  <Icon className="w-5 h-5" />
                </div>

                <h3 className="text-lg font-bold text-navy-900 dark:text-slate-100">
                  {title}
                </h3>

                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {desc}
                </p>
              </div>

              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 dark:text-brand-300">
                {t?.exploreAction || "Explore"} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
