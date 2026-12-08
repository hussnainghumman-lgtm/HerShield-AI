import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  ExternalLink,
  Filter,
  HeartPulse,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  PCOS_CLINICAL_REFERENCES,
  PCOS_EDUCATION_CARDS,
  PCOS_MOOD_OPTIONS,
  createPcosLog,
  deletePcosLog,
  fetchPcosLogs,
  seedSamplePcosLogs,
} from "../services/pcosService";
import {
  CycleDayHistoryChart,
  PainFatigueTrendChart,
  SeverityDistributionPanel,
  SymptomFrequencyPanel,
} from "../components/PcosCharts";

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  logDate: getTodayIso(),
  cycleDay: "",
  painLevel: "",
  fatigueLevel: "",
  acneSeverity: "",
  sleepHours: "",
  mood: "",
};

export default function PcosTrackerPage() {
  const { user, loading: authLoading } = useAuth();

  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const loadData = useCallback(async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError("");
    try {
      const result = await fetchPcosLogs({ startDate, endDate });
      setLogs(result.logs || []);
      setAnalytics(result.analytics || null);
    } catch (err) {
      setError(err?.message || "Unable to load your symptom logs right now.");
    } finally {
      setLoading(false);
    }
  }, [user?.uid, startDate, endDate]);

  useEffect(() => {
    if (user?.uid) {
      loadData();
    } else {
      setLogs([]);
      setAnalytics(null);
    }
  }, [user?.uid, loadData]);

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleAddEntry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    try {
      await createPcosLog({
        logDate: form.logDate,
        cycleDay: form.cycleDay === "" ? null : Number(form.cycleDay),
        painLevel: form.painLevel === "" ? null : Number(form.painLevel),
        fatigueLevel: form.fatigueLevel === "" ? null : Number(form.fatigueLevel),
        acneSeverity: form.acneSeverity === "" ? null : Number(form.acneSeverity),
        sleepHours: form.sleepHours === "" ? null : Number(form.sleepHours),
        mood: form.mood || null,
      });
      setForm({ ...EMPTY_FORM, logDate: getTodayIso() });
      setNotice("Symptom entry saved.");
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to save symptom entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEntry = async (id) => {
    setDeletingId(id);
    setError("");
    setNotice("");
    try {
      await deletePcosLog(id);
      setNotice("Symptom entry removed.");
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to remove symptom entry.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLoadSamples = async () => {
    setSeeding(true);
    setError("");
    setNotice("");
    try {
      const seeded = await seedSamplePcosLogs();
      if (seeded.length > 0) {
        setNotice("Added 4 sample entries so you can explore the charts right away.");
      }
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to add sample entries.");
    } finally {
      setSeeding(false);
    }
  };

  const handleCopyDoctorSummary = async () => {
    if (!analytics || logs.length === 0) return;
    const kpis = analytics.kpis || {};
    const lines = [
      `PCOS & Endometriosis Symptom Summary (${startDate || "All recorded dates"}${
        endDate ? ` to ${endDate}` : ""
      })`,
      `Total Logged Entries: ${kpis.count ?? logs.length}`,
      `Average Pelvic/Body Pain: ${
        kpis.avgPain !== null && kpis.avgPain !== undefined ? `${kpis.avgPain}/10` : "Not logged"
      }`,
      `Average Fatigue: ${
        kpis.avgFatigue !== null && kpis.avgFatigue !== undefined
          ? `${kpis.avgFatigue}/10`
          : "Not logged"
      }`,
      `Average Sleep: ${
        kpis.avgSleep !== null && kpis.avgSleep !== undefined ? `${kpis.avgSleep}h` : "Not logged"
      }`,
      `Latest Recorded Cycle Day: ${
        kpis.latestCycleDay !== null && kpis.latestCycleDay !== undefined
          ? `Day ${kpis.latestCycleDay}`
          : "Not logged"
      }`,
      "",
      "Recent Entries:",
      ...logs.slice(0, 10).map(
        (row) =>
          `- ${row.logDate}: Cycle Day ${row.cycleDay ?? "—"}, Pain ${
            row.painLevel ?? "—"
          }/10, Fatigue ${row.fatigueLevel ?? "—"}/10, Acne ${
            row.acneSeverity ?? "—"
          }/5, Sleep ${row.sleepHours ?? "—"}h, Mood ${row.mood ?? "—"}`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setError("Clipboard permission unavailable in this browser.");
    }
  };

  const kpis = analytics?.kpis || {
    count: 0,
    avgPain: null,
    avgFatigue: null,
    avgSleep: null,
    latestCycleDay: null,
  };

  const filterDescription =
    startDate || endDate
      ? `Filtered ${startDate || "start"} to ${endDate || "today"} — Summary cards and all 4 charts aggregate ${logs.length} matching ${
          logs.length === 1 ? "record" : "records"
        }.`
      : `Showing all recorded dates — Summary cards and all 4 charts aggregate ${logs.length} matching ${
          logs.length === 1 ? "record" : "records"
        }.`;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Breadcrumb & Page Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 mb-2">
            <Link
              to="/health"
              className="inline-flex items-center gap-1 hover:text-brand-800 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Women&apos;s Health Hub
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-slate-500">PCOS &amp; Endometriosis Tracker</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-brand-700 shrink-0" />
            PCOS &amp; Endometriosis Symptom Tracker &amp; Analytics
          </h1>
          <p className="text-sm text-slate-600 mt-1.5 max-w-3xl">
            Record cycle days, pelvic pain, fatigue, acne, sleep, and mood to spot longitudinal patterns and copy a structured summary for medical visits.
          </p>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyDoctorSummary}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-navy-800 whitespace-nowrap transition"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  Summary Copied
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Visit Summary
                </>
              )}
            </button>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-50 text-xs font-semibold text-navy-800 whitespace-nowrap transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh Logs
            </button>
          </div>
        )}
      </div>

      {/* Medical Disclaimer */}
      <div className="bg-brand-50 border border-brand-200 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-navy-800">
        <ShieldAlert className="w-5 h-5 text-brand-700 shrink-0 mt-0.5" />
        <p>
          <strong>Educational &amp; Visit-Prep Tool Only:</strong> Symptom trends support conversations with a gynecologist, endocrinologist, or primary care clinician and do not constitute a medical diagnosis.
        </p>
      </div>

      {/* Auth Gate for Unauthenticated Visitors */}
      {!authLoading && !user ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-navy-900">
            Sign in to record and analyze your symptom history
          </h2>
          <p className="text-sm text-slate-600 max-w-xl mx-auto">
            Your symptom records are strictly isolated to your personal account so only you can view, add, filter, or delete entries across sessions.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
            >
              Log In to Track Symptoms
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-navy-900 text-sm font-semibold transition"
            >
              Create Free Account
            </Link>
          </div>
        </div>
      ) : null}

      {/* Interactive Tracker Workspace for Signed-in Members */}
      {user && (
        <>
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              {notice}
            </div>
          )}

          {/* Date Range Filter */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <Filter className="w-4 h-4 text-brand-700" />
                Filter Symptom Records by Date Range
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!startDate && !endDate}
                className="px-3.5 py-2 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap transition"
              >
                Reset Date Filter
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="pcos-start-date"
                  className="block text-xs font-semibold text-navy-800 mb-1.5"
                >
                  Start Date (From)
                </label>
                <div className="relative">
                  <input
                    id="pcos-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pcos-end-date"
                  className="block text-xs font-semibold text-navy-800 mb-1.5"
                >
                  End Date (To)
                </label>
                <div className="relative">
                  <input
                    id="pcos-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                {filterDescription}
              </div>
            </div>
          </div>

          {/* 5 KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Matching Logs</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {loading ? "…" : kpis.count}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Avg Pain</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgPain !== null && kpis.avgPain !== undefined
                  ? `${kpis.avgPain}/10`
                  : "—"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Avg Fatigue</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgFatigue !== null && kpis.avgFatigue !== undefined
                  ? `${kpis.avgFatigue}/10`
                  : "—"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4">
              <p className="text-xs font-medium text-slate-500">Avg Sleep</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgSleep !== null && kpis.avgSleep !== undefined
                  ? `${kpis.avgSleep}h`
                  : "—"}
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 col-span-2 sm:col-span-1">
              <p className="text-xs font-medium text-slate-500">Latest Cycle Day</p>
              <p className="text-2xl font-bold text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.latestCycleDay !== null && kpis.latestCycleDay !== undefined
                  ? `Day ${kpis.latestCycleDay}`
                  : "—"}
              </p>
            </div>
          </div>

          {/* Empty / Loading / Analytics Charts */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-72 bg-white rounded-2xl border border-slate-200 animate-pulse p-5" />
              <div className="h-72 bg-white rounded-2xl border border-slate-200 animate-pulse p-5" />
            </div>
          ) : logs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
              <HeartPulse className="w-8 h-8 text-brand-700 mx-auto" />
              <h2 className="text-lg font-bold text-navy-900">
                {startDate || endDate
                  ? "No symptom entries match your selected date range"
                  : "No symptom entries recorded yet"}
              </h2>
              <p className="text-sm text-slate-600 max-w-lg mx-auto">
                {startDate || endDate
                  ? "Try clearing your date filter or adding a new entry below."
                  : "Add your first entry in the form below, or load 4 realistic sample records to preview all interactive charts immediately."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {!startDate && !endDate && (
                  <button
                    type="button"
                    onClick={handleLoadSamples}
                    disabled={seeding}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-white text-xs font-semibold transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    {seeding ? "Adding Sample Logs..." : "Load 4 Sample Entries"}
                  </button>
                )}
                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-navy-900 text-xs font-semibold transition"
                  >
                    Show All Dates
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SymptomFrequencyPanel
                  frequency={analytics?.frequency || []}
                  totalLogs={logs.length}
                />
                <PainFatigueTrendChart
                  chronological={analytics?.chronological || []}
                />
              </div>

              <CycleDayHistoryChart
                chronological={analytics?.chronological || []}
              />

              <SeverityDistributionPanel
                severityDistribution={analytics?.severityDistribution}
              />
            </>
          )}

          {/* Add Entry Form */}
          <form
            onSubmit={handleAddEntry}
            className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4"
          >
            <div>
              <h2 className="text-base font-bold text-navy-900">
                Add Symptom Log Entry
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Leave any optional metric blank to record unrecorded (null), distinct from an explicit 0 symptom rating.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
              <div className="col-span-2 sm:col-span-2 lg:col-span-1">
                <label
                  htmlFor="entry-date"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Log Date
                </label>
                <input
                  id="entry-date"
                  type="date"
                  required
                  value={form.logDate}
                  onChange={(e) => handleFieldChange("logDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs sm:text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-cycle"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Cycle Day (1–180)
                </label>
                <input
                  id="entry-cycle"
                  type="number"
                  min={1}
                  max={180}
                  step={1}
                  placeholder="e.g. 15"
                  value={form.cycleDay}
                  onChange={(e) => handleFieldChange("cycleDay", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-pain"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Pain (0–10)
                </label>
                <input
                  id="entry-pain"
                  type="number"
                  min={0}
                  max={10}
                  step={1}
                  placeholder="0–10"
                  value={form.painLevel}
                  onChange={(e) => handleFieldChange("painLevel", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-fatigue"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Fatigue (0–10)
                </label>
                <input
                  id="entry-fatigue"
                  type="number"
                  min={0}
                  max={10}
                  step={1}
                  placeholder="0–10"
                  value={form.fatigueLevel}
                  onChange={(e) => handleFieldChange("fatigueLevel", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-acne"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Acne (0–5)
                </label>
                <input
                  id="entry-acne"
                  type="number"
                  min={0}
                  max={5}
                  step={1}
                  placeholder="0–5"
                  value={form.acneSeverity}
                  onChange={(e) => handleFieldChange("acneSeverity", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-sleep"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Sleep (hrs)
                </label>
                <input
                  id="entry-sleep"
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  placeholder="e.g. 7.5"
                  value={form.sleepHours}
                  onChange={(e) => handleFieldChange("sleepHours", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-mood"
                  className="block text-xs font-semibold text-navy-800 mb-1"
                >
                  Mood
                </label>
                <select
                  id="entry-mood"
                  value={form.mood}
                  onChange={(e) => handleFieldChange("mood", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-2.5 py-2 text-sm text-navy-900 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">Unrecorded</option>
                  {PCOS_MOOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                <Calendar className="w-3.5 h-3.5" />
                Structured numeric fields keep your log easy to review in clinical visits.
              </span>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap transition"
              >
                <Plus className="w-4 h-4" />
                {submitting ? "Saving..." : "Add Symptom Entry"}
              </button>
            </div>
          </form>

          {/* Structured Log History Table */}
          {logs.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Cycle Day</th>
                      <th className="py-3 px-4 text-right">Pain</th>
                      <th className="py-3 px-4 text-right">Fatigue</th>
                      <th className="py-3 px-4 text-right">Acne</th>
                      <th className="py-3 px-4 text-right">Sleep</th>
                      <th className="py-3 px-4">Mood</th>
                      <th className="py-3 px-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                    {logs.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-medium text-navy-900 tabular-nums whitespace-nowrap">
                          {row.logDate}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                          {row.cycleDay !== null && row.cycleDay !== undefined
                            ? row.cycleDay
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                          {row.painLevel !== null && row.painLevel !== undefined
                            ? `${row.painLevel}/10`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                          {row.fatigueLevel !== null && row.fatigueLevel !== undefined
                            ? `${row.fatigueLevel}/10`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                          {row.acneSeverity !== null && row.acneSeverity !== undefined
                            ? `${row.acneSeverity}/5`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-right text-slate-700 tabular-nums">
                          {row.sleepHours !== null && row.sleepHours !== undefined
                            ? `${Number(row.sleepHours).toFixed(1)}h`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-slate-700">
                          {row.mood || "—"}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteEntry(row.id)}
                            disabled={deletingId === row.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 text-xs font-medium text-slate-700 disabled:opacity-50 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            {deletingId === row.id ? "Removing..." : "Remove"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* Educational Overview Cards */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          PCOS &amp; Endometriosis Clinical Literacy Overview
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PCOS_EDUCATION_CARDS.map((card) => (
            <div
              key={card.title}
              className="bg-white rounded-2xl border border-slate-200 p-5"
            >
              <h3 className="text-sm font-bold text-navy-900">{card.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Clinical Reference Sources */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <h2 className="text-sm font-bold text-navy-900 mb-3">
          Verified Clinical Reference Sources (PCOS &amp; Endometriosis)
        </h2>
        <div className="divide-y divide-slate-100">
          {PCOS_CLINICAL_REFERENCES.map((ref) => (
            <div
              key={ref.url}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
            >
              <div>
                <span className="font-semibold text-navy-900">{ref.org}</span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="text-slate-600">{ref.title}</span>
              </div>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-800 whitespace-nowrap shrink-0"
              >
                Source
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
