
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  Bot,
  BookOpen,
  HeartPulse,
  ArrowRight,
  MapPin,
  Activity,
  ListChecks,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { useSavedChecklists } from "../hooks/useSavedChecklists";
import ChecklistCard from "../components/checklists/ChecklistCard";
import { EDUCATION_MODULES, WOMENS_HEALTH_TOPICS } from "../data/mockData";
import {
  aiPillarImg,
  contactsPillarImg,
  locationPillarImg,
  educationPillarImg,
  healthPillarImg,
} from "../assets/pillarImages";

export default function DashboardPage() {
  const { user } = useAuth();
  const { t } = useRegion() || {};

  const [contacts, setContacts] = useState([]);
  const { checklists, toggleItem, remove } = useSavedChecklists();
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

  return (
    <DashboardLayout
      title={`${t?.dashWelcome || "Welcome back,"} ${user?.name || "Member"}`}
      subtitle={
        t?.dashSubtitle ||
        "Your personal safety overview, trusted contacts, and wellness tools."
      }
      headerImage={aiPillarImg}
    >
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

      {/* Checklists saved from the AI assistant */}
      <section className="mt-8" aria-labelledby="dash-checklists-title">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2
            id="dash-checklists-title"
            className="flex items-center gap-2 text-lg font-bold text-navy-950 dark:text-white"
          >
            <ListChecks className="w-5 h-5 text-brand-600 dark:text-brand-300" />
            {t?.checklistsTitle || "Saved checklists"}
          </h2>
          <Link
            to="/assistant"
            className="text-sm font-semibold text-brand-700 dark:text-brand-300 hover:underline inline-flex items-center gap-1"
          >
            {t?.checklistOpenAssistant || "Open AI Assistant"}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
        </div>
        {checklists.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 dark:border-white/15 px-5 py-6 text-sm text-slate-600 dark:text-slate-300">
            {t?.checklistsEmpty || "Checklists you save from the AI assistant appear here."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {checklists.map((checklist) => (
              <ChecklistCard
                key={checklist.id}
                checklist={checklist}
                onToggle={(index) => toggleItem(checklist, index)}
                onDelete={() => remove(checklist.id)}
              />
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
