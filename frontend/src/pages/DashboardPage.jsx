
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
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { EDUCATION_MODULES, WOMENS_HEALTH_TOPICS } from "../data/mockData";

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
    >
      {/* Personal Check-In Status Card */}
      <div className="bg-gradient-to-r from-navy-900 to-brand-800 text-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              {t?.dashCurrentStatus || "Current Status:"}{" "}
              {user?.safetyStatus || "Safe"}
            </span>

            <h2 className="text-xl font-bold mt-2">
              {t?.dashCheckInTitle || "Personal Check-In Status"}
            </h2>

            <p className="text-sm text-slate-200 mt-1">
              {t?.dashCheckInDesc ||
                "Keep your safety status up to date or open Emergency SOS from the home page to share your live location."}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleUpdateCheckIn("Safe")}
              className="px-4 py-2 rounded-xl bg-white text-navy-900 text-sm font-semibold hover:bg-slate-100 transition"
            >
              {t?.dashMarkSafe || "Mark Safe"}
            </button>

            <button
              onClick={() => handleUpdateCheckIn("Needs Check-In")}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition"
            >
              <ShieldAlert className="w-4 h-4" />
              {t?.dashNeedsCheckIn || "Needs Check-In"}
            </button>
          </div>
        </div>

        {simNotice && (
          <div className="mt-4 p-3 rounded-xl bg-white/10 border border-white/20 text-xs text-brand-100">
            {simNotice}
          </div>
        )}
      </div>

      {/* Dashboard Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Trusted Contacts */}
        <Link
          to="/contacts"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.pillarContactsTitle || "Trusted Contacts"}
            </p>

            <p className="text-3xl font-bold text-navy-900 dark:text-slate-100 mt-1">
              {contacts.length}
            </p>

            <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashManageContacts || "Manage contacts"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </Link>

        {/* AI Safety Assistant */}
        <Link
          to="/assistant"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.dashAssistant || "AI Safety Assistant"}
            </p>

            <p className="text-lg font-bold text-navy-900 dark:text-slate-100 mt-1">
              {t?.dashGuidance247 || "24/7 Safety Guidance"}
            </p>

            <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashOpenAssistant || "Open assistant"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
        </Link>

        {/* Education */}
        <Link
          to="/education"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.dashEducation || "Education & Awareness"}
            </p>

            <p className="text-lg font-bold text-navy-900 dark:text-slate-100 mt-1">
              {EDUCATION_MODULES.length}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {completedModulesCount} / {EDUCATION_MODULES.length}{" "}
              {t?.eduCompletedBtn || "Completed"}
            </p>

            <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashContinueLearning || "Continue learning"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </Link>

        {/* Women's Health */}
        <Link
          to="/health"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.pillarHealthTitle || "Women's Health Hub"}
            </p>

            <p className="text-lg font-bold text-navy-900 dark:text-slate-100 mt-1">
              {WOMENS_HEALTH_TOPICS.length}
            </p>

            <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashViewGuides || "View guides"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <HeartPulse className="w-5 h-5" />
          </div>
        </Link>

        {/* Location Sharing */}
        <Link
          to="/location"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-rose-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.locCardTitle || "Location & Nearby Help"}
            </p>

            <p className="text-lg font-bold text-navy-900 dark:text-slate-100 mt-1">
              {t?.dashLocation || "Location & Nearby Help"}
            </p>

            <p className="text-xs text-rose-700 dark:text-rose-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashOpenLocationMap || "Open location map"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
        </Link>

        {/* PCOS & Endometriosis Symptom Tracker */}
        <Link
          to="/health/pcos-tracker"
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
              {t?.dashPcosAnalytics || "Cycle & Symptom Analytics"}
            </p>

            <p className="text-lg font-bold text-navy-900 dark:text-slate-100 mt-1">
              {t?.dashPcosTracker || "Women's Symptom Tracker"}
            </p>

            <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-2 inline-flex items-center gap-1">
              {t?.dashLogViewTrends || "Log & view trends"}{" "}
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
        </Link>
      </div>
    </DashboardLayout>
  );
}
