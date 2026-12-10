import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  Calendar,
  Check,
  Copy,
  Download,
  ExternalLink,
  Filter,
  HeartPulse,
  Lock,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import {
  PCOS_CLINICAL_REFERENCES,
  PCOS_EDUCATION_CARDS,
  PCOS_FLOW_OPTIONS,
  PCOS_FOCUS_MODES,
  PCOS_MOOD_OPTIONS,
  createPcosLog,
  deletePcosLog,
  fetchPcosLogs,
  seedSamplePcosLogs,
  updatePcosLog,
} from "../services/pcosService";
import {
  CycleDayHistoryChart,
  PainFatigueTrendChart,
  SeverityDistributionPanel,
  SymptomFrequencyPanel,
} from "../components/PcosCharts";
import { formatPcosLogsCsv } from "../../../lib/pcosValidation.js";

const FOCUS_MODE_STORAGE_KEY = "hershield_tracker_focus_mode";

function getInitialFocusMode() {
  try {
    const saved = localStorage.getItem(FOCUS_MODE_STORAGE_KEY);
    if (saved && PCOS_FOCUS_MODES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage unavailability
  }
  return PCOS_FOCUS_MODES[0];
}

function getTodayIso() {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_FORM = {
  logDate: getTodayIso(),
  cycleDay: "",
  menstrualFlow: "",
  painLevel: "",
  fatigueLevel: "",
  acneSeverity: "",
  sleepHours: "",
  mood: "",
  focusMode: PCOS_FOCUS_MODES[0],
};

function getMoodLabel(mood, t) {
  if (!mood) return "—";
  const key = `mood${mood}`;
  return t?.[key] || mood;
}

function getFlowLabel(flow, t) {
  if (!flow) return "—";
  const key = `flow${flow}`;
  return t?.[key] || flow;
}

function getFocusModeLabel(mode, t) {
  if (mode === "Cycle & PCOS") return t?.focusModeCycle || mode;
  if (mode === "Perimenopause") return t?.focusModePerimenopause || mode;
  if (mode === "Postpartum") return t?.focusModePostpartum || mode;
  return mode || "—";
}

function getFocusModeDesc(mode, t) {
  if (mode === "Perimenopause") {
    return (
      t?.focusModePeriDesc ||
      "Tracks cycle shifts, spotting or heavy flow changes, fatigue, sleep disruption, and mood patterns during perimenopause."
    );
  }
  if (mode === "Postpartum") {
    return (
      t?.focusModePostDesc ||
      "Tracks postpartum recovery bleeding (flow), pelvic or body pain, sleep hours, fatigue, and mood after birth."
    );
  }
  return (
    t?.focusModeCycleDesc ||
    "Tracks cycle progression, pelvic pain, hormonal acne, fatigue, and menstrual flow for PCOS or endometriosis visits."
  );
}

export default function PcosTrackerPage() {
  const { user, loading: authLoading } = useAuth();
  const { language, t, localizedContent } = useRegion() || {};
  const pcosCards = localizedContent?.pcosCards || PCOS_EDUCATION_CARDS;

  const [activeFocusMode, setActiveFocusMode] = useState(getInitialFocusMode);
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    focusMode: getInitialFocusMode(),
  }));
  const [submitting, setSubmitting] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [seeding, setSeeding] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const formRef = useRef(null);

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

  const handleSelectFocusMode = (mode) => {
    setActiveFocusMode(mode);
    setForm((prev) => ({ ...prev, focusMode: mode }));
    try {
      localStorage.setItem(FOCUS_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage unavailability
    }
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmitEntry = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");
    const payload = {
      logDate: form.logDate,
      cycleDay: form.cycleDay === "" ? null : Number(form.cycleDay),
      menstrualFlow: form.menstrualFlow || null,
      painLevel: form.painLevel === "" ? null : Number(form.painLevel),
      fatigueLevel: form.fatigueLevel === "" ? null : Number(form.fatigueLevel),
      acneSeverity: form.acneSeverity === "" ? null : Number(form.acneSeverity),
      sleepHours: form.sleepHours === "" ? null : Number(form.sleepHours),
      mood: form.mood || null,
      focusMode: form.focusMode || activeFocusMode,
    };
    try {
      if (editingId) {
        await updatePcosLog(editingId, payload);
        setEditingId(null);
        setNotice(t?.pcosUpdatedNotice || "Symptom entry updated.");
      } else {
        await createPcosLog(payload);
        setNotice(t?.pcosSavedNotice || "Symptom entry saved.");
      }
      setForm({
        ...EMPTY_FORM,
        logDate: getTodayIso(),
        focusMode: activeFocusMode,
      });
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to save symptom entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditEntry = (row) => {
    setError("");
    setNotice("");
    setEditingId(row.id);
    setForm({
      logDate: row.logDate || getTodayIso(),
      cycleDay: row.cycleDay !== null && row.cycleDay !== undefined ? String(row.cycleDay) : "",
      menstrualFlow: row.menstrualFlow || "",
      painLevel: row.painLevel !== null && row.painLevel !== undefined ? String(row.painLevel) : "",
      fatigueLevel:
        row.fatigueLevel !== null && row.fatigueLevel !== undefined ? String(row.fatigueLevel) : "",
      acneSeverity:
        row.acneSeverity !== null && row.acneSeverity !== undefined ? String(row.acneSeverity) : "",
      sleepHours:
        row.sleepHours !== null && row.sleepHours !== undefined ? String(row.sleepHours) : "",
      mood: row.mood || "",
      focusMode: row.focusMode || activeFocusMode,
    });
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      logDate: getTodayIso(),
      focusMode: activeFocusMode,
    });
  };

  const handleDeleteEntry = async (id) => {
    setDeletingId(id);
    setError("");
    setNotice("");
    try {
      await deletePcosLog(id);
      if (editingId === id) {
        handleCancelEdit();
      }
      setNotice(t?.pcosRemovedNotice || "Symptom entry removed.");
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
        setNotice(
          t?.pcosSamplesLoadedNotice ||
            "Added 4 sample entries so you can explore the charts right away."
        );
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
      `${t?.pcosReportTitle || "PCOS & Endometriosis Symptom Summary"} (${
        startDate || t?.pcosAllDatesLabel || "All recorded dates"
      }${endDate ? ` ${t?.pcosToLabel || "to"} ${endDate}` : ""})`,
      `${t?.pcosReportFocusMode || "Focus Mode:"} ${getFocusModeLabel(activeFocusMode, t)}`,
      `${t?.pcosKpiLogs || "Matching Logs"}: ${kpis.count ?? logs.length}`,
      `${t?.pcosKpiPain || "Avg Pain"}: ${
        kpis.avgPain !== null && kpis.avgPain !== undefined ? `${kpis.avgPain}/10` : t?.pcosUnrecorded || "Unrecorded"
      }`,
      `${t?.pcosKpiFatigue || "Avg Fatigue"}: ${
        kpis.avgFatigue !== null && kpis.avgFatigue !== undefined
          ? `${kpis.avgFatigue}/10`
          : t?.pcosUnrecorded || "Unrecorded"
      }`,
      `${t?.pcosKpiSleep || "Avg Sleep"}: ${
        kpis.avgSleep !== null && kpis.avgSleep !== undefined ? `${kpis.avgSleep}h` : t?.pcosUnrecorded || "Unrecorded"
      }`,
      `${t?.pcosKpiCycle || "Latest Cycle Day"}: ${
        kpis.latestCycleDay !== null && kpis.latestCycleDay !== undefined
          ? `${t?.pcosDayPrefix || "Day"} ${kpis.latestCycleDay}`
          : t?.pcosUnrecorded || "Unrecorded"
      }`,
      `${t?.pcosKpiFlow || "Latest Flow"}: ${
        kpis.latestFlow
          ? `${getFlowLabel(kpis.latestFlow, t)} (${kpis.bleedingDays ?? 0} ${
              t?.pcosBleedingDaysSuffix || "bleeding"
            })`
          : t?.pcosUnrecorded || "Unrecorded"
      }`,
      "",
      ...logs.slice(0, 10).map(
        (row) =>
          `- ${row.logDate}: ${t?.pcosColCycle || "Cycle Day"} ${row.cycleDay ?? "—"}, ${
            t?.pcosColFlow || "Flow"
          } ${getFlowLabel(row.menstrualFlow, t)}, ${
            t?.pcosColPain || "Pain"
          } ${row.painLevel ?? "—"}/10, ${t?.pcosColFatigue || "Fatigue"} ${
            row.fatigueLevel ?? "—"
          }/10, ${t?.pcosColAcne || "Acne"} ${row.acneSeverity ?? "—"}/5, ${
            t?.pcosColSleep || "Sleep"
          } ${row.sleepHours ?? "—"}h, ${t?.pcosColMood || "Mood"} ${getMoodLabel(
            row.mood,
            t
          )}, ${t?.pcosColMode || "Mode"} ${
            row.focusMode ? getFocusModeLabel(row.focusMode, t) : "—"
          }`
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      setError(t?.pcosClipboardUnavailable || "Clipboard permission unavailable in this browser.");
    }
  };

  const handlePrintReport = () => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  };

  const handleExportCsv = () => {
    if (!logs || logs.length === 0) return;
    const csv = formatPcosLogsCsv(logs);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `hershield-symptom-logs-${getTodayIso()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const kpis = analytics?.kpis || {
    count: 0,
    avgPain: null,
    avgFatigue: null,
    avgSleep: null,
    latestCycleDay: null,
    latestFlow: null,
    bleedingDays: 0,
  };

  const recordUnit =
    logs.length === 1
      ? t?.pcosRecordSingular || "record"
      : t?.pcosRecordPlural || "records";

  const activeRangeLabel =
    startDate || endDate
      ? `${startDate || "…"} ${t?.pcosToLabel || "to"} ${endDate || getTodayIso()}`
      : t?.pcosAllDatesLabel || "All recorded dates";

  const filterDescription =
    startDate || endDate
      ? `${t?.pcosFilterFilteredPrefix || "Filtered"} (${activeRangeLabel}) — ${
          t?.pcosFilterAggregatesMid || "Summary cards and all 4 charts aggregate"
        } ${logs.length} ${t?.pcosFilterAggregatesEnd || "matching"} ${recordUnit}.`
      : `${t?.pcosFilterAllPrefix || "Showing all recorded dates"} — ${
          t?.pcosFilterAggregatesMid || "Summary cards and all 4 charts aggregate"
        } ${logs.length} ${t?.pcosFilterAggregatesEnd || "matching"} ${recordUnit}.`;

  const generatedTimestamp = new Date().toLocaleDateString(language || "en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 print:px-0 print:py-0 print:space-y-4">
      {/* Print-Only Formal Clinical Visit Report Header */}
      {user && (
        <div className="hidden print:block border-b-2 border-navy-900 pb-4 mb-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-navy-900">
                {t?.pcosReportTitle || "HerShield AI — Clinical Visit Symptom Summary"}
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                {t?.pcosDisclaimerBody}
              </p>
            </div>
            <div className="text-end text-xs text-slate-700 space-y-0.5 shrink-0">
              <p>
                <strong>{t?.pcosReportPatient || "Account:"}</strong>{" "}
                {user.displayName || user.email}
              </p>
              <p>
                <strong>{t?.pcosReportFocusMode || "Focus Mode:"}</strong>{" "}
                {getFocusModeLabel(activeFocusMode, t)}
              </p>
              <p>
                <strong>{t?.pcosReportRange || "Date Range:"}</strong> {activeRangeLabel}
              </p>
              <p>
                <strong>{t?.pcosReportGenerated || "Generated:"}</strong> {generatedTimestamp}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Top Breadcrumb & Page Header */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-300 mb-2">
            <Link
              to="/health"
              className="inline-flex items-center gap-1 hover:text-brand-800 dark:hover:text-brand-200 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              {t?.dashHealth || "Women's Health Hub"}
            </Link>
            <span className="text-slate-300 dark:text-slate-600">/</span>
            <span className="text-slate-500 dark:text-slate-400">
              {t?.dashPcosTracker || "Women's Symptom Tracker"}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 dark:text-slate-100 flex items-center gap-2.5">
            <Activity className="w-6 h-6 text-brand-700 dark:text-brand-300 shrink-0" />
            {t?.pcosTitle || "Women's Symptom Tracker & Analytics"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-3xl">
            {t?.pcosSubtitle ||
              "Track menstrual flow, cycle days, pain, fatigue, acne, sleep, and mood across Cycle & PCOS, Perimenopause, or Postpartum modes for medical visits."}
          </p>
        </div>

        {user && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyDoctorSummary}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-navy-800 dark:text-slate-100 whitespace-nowrap transition"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  {t?.pcosSummaryCopied || "Summary Copied"}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {t?.pcosCopySummary || "Copy Visit Summary"}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-navy-800 dark:text-slate-100 whitespace-nowrap transition"
            >
              <Download className="w-3.5 h-3.5" />
              {t?.pcosExportCsv || "Export CSV"}
            </button>

            <button
              type="button"
              onClick={handlePrintReport}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap transition"
            >
              <Printer className="w-3.5 h-3.5" />
              {t?.pcosPrintReport || "Print / PDF Report"}
            </button>

            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 text-xs font-semibold text-navy-800 dark:text-slate-100 whitespace-nowrap transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              {t?.pcosRefreshLogs || "Refresh Logs"}
            </button>
          </div>
        )}
      </div>

      {/* Medical Disclaimer */}
      <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-2xl p-4 flex items-start gap-3 text-xs sm:text-sm text-navy-800 dark:text-slate-200 print:border-slate-300 print:bg-white print:text-navy-800">
        <ShieldAlert className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5 print:text-brand-700" />
        <p>
          <strong>{t?.pcosDisclaimerPrefix || "Educational & Visit-Prep Tool Only:"}</strong>{" "}
          {t?.pcosDisclaimerBody ||
            "Symptom trends support conversations with a gynecologist, endocrinologist, or primary care clinician and do not constitute a medical diagnosis."}
        </p>
      </div>

      {/* Auth Gate for Unauthenticated Visitors */}
      {!authLoading && !user ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-slate-100">
            {t?.pcosAuthTitle || "Sign in to record and analyze your symptom history"}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            {t?.pcosAuthBody ||
              "Your symptom records are strictly isolated to your personal account so only you can view, add, filter, or delete entries across sessions."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              className="px-5 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition"
            >
              {t?.pcosLoginBtn || "Log In to Track Symptoms"}
            </Link>
            <Link
              to="/register"
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-navy-900 dark:text-slate-100 text-sm font-semibold transition"
            >
              {t?.createFreeAccount || "Create Free Account"}
            </Link>
          </div>
        </div>
      ) : null}

      {/* Interactive Tracker Workspace for Signed-in Members */}
      {user && (
        <>
          {error && (
            <div className="rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-800 dark:text-rose-200 print:hidden">
              {error}
            </div>
          )}

          {notice && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 print:hidden">
              {notice}
            </div>
          )}

          {/* Focus Mode Selector (Cycle & PCOS / Perimenopause / Postpartum) */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-3 print:hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <span className="text-sm font-bold text-navy-900 dark:text-slate-100">
                {t?.pcosFocusModeLabel || "Focus Mode:"}
              </span>
              <div className="flex flex-wrap gap-2">
                {PCOS_FOCUS_MODES.map((mode) => {
                  const selected = activeFocusMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectFocusMode(mode)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                        selected
                          ? "bg-brand-700 text-white border-brand-700"
                          : "bg-white dark:bg-slate-800 text-navy-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-brand-400"
                      }`}
                    >
                      {getFocusModeLabel(mode, t)}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {getFocusModeDesc(activeFocusMode, t)}
            </p>
          </div>

          {/* Date Range Filter */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 print:hidden">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900 dark:text-slate-100">
                <Filter className="w-4 h-4 text-brand-700 dark:text-brand-400" />
                {t?.pcosFilterTitle || "Filter Symptom Records by Date Range"}
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                disabled={!startDate && !endDate}
                className="px-3.5 py-2 rounded-xl bg-navy-900 dark:bg-brand-700 hover:bg-navy-800 dark:hover:bg-brand-600 disabled:opacity-40 text-white text-xs font-semibold whitespace-nowrap transition"
              >
                {t?.pcosResetFilter || "Reset Date Filter"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label
                  htmlFor="pcos-start-date"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1.5"
                >
                  {t?.pcosStartDate || "Start Date (From)"}
                </label>
                <div className="relative">
                  <input
                    id="pcos-start-date"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="pcos-end-date"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1.5"
                >
                  {t?.pcosEndDate || "End Date (To)"}
                </label>
                <div className="relative">
                  <input
                    id="pcos-end-date"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {filterDescription}
              </div>
            </div>
          </div>

          {/* 6 KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiLogs || "Matching Logs"}</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 tabular-nums">
                {loading ? "…" : kpis.count}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiPain || "Avg Pain"}</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgPain !== null && kpis.avgPain !== undefined
                  ? `${kpis.avgPain}/10`
                  : "—"}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiFatigue || "Avg Fatigue"}</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgFatigue !== null && kpis.avgFatigue !== undefined
                  ? `${kpis.avgFatigue}/10`
                  : "—"}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiSleep || "Avg Sleep"}</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.avgSleep !== null && kpis.avgSleep !== undefined
                  ? `${kpis.avgSleep}h`
                  : "—"}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiCycle || "Latest Cycle Day"}</p>
              <p className="text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 tabular-nums">
                {loading
                  ? "…"
                  : kpis.latestCycleDay !== null && kpis.latestCycleDay !== undefined
                  ? `${t?.pcosDayPrefix || "Day"} ${kpis.latestCycleDay}`
                  : "—"}
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 print:text-slate-600">{t?.pcosKpiFlow || "Latest Flow"}</p>
              <p className="text-xl sm:text-2xl font-bold text-navy-900 dark:text-slate-100 print:text-navy-900 mt-1 truncate">
                {loading
                  ? "…"
                  : kpis.latestFlow
                  ? getFlowLabel(kpis.latestFlow, t)
                  : "—"}
              </p>
              {!loading && kpis.latestFlow && (
                <p className="text-[11px] text-slate-500 dark:text-slate-400 print:text-slate-600 mt-0.5 tabular-nums">
                  {kpis.bleedingDays ?? 0} {t?.pcosBleedingDaysSuffix || "bleeding"}
                </p>
              )}
            </div>
          </div>

          {/* Empty / Loading / Analytics Charts */}
          {loading ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-72 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse p-5" />
              <div className="h-72 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 animate-pulse p-5" />
            </div>
          ) : logs.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center space-y-3">
              <HeartPulse className="w-8 h-8 text-brand-700 dark:text-brand-400 mx-auto" />
              <h2 className="text-lg font-bold text-navy-900 dark:text-slate-100">
                {startDate || endDate
                  ? t?.pcosEmptyFilteredTitle ||
                    "No symptom entries match your selected date range"
                  : t?.pcosEmptyNoRecordsTitle || "No symptom entries recorded yet"}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                {startDate || endDate
                  ? t?.pcosEmptyFilteredDesc ||
                    "Try clearing your date filter or adding a new entry below."
                  : t?.pcosEmptyNoRecordsDesc ||
                    "Add your first entry in the form below, or load 4 realistic sample records to preview all interactive charts immediately."}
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
                    {seeding ? "..." : t?.pcosLoadSamplesBtn || "Load 4 Sample Entries"}
                  </button>
                )}
                {(startDate || endDate) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-navy-900 dark:text-slate-100 text-xs font-semibold transition"
                  >
                    {t?.pcosShowAllDates || "Show All Dates"}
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

          {/* Add / Edit Entry Form */}
          <form
            ref={formRef}
            onSubmit={handleSubmitEntry}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4 print:hidden"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-navy-900 dark:text-slate-100">
                  {editingId
                    ? t?.pcosEditEntryTitle || "Edit Symptom Entry"
                    : t?.pcosAddEntryTitle || "Add Symptom Log Entry"}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {t?.pcosAddEntryHint ||
                    "Leave any optional metric blank to record unrecorded (null), distinct from an explicit 0 symptom rating."}
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                >
                  <X className="w-3.5 h-3.5" />
                  {t?.pcosCancelEdit || "Cancel Edit"}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              <div>
                <label
                  htmlFor="entry-date"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldDate || "Log Date"}
                </label>
                <input
                  id="entry-date"
                  type="date"
                  required
                  value={form.logDate}
                  onChange={(e) => handleFieldChange("logDate", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-xs sm:text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-cycle"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldCycle || "Cycle Day (1–180)"}
                </label>
                <input
                  id="entry-cycle"
                  type="number"
                  min={1}
                  max={180}
                  step={1}
                  placeholder="15"
                  value={form.cycleDay}
                  onChange={(e) => handleFieldChange("cycleDay", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-flow"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldFlow || "Menstrual Flow"}
                </label>
                <select
                  id="entry-flow"
                  value={form.menstrualFlow}
                  onChange={(e) => handleFieldChange("menstrualFlow", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">{t?.pcosUnrecorded || "Unrecorded"}</option>
                  {PCOS_FLOW_OPTIONS.map((f) => (
                    <option key={f} value={f}>
                      {getFlowLabel(f, t)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="entry-pain"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldPain || "Pain (0–10)"}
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
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-fatigue"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldFatigue || "Fatigue (0–10)"}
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
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-acne"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldAcne || "Acne (0–5)"}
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
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-sleep"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldSleep || "Sleep (hrs)"}
                </label>
                <input
                  id="entry-sleep"
                  type="number"
                  min={0}
                  max={24}
                  step={0.5}
                  placeholder="7.5"
                  value={form.sleepHours}
                  onChange={(e) => handleFieldChange("sleepHours", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 tabular-nums focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label
                  htmlFor="entry-mood"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldMood || "Mood"}
                </label>
                <select
                  id="entry-mood"
                  value={form.mood}
                  onChange={(e) => handleFieldChange("mood", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">{t?.pcosUnrecorded || "Unrecorded"}</option>
                  {PCOS_MOOD_OPTIONS.map((m) => (
                    <option key={m} value={m}>
                      {getMoodLabel(m, t)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor="entry-focus-mode"
                  className="block text-xs font-semibold text-navy-800 dark:text-slate-200 mb-1"
                >
                  {t?.pcosFieldFocusMode || "Focus Mode"}
                </label>
                <select
                  id="entry-focus-mode"
                  value={form.focusMode}
                  onChange={(e) => handleFieldChange("focusMode", e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 px-2.5 py-2 text-sm text-navy-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {PCOS_FOCUS_MODES.map((mode) => (
                    <option key={mode} value={mode}>
                      {getFocusModeLabel(mode, t)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Calendar className="w-3.5 h-3.5" />
                {t?.pcosSubtitle ||
                  "Structured numeric fields keep your log easy to review in clinical visits."}
              </span>

              <div className="flex items-center gap-2">
                {editingId && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold whitespace-nowrap transition"
                  >
                    {t?.pcosCancelEdit || "Cancel Edit"}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-navy-900 dark:bg-brand-700 hover:bg-navy-800 dark:hover:bg-brand-600 disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap transition"
                >
                  {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                  {submitting
                    ? t?.pcosSaving || "Saving..."
                    : editingId
                    ? t?.pcosSaveChanges || "Save Changes"
                    : t?.pcosAddEntryBtn || "Add Symptom Entry"}
                </button>
              </div>
            </div>
          </form>

          {/* Structured Log History Table */}
          {logs.length > 0 && (
            <div className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 overflow-hidden break-inside-avoid">
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 print:border-slate-200 bg-slate-50 dark:bg-slate-800/70 print:bg-slate-50 text-xs font-semibold text-slate-500 dark:text-slate-400 print:text-slate-600">
                      <th className="py-3 px-4 text-start">{t?.pcosColDate || "Date"}</th>
                      <th className="py-3 px-4 text-end">{t?.pcosColCycle || "Cycle Day"}</th>
                      <th className="py-3 px-4 text-start">{t?.pcosColFlow || "Flow"}</th>
                      <th className="py-3 px-4 text-end">{t?.pcosColPain || "Pain"}</th>
                      <th className="py-3 px-4 text-end">{t?.pcosColFatigue || "Fatigue"}</th>
                      <th className="py-3 px-4 text-end">{t?.pcosColAcne || "Acne"}</th>
                      <th className="py-3 px-4 text-end">{t?.pcosColSleep || "Sleep"}</th>
                      <th className="py-3 px-4 text-start">{t?.pcosColMood || "Mood"}</th>
                      <th className="py-3 px-4 text-start">{t?.pcosColMode || "Mode"}</th>
                      <th className="py-3 px-4 text-end print:hidden">{t?.pcosColAction || "Action"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 print:divide-slate-100 text-xs sm:text-sm">
                    {logs.map((row) => (
                      <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition">
                        <td className="py-3 px-4 font-medium text-navy-900 dark:text-slate-100 print:text-navy-900 tabular-nums whitespace-nowrap">
                          {row.logDate}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300 print:text-slate-700 tabular-nums">
                          {row.cycleDay !== null && row.cycleDay !== undefined
                            ? row.cycleDay
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 print:text-slate-700 whitespace-nowrap">
                          {getFlowLabel(row.menstrualFlow, t)}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300 print:text-slate-700 tabular-nums">
                          {row.painLevel !== null && row.painLevel !== undefined
                            ? `${row.painLevel}/10`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300 print:text-slate-700 tabular-nums">
                          {row.fatigueLevel !== null && row.fatigueLevel !== undefined
                            ? `${row.fatigueLevel}/10`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300 print:text-slate-700 tabular-nums">
                          {row.acneSeverity !== null && row.acneSeverity !== undefined
                            ? `${row.acneSeverity}/5`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-end text-slate-700 dark:text-slate-300 print:text-slate-700 tabular-nums">
                          {row.sleepHours !== null && row.sleepHours !== undefined
                            ? `${Number(row.sleepHours).toFixed(1)}h`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-slate-700 dark:text-slate-300 print:text-slate-700 whitespace-nowrap">
                          {getMoodLabel(row.mood, t)}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 print:text-slate-600 text-xs whitespace-nowrap">
                          {row.focusMode ? getFocusModeLabel(row.focusMode, t) : "—"}
                        </td>
                        <td className="py-3 px-4 text-end print:hidden">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditEntry(row)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/60 hover:text-brand-700 dark:hover:text-brand-300 text-xs font-medium text-slate-700 dark:text-slate-200 transition"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              {t?.pcosEdit || "Edit"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEntry(row.id)}
                              disabled={deletingId === row.id}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/60 hover:text-rose-700 dark:hover:text-rose-300 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-50 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              {deletingId === row.id
                                ? t?.pcosRemoving || "Removing..."
                                : t?.pcosRemove || "Remove"}
                            </button>
                          </div>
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
      <div className="space-y-3 break-inside-avoid">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t?.pcosOverviewHeading || "PCOS & Endometriosis Clinical Literacy Overview"}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pcosCards.map((card) => (
            <div
              key={card.title}
              className="bg-white dark:bg-slate-900 print:bg-white rounded-2xl border border-slate-200 dark:border-slate-800 print:border-slate-300 p-5"
            >
              <h3 className="text-sm font-bold text-navy-900 dark:text-slate-100 print:text-navy-900">{card.title}</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 print:text-slate-600 mt-2 leading-relaxed">
                {card.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Clinical Reference Sources */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 print:hidden">
        <h2 className="text-sm font-bold text-navy-900 dark:text-slate-100 mb-3">
          {t?.pcosSourcesHeading ||
            "Verified Clinical Reference Sources (PCOS & Endometriosis)"}
        </h2>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {PCOS_CLINICAL_REFERENCES.map((ref) => (
            <div
              key={ref.url}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
            >
              <div>
                <span className="font-semibold text-navy-900 dark:text-slate-100">{ref.org}</span>
                <span className="text-slate-400 mx-1.5">·</span>
                <span className="text-slate-600 dark:text-slate-300">{ref.title}</span>
              </div>
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-400 hover:text-brand-800 whitespace-nowrap shrink-0"
              >
                {t?.pcosSourceLink || "Source"}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
