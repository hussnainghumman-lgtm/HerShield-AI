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
  Database,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { EDUCATION_MODULES, WOMENS_HEALTH_TOPICS } from "../data/mockData";

export default function DashboardPage() {
  const { user, updateSafetyStatus } = useAuth();
  const { currentRegion } = useRegion() || {};
  const regionId = currentRegion?.id || "eu-de";

  const [simNotice, setSimNotice] = useState("");
  const [contacts, setContacts] = useState([]);
  const [insights, setInsights] = useState(null);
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

  // Load Polyglot SQLite 3NF analytics insights
  useEffect(() => {
    const controller = new AbortController();
    fetch(
      `/api/analytics/insights?regionId=${encodeURIComponent(regionId)}&hourBand=late_night`,
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!controller.signal.aborted && data) {
          setInsights(data);
        }
      })
      .catch(() => {
        // Non-blocking insights load
      });

    return () => controller.abort();
  }, [regionId]);

  const handleSimulatedCheckIn = (status) => {
    updateSafetyStatus(status);

    setSimNotice(
      `Simulation logged locally: Status set to "${status}". No real calls or messages were sent.`
    );
  };

  const leadMetric = insights?.metrics?.[0] || null;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name || "Member"}`}
      subtitle="Your personal safety overview, trusted contacts, and empowerment tools."
    >
      {/* Simulated Check-In Status Card */}
      <div className="bg-gradient-to-r from-navy-900 to-brand-800 text-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-xs font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
              Current Status: {user?.safetyStatus || "Safe"}
            </span>

            <h2 className="text-xl font-bold mt-2">
              Personal Check-In Simulator (Demo Mode)
            </h2>

            <p className="text-sm text-slate-200 mt-1">
              Test status check-ins locally. Real alerts and emergency calls
              are disabled in HerShield AI.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleSimulatedCheckIn("Safe")}
              className="px-4 py-2 rounded-xl bg-white text-navy-900 text-sm font-semibold hover:bg-slate-100 transition"
            >
              Mark Check-In Safe
            </button>

            <button
              onClick={() => handleSimulatedCheckIn("Needs Check-In (Demo)")}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold inline-flex items-center gap-1.5 transition"
            >
              <ShieldAlert className="w-4 h-4" />
              Simulate Alert Card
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
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Trusted Contacts
            </p>

            <p className="text-3xl font-bold text-navy-900 mt-1">
              {contacts.length}
            </p>

            <p className="text-xs text-brand-700 font-semibold mt-2 inline-flex items-center gap-1">
              Manage contacts <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </Link>

        {/* AI Safety Assistant */}
        <Link
          to="/assistant"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 font-medium">
              AI Safety Assistant
            </p>

            <p className="text-lg font-bold text-navy-900 mt-1">
              24/7 Safety Guidance
            </p>

            <p className="text-xs text-brand-700 font-semibold mt-2 inline-flex items-center gap-1">
              Open assistant <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
        </Link>

        {/* Education */}
        <Link
          to="/education"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Education &amp; Awareness
            </p>

            <p className="text-lg font-bold text-navy-900 mt-1">
              {EDUCATION_MODULES.length} Core Modules
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {completedModulesCount} of {EDUCATION_MODULES.length} completed
            </p>

            <p className="text-xs text-brand-700 font-semibold mt-2 inline-flex items-center gap-1">
              Continue learning <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </Link>

        {/* Women's Health */}
        <Link
          to="/health"
          className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-brand-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Women&apos;s Health Hub
            </p>

            <p className="text-lg font-bold text-navy-900 mt-1">
              {WOMENS_HEALTH_TOPICS.length} Wellness Guides
            </p>

            <p className="text-xs text-brand-700 font-semibold mt-2 inline-flex items-center gap-1">
              View guides <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
            <HeartPulse className="w-5 h-5" />
          </div>
        </Link>

        {/* Location Sharing */}
        <Link
          to="/location"
          className="sm:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 hover:border-rose-500 transition flex items-start justify-between"
        >
          <div>
            <p className="text-sm text-slate-500 font-medium">
              Live Location &amp; Walking Routes
            </p>

            <p className="text-lg font-bold text-navy-900 mt-1">
              Location &amp; Nearby Help
            </p>

            <p className="text-xs text-rose-700 font-semibold mt-2 inline-flex items-center gap-1">
              Open location map &amp; routes <ArrowRight className="w-3.5 h-3.5" />
            </p>
          </div>

          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
            <MapPin className="w-5 h-5" />
          </div>
        </Link>

      </div>

      {/* Polyglot Database & Safety Insights Panel */}
      {insights && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-slate-100 text-navy-900 flex items-center justify-center">
                <Database className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-navy-900">
                  Polyglot Database &amp; Safety Insights
                </h2>
                <p className="text-[11px] text-slate-500">
                  Firestore OLTP (Profiles &amp; Contacts) + {insights.engine}
                </p>
              </div>
            </div>

            {leadMetric && (
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-bold tabular-nums">
                {leadMetric.region_label} Late-Night Index: {leadMetric.safety_index}/100
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs">
            {(insights.coverage || []).map((cat) => (
              <div
                key={cat.category_id}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3"
              >
                <p className="font-semibold text-navy-900 truncate">
                  {cat.category_label}
                </p>
                <p className="text-[11px] text-slate-600 mt-1 tabular-nums">
                  {cat.query_count} lookups &bull; Avg {cat.avg_places_found ?? 0} nearby
                </p>
              </div>
            ))}
          </div>

          {Array.isArray(insights.queryPlan) && insights.queryPlan.length > 0 && (
            <div className="rounded-xl bg-slate-900 text-slate-100 px-3.5 py-2.5 text-[11px] font-mono overflow-x-auto">
              <span className="text-emerald-400 font-semibold">EXPLAIN QUERY PLAN: </span>
              {insights.queryPlan.join(" | ")}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
