
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Users,
  Bot,
  BookOpen,
  HeartPulse,
  ShieldAlert,
  ArrowRight,
  MapPin,
  Activity,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import ModuleArtworkCard from "../components/ModuleArtworkCard";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { EDUCATION_MODULES, WOMENS_HEALTH_TOPICS } from "../data/mockData";
import {
  aiPillarImg,
  contactsPillarImg,
  locationPillarImg,
  educationPillarImg,
  healthPillarImg,
} from "../assets/pillarImages";

export default function DashboardPage() {
  const { user, updateSafetyStatus } = useAuth();
  const { t } = useRegion() || {};

  const [simNotice, setSimNotice] = useState("");
  const [contacts, setContacts] = useState([]);
  const [completedModulesCount] = useState(() => {
    try {
      const raw = localStorage.getItem("hershield_edu_completed");
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  });

  // Load the logged-in user's trusted contacts
  useEffect(() => {
    if (!user?.uid) return;

    let active = true;

    const loadContacts = async () => {
      try {
        const savedContacts = await contactsService.getAll(user.uid);

        if (active) {
          setContacts(savedContacts);
        }
      } catch (error) {
        console.error("Could not load trusted contacts:", error);
      }
    };

    loadContacts();

    return () => {
      active = false;
    };
  }, [user?.uid]);

  const handleUpdateCheckIn = (status) => {
    updateSafetyStatus(status);

    const displayStatus =
      status === "Safe"
        ? t?.dashMarkSafe || "Safe"
        : t?.dashNeedsCheckIn || status;
    setSimNotice(`${t?.dashCurrentStatus || "Current Status:"} ${displayStatus}`);
  };

  return (
    <DashboardLayout
      title={`${t?.dashWelcome || "Welcome back,"} ${user?.name || "Member"}`}
      subtitle={
        t?.dashSubtitle ||
        "Your personal safety overview, trusted contacts, and wellness tools."
      }
      headerImage={aiPillarImg}
    >
      {/* Personal Check-In Status Card */}
      <ModuleArtworkCard
        image={aiPillarImg}
        imagePosition="object-right"
        scrimVariant="standard"
        className="p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
              <span>
                {t?.dashCurrentStatus || "Current Status:"}{" "}
                {user?.safetyStatus || "Safe"}
              </span>
            </p>

            <h2 className="text-xl font-bold text-white mt-2">
              {t?.dashCheckInTitle || "Personal Check-In Status"}
            </h2>

            <p className="text-sm text-slate-200 mt-1 max-w-2xl">
              {t?.dashCheckInDesc ||
                "Keep your safety status up to date or open Emergency SOS from the home page to share your live location."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={() => handleUpdateCheckIn("Safe")}
              className="px-4 py-2 rounded-xl bg-white/95 hover:bg-white text-navy-900 text-sm font-semibold whitespace-nowrap shrink-0 shadow-sm transition"
            >
              {t?.dashMarkSafe || "Mark Safe"}
            </button>

            <button
              onClick={() => handleUpdateCheckIn("Needs Check-In")}
              className="px-4 py-2 rounded-xl bg-brand-600/90 hover:bg-brand-500 border border-brand-300/30 backdrop-blur-md text-white text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition"
            >
              <ShieldAlert className="w-4 h-4 shrink-0" />
              {t?.dashNeedsCheckIn || "Needs Check-In"}
            </button>
          </div>
        </div>

        {simNotice && (
          <div className="mt-4 p-3 rounded-xl bg-white/[0.10] backdrop-blur-md border border-white/20 text-xs text-brand-100">
            {simNotice}
          </div>
        )}
      </ModuleArtworkCard>

      {/* Dashboard Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Trusted Contacts */}
        <Link
          to="/contacts"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={contactsPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.pillarContactsTitle || "Trusted Contacts"}
            </p>

            <p className="text-3xl font-bold text-white mt-1 tabular-nums">
              {contacts.length}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashManageContacts || "Manage contacts"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <Users className="w-5 h-5" />
          </div>
        </Link>

        {/* AI Safety Assistant */}
        <Link
          to="/assistant"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={aiPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.dashAssistant || "AI Safety Assistant"}
            </p>

            <p className="text-lg font-bold text-white mt-1">
              {t?.dashGuidance247 || "24/7 Safety Guidance"}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashOpenAssistant || "Open assistant"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <Bot className="w-5 h-5" />
          </div>
        </Link>

        {/* Education */}
        <Link
          to="/education"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={educationPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.dashEducation || "Education & Awareness"}
            </p>

            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {EDUCATION_MODULES.length}
            </p>
            <p className="text-xs text-slate-300 mt-0.5 tabular-nums">
              {completedModulesCount} / {EDUCATION_MODULES.length}{" "}
              {t?.eduCompletedBtn || "Completed"}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashContinueLearning || "Continue learning"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <BookOpen className="w-5 h-5" />
          </div>
        </Link>

        {/* Women's Health */}
        <Link
          to="/health"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={healthPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.pillarHealthTitle || "Women's Health Hub"}
            </p>

            <p className="text-lg font-bold text-white mt-1 tabular-nums">
              {WOMENS_HEALTH_TOPICS.length}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashViewGuides || "View guides"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <HeartPulse className="w-5 h-5" />
          </div>
        </Link>

        {/* Location Sharing */}
        <Link
          to="/location"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={locationPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.locCardTitle || "Location & Nearby Help"}
            </p>

            <p className="text-lg font-bold text-white mt-1">
              {t?.dashLocation || "Location & Nearby Help"}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashOpenLocationMap || "Open location map"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <MapPin className="w-5 h-5" />
          </div>
        </Link>

        {/* PCOS & Endometriosis Symptom Tracker */}
        <Link
          to="/health/pcos-tracker"
          className="group relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 p-5 min-h-[148px] hover:border-brand-500 hover:shadow-lg transition-all duration-300 flex items-start justify-between"
        >
          <img
            src={healthPillarImg}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
          />
          <div className="relative z-10">
            <p className="text-sm text-slate-200 font-medium">
              {t?.dashPcosAnalytics || "Cycle & Symptom Analytics"}
            </p>

            <p className="text-lg font-bold text-white mt-1">
              {t?.dashPcosTracker || "Women's Symptom Tracker"}
            </p>

            <p className="text-xs text-brand-200 group-hover:text-white font-semibold mt-2 inline-flex items-center gap-1 transition-colors">
              {t?.dashLogViewTrends || "Log & view trends"}{" "}
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1 rtl:rotate-180" />
            </p>
          </div>

          <div className="relative z-10 w-10 h-10 rounded-xl bg-white/15 backdrop-blur-md border border-white/20 text-brand-200 flex items-center justify-center group-hover:bg-brand-600 group-hover:text-white transition">
            <Activity className="w-5 h-5" />
          </div>
        </Link>
      </div>
    </DashboardLayout>
  );
}
