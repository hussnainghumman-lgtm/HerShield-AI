import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  HeartPulse,
  History,
  Lock,
  PencilLine,
  Printer,
  ShieldAlert,
  Sparkles,
  Stethoscope,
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
import { computePcosAnalytics, formatPcosLogsCsv } from "../../../lib/pcosValidation.js";
import LogForm from "../components/tracker/LogForm";
import HistoryList from "../components/tracker/HistoryList";
import {
  CycleCalendar,
  KpiTiles,
  MoodSummary,
  PainFatigueChart,
  RANGES,
  RangePicker,
} from "../components/tracker/TrendsPanel";
import { addDays, daysBetween, isoDate } from "../components/tracker/trackerUi";

const FOCUS_MODE_STORAGE_KEY = "hershield_tracker_focus_mode";

function getInitialFocusMode() {
  try {
    const saved = localStorage.getItem(FOCUS_MODE_STORAGE_KEY);
    if (saved === "Cycle & PCOS") return "Cycle";
    if (saved && PCOS_FOCUS_MODES.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage unavailability
  }
  return PCOS_FOCUS_MODES[0];
}

function getTodayIso() {
  return isoDate();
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
  if (mode === "Cycle" || mode === "Cycle & PCOS") return t?.focusModeCycleOnly || "Cycle";
  if (mode === "PCOS") return t?.focusModePcos || "PCOS";
  if (mode === "Perimenopause") return t?.focusModePerimenopause || mode;
  if (mode === "Postpartum") return t?.focusModePostpartum || mode;
  return mode || "—";
}

function getFocusModeDesc(mode, t) {
  if (mode === "PCOS") {
    return (
      t?.focusModePcosDesc ||
      "Tracks hormonal acne flares, fatigue, pelvic pain, irregular cycle days, and sleep patterns for PCOS consultations."
    );
  }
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
    t?.focusModeCycleOnlyDesc ||
    "Tracks menstrual flow, cycle day, period pain, mood, and sleep across each menstrual cycle."
  );
}

export default function PcosTrackerPage() {
  const { user, loading: authLoading } = useAuth();
  const { language, t, localizedContent } = useRegion() || {};
  const pcosCards = localizedContent?.pcosCards || PCOS_EDUCATION_CARDS;

  const [activeFocusMode, setActiveFocusMode] = useState(getInitialFocusMode);
  const [modeFilter, setModeFilter] = useState("all");
  // All entries are loaded once; the date & mode filters are applied here, so switching
  // ranges/modes is instant and the calendar always has the full picture.
  const [allLogs, setAllLogs] = useState([]);
  const [tab, setTab] = useState("log");
  const [range, setRange] = useState("all");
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
      const result = await fetchPcosLogs();
      setAllLogs(result.logs || []);
    } catch (err) {
      setError(err?.message || "Unable to load your symptom logs right now.");
    } finally {
      setLoading(false);
    }
  }, [user?.uid]);

  useEffect(() => {
    if (user?.uid) {
      loadData();
    } else {
      setAllLogs([]);
    }
  }, [user?.uid, loadData]);

  const modeFilteredLogs = useMemo(
    () =>
      modeFilter === "all"
        ? allLogs
        : allLogs.filter((l) => {
            const normalized = l.focusMode === "Cycle & PCOS" ? "Cycle" : l.focusMode;
            return normalized === modeFilter;
          }),
    [allLogs, modeFilter]
  );

  const logs = useMemo(
    () =>
      [...modeFilteredLogs]
        .filter((l) => (!startDate || l.logDate >= startDate) && (!endDate || l.logDate <= endDate))
        .sort((a, b) => String(b.logDate).localeCompare(String(a.logDate))),
    [modeFilteredLogs, startDate, endDate]
  );
  const analytics = useMemo(() => (logs.length ? computePcosAnalytics(logs) : null), [logs]);

  const handleRange = (id) => {
    setRange(id);
    const r = RANGES.find((x) => x.id === id);
    setStartDate(r?.days ? addDays(getTodayIso(), -(r.days - 1)) : "");
    setEndDate("");
  };
  const handleDates = (from, to) => {
    setRange("custom");
    setStartDate(from);
    setEndDate(to);
  };
  const handleResetFilters = () => {
    setModeFilter("all");
    handleRange("all");
  };

  // Suggest today's cycle day from the latest logged one.
  const suggestedCycleDay = useMemo(() => {
    const latest = [...allLogs]
      .filter((l) => l.cycleDay !== null && l.cycleDay !== undefined && l.logDate <= form.logDate)
      .sort((a, b) => String(b.logDate).localeCompare(String(a.logDate)))[0];
    if (!latest) return null;
    const n = Number(latest.cycleDay) + daysBetween(latest.logDate, form.logDate);
    return n >= 1 && n <= 180 ? n : null;
  }, [allLogs, form.logDate]);
  // If today is already logged, open it for editing instead of adding a second entry.
  const prefilled = useRef(false);
  useEffect(() => {
    if (prefilled.current || !allLogs.length) return;
    prefilled.current = true;
    const existing = allLogs.find((l) => l.logDate === getTodayIso());
    if (existing) handleEditEntry(existing, { scroll: false });
  }, [allLogs]);

  const handleSelectFocusMode = (mode) => {
    setActiveFocusMode(mode);
    setForm((prev) => ({ ...prev, focusMode: mode }));
    if (modeFilter !== "all") {
      setModeFilter(mode);
    }
    try {
      localStorage.setItem(FOCUS_MODE_STORAGE_KEY, mode);
    } catch {
      // Ignore storage unavailability
    }
  };

  const handleFieldChange = (field, value) => {
    if (field === "logDate") {
      // Picking a day that already has an entry in the active mode opens it for editing.
      const existing =
        allLogs.find(
          (l) =>
            l.logDate === value &&
            ((l.focusMode === "Cycle & PCOS" ? "Cycle" : l.focusMode) === activeFocusMode)
        ) || allLogs.find((l) => l.logDate === value);
      if (existing) {
        handleEditEntry(existing);
        return;
      }
      setEditingId(null);
      setForm({ ...EMPTY_FORM, logDate: value, focusMode: activeFocusMode });
      return;
    }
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
      // The saved day stays open for editing, so the values stay visible.
      if (editingId) {
        await updatePcosLog(editingId, payload);
        setNotice(t?.pcosUpdatedNotice || "Symptom entry updated.");
      } else {
        const saved = await createPcosLog(payload);
        if (saved?.id !== undefined) setEditingId(saved.id);
        setNotice(t?.pcosSavedNotice || "Symptom entry saved.");
      }
      await loadData();
    } catch (err) {
      setError(err?.message || "Unable to save symptom entry.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditEntry = (row, { scroll = true } = {}) => {
    setError("");
    setNotice("");
    setEditingId(row.id);
    const normalizedMode = row.focusMode === "Cycle & PCOS" ? "Cycle" : row.focusMode;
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
      focusMode: normalizedMode || activeFocusMode,
    });
    setTab("log");
    if (scroll) window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
  };

  // Cancel throws away unsaved changes: a saved day goes back to its saved values.
  const handleCancelEdit = () => {
    const saved = allLogs.find((l) => l.id === editingId);
    if (saved) {
      handleEditEntry(saved, { scroll: false });
      return;
    }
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

  const handleLogDay = (iso) => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, logDate: iso, focusMode: activeFocusMode });
    setTab("log");
    window.setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 30);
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
    const modeDisplayLabel =
      modeFilter === "all" ? t?.trAllModes || "All modes" : getFocusModeLabel(modeFilter, t);
    const lines = [
      `${t?.pcosReportTitle || "PCOS & Endometriosis Symptom Summary"} (${
        startDate || t?.pcosAllDatesLabel || "All recorded dates"
      }${endDate ? ` ${t?.pcosToLabel || "to"} ${endDate}` : ""})`,
      `${t?.pcosReportFocusMode || "Focus Mode:"} ${modeDisplayLabel}`,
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

  const activeRangeLabel =
    startDate || endDate
      ? `${startDate || "…"} ${t?.pcosToLabel || "to"} ${endDate || getTodayIso()}`
      : t?.pcosAllDatesLabel || "All recorded dates";

  const generatedTimestamp = new Date().toLocaleDateString(language || "en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const tabs = [
    { id: "log", icon: PencilLine, label: t?.trTabLog || "Log today" },
    { id: "trends", icon: BarChart3, label: t?.trTabTrends || "My trends" },
    { id: "history", icon: History, label: t?.trTabHistory || "History", count: allLogs.length },
  ];
  const card = "rounded-3xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-slate-900";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 print:px-0 print:py-0 print:space-y-4">
      {/* Print-only report header */}
      {user && (
        <div className="hidden print:block border-b-2 border-navy-900 pb-4 mb-2">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-navy-900">
                {t?.pcosReportTitle || "HerShield AI — Clinical Visit Symptom Summary"}
              </h1>
              <p className="text-xs text-slate-600 mt-1">{t?.pcosDisclaimerBody}</p>
            </div>
            <div className="text-end text-xs text-slate-700 space-y-0.5 shrink-0">
              <p><strong>{t?.pcosReportPatient || "Account:"}</strong> {user.displayName || user.email}</p>
              <p><strong>{t?.pcosReportFocusMode || "Focus Mode:"}</strong> {modeFilter === "all" ? t?.trAllModes || "All modes" : getFocusModeLabel(modeFilter, t)}</p>
              <p><strong>{t?.pcosReportRange || "Date Range:"}</strong> {activeRangeLabel}</p>
              <p><strong>{t?.pcosReportGenerated || "Generated:"}</strong> {generatedTimestamp}</p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-pink-100 via-violet-100 to-sky-100 dark:from-[#1a1033] dark:via-[#24123f] dark:to-[#3b1450] dark:ring-1 dark:ring-white/10 p-6 sm:p-8 print:hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(380px_240px_at_90%_10%,rgba(244,114,182,0.30),transparent_70%),radial-gradient(360px_220px_at_10%_110%,rgba(139,92,246,0.22),transparent_70%)] dark:bg-[radial-gradient(380px_240px_at_90%_10%,rgba(236,72,153,0.25),transparent_70%),radial-gradient(360px_220px_at_10%_110%,rgba(45,212,191,0.15),transparent_70%)]" />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-pink-700 dark:text-brand-200">
            <Link to="/health" className="inline-flex items-center gap-1 hover:underline">
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              {t?.dashHealth || "Women's Health"}
            </Link>
            <span className="opacity-50">/</span>
            <span className="text-slate-600 dark:text-slate-300">{t?.dashPcosTracker || "Women's Symptom Tracker"}</span>
          </div>
          <div>
            <h1 className="flex items-center gap-2.5 text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-950 dark:text-white">
              <Activity className="w-7 h-7 text-pink-600 dark:text-pink-300 shrink-0" />
              {t?.pcosTitle || "Women's Symptom Tracker"}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm sm:text-base text-slate-700 dark:text-slate-200">
              {t?.trSubtitle || "Log how you feel in a few taps, see your patterns, and take a clear summary to your doctor."}
            </p>
          </div>
          {user && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{t?.pcosFocusModeLabel || "Focus:"}</span>
              {PCOS_FOCUS_MODES.map((mode) => {
                const selected = activeFocusMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => handleSelectFocusMode(mode)}
                    aria-pressed={selected}
                    title={getFocusModeDesc(mode, t)}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                      selected
                        ? "bg-brand-700 border-brand-700 text-white shadow-sm"
                        : "bg-white/80 dark:bg-white/10 border-white dark:border-white/15 text-navy-800 dark:text-slate-100 hover:bg-white"
                    }`}
                  >
                    {getFocusModeLabel(mode, t)}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-brand-200 dark:border-brand-800 bg-brand-50 dark:bg-brand-950/50 p-4 text-xs sm:text-sm text-navy-800 dark:text-slate-200 print:border-slate-300 print:bg-white">
        <ShieldAlert className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5" />
        <p>
          <strong>{t?.pcosDisclaimerPrefix || "Educational & Visit-Prep Tool Only:"}</strong>{" "}
          {t?.pcosDisclaimerBody ||
            "Symptom trends support conversations with a gynecologist, endocrinologist, or primary care clinician and do not constitute a medical diagnosis."}
        </p>
      </div>

      {/* Not signed in */}
      {!authLoading && !user && (
        <div className={`${card} p-8 text-center space-y-4`}>
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-white/10 text-brand-700 dark:text-brand-200 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-navy-900 dark:text-white">
            {t?.pcosAuthTitle || "Sign in to record and analyze your symptom history"}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            {t?.pcosAuthBody ||
              "Your symptom records are strictly isolated to your personal account so only you can view, add, filter, or delete entries across sessions."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link to="/login" className="min-h-[44px] inline-flex items-center px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold transition">
              {t?.pcosLoginBtn || "Log In to Track Symptoms"}
            </Link>
            <Link to="/register" className="min-h-[44px] inline-flex items-center px-5 rounded-full border border-slate-200 dark:border-white/15 text-navy-900 dark:text-white text-sm font-semibold hover:bg-slate-50 dark:hover:bg-white/5 transition">
              {t?.createFreeAccount || "Create Free Account"}
            </Link>
          </div>
        </div>
      )}

      {user && (
        <>
          {/* Tabs */}
          <div role="tablist" aria-label={t?.pcosTitle || "Symptom tracker"} className="flex gap-1 rounded-3xl bg-slate-100 dark:bg-white/5 p-1.5 print:hidden">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(item.id)}
                  className={`flex-1 inline-flex items-center justify-center gap-2 min-h-[48px] px-2 rounded-[20px] text-sm font-bold transition ${
                    active
                      ? "bg-white dark:bg-slate-800 text-navy-900 dark:text-white shadow-sm"
                      : "text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                  {item.count > 0 && (
                    <span className="hidden sm:inline rounded-full bg-slate-200 dark:bg-white/10 px-2 py-0.5 text-[11px] tabular-nums">{item.count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <div role="alert" className="rounded-2xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-sm text-rose-800 dark:text-rose-200 print:hidden">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 motion-safe:animate-msg-in print:hidden">
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="flex-1">{notice}</span>
              {tab === "log" && allLogs.length > 1 && (
                <button type="button" onClick={() => setTab("trends")} className="font-bold underline underline-offset-2">
                  {t?.trSeeTrends || "See my trends"}
                </button>
              )}
            </div>
          )}

          {/* Log today */}
          {tab === "log" && (
            <div ref={formRef} className="scroll-mt-24 print:hidden">
              <LogForm
                form={form}
                onChange={handleFieldChange}
                onSubmit={handleSubmitEntry}
                onCancel={handleCancelEdit}
                editing={Boolean(editingId)}
                submitting={submitting}
                suggestedCycleDay={suggestedCycleDay}
                focusMode={activeFocusMode}
                modeDescription={getFocusModeDesc(form.focusMode || activeFocusMode, t)}
                t={t}
                language={language}
              />
            </div>
          )}

          {/* Empty state for trends / history */}
          {tab !== "log" && !loading && allLogs.length === 0 && (
            <div className={`${card} p-8 text-center space-y-3 print:hidden`}>
              <HeartPulse className="w-8 h-8 text-pink-500 mx-auto" />
              <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t?.pcosEmptyNoRecordsTitle || "No symptom entries recorded yet"}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
                {t?.trEmptyDesc || "Log your first day, or load a few sample entries to try the charts."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button type="button" onClick={() => setTab("log")} className="min-h-[44px] px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-semibold">
                  {t?.trTabLog || "Log today"}
                </button>
                <button type="button" onClick={handleLoadSamples} disabled={seeding} className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full border border-slate-200 dark:border-white/15 text-navy-900 dark:text-white text-sm font-semibold disabled:opacity-50">
                  <Sparkles className="w-4 h-4" />
                  {seeding ? "…" : t?.pcosLoadSamplesBtn || "Load sample entries"}
                </button>
              </div>
            </div>
          )}

          {/* My trends (always printed) */}
          {allLogs.length > 0 && (
            <div className={`${tab === "trends" ? "" : "hidden"} print:block space-y-5`}>
              <div className="print:hidden space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setModeFilter("all")}
                    aria-pressed={modeFilter === "all"}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                      modeFilter === "all"
                        ? "bg-brand-700 border-brand-700 text-white"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
                    }`}
                  >
                    {t?.trAllModes || "All modes"} ({allLogs.length})
                  </button>
                  {PCOS_FOCUS_MODES.map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setModeFilter(mode)}
                      aria-pressed={modeFilter === mode}
                      className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                        modeFilter === mode
                          ? "bg-brand-700 border-brand-700 text-white"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
                      }`}
                    >
                      {getFocusModeLabel(mode, t)}
                    </button>
                  ))}
                </div>
                <RangePicker range={range} onRange={handleRange} startDate={startDate} endDate={endDate} onDates={handleDates} t={t} />
              </div>
              {logs.length === 0 ? (
                <div className={`${card} p-6 text-center text-sm text-slate-600 dark:text-slate-300`}>
                  {t?.pcosEmptyFilteredTitle || "No symptom entries match your selected filters"}{" "}
                  <button type="button" onClick={handleResetFilters} className="font-bold text-brand-700 dark:text-brand-300 underline">
                    {t?.pcosShowAllDates || "Show all"}
                  </button>
                </div>
              ) : (
                <>
                  <KpiTiles kpis={kpis} logs={logs} t={t} />
                  <CycleCalendar logs={modeFilteredLogs} onEdit={handleEditEntry} onLogDay={handleLogDay} t={t} language={language} />
                  <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                    <PainFatigueChart chronological={analytics?.chronological || []} t={t} language={language} />
                    <MoodSummary logs={logs} t={t} />
                  </div>
                </>
              )}

              {/* For my doctor */}
              <section className={`${card} p-5 sm:p-6 print:hidden`}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="flex w-11 h-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 dark:bg-teal-500/15 text-teal-700 dark:text-teal-200">
                      <Stethoscope className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-navy-900 dark:text-white">{t?.trDoctorTitle || "For my doctor"}</h3>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {(t?.trDoctorDesc || "A summary of {range} to take to your next appointment.").replace("{range}", activeRangeLabel)}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={handleCopyDoctorSummary} disabled={logs.length === 0} className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-slate-200 dark:border-white/15 text-sm font-semibold text-navy-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-50">
                      {copiedSummary ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                      {copiedSummary ? t?.pcosSummaryCopied || "Copied" : t?.pcosCopySummary || "Copy summary"}
                    </button>
                    <button type="button" onClick={handleExportCsv} disabled={logs.length === 0} className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full border border-slate-200 dark:border-white/15 text-sm font-semibold text-navy-900 dark:text-white hover:bg-slate-50 dark:hover:bg-white/5 disabled:opacity-50">
                      <Download className="w-4 h-4" />
                      {t?.pcosExportCsv || "Export CSV"}
                    </button>
                    <button type="button" onClick={handlePrintReport} disabled={logs.length === 0} className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold disabled:opacity-50">
                      <Printer className="w-4 h-4" />
                      {t?.pcosPrintReport || "Print / PDF"}
                    </button>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* History */}
          {tab === "history" && allLogs.length > 0 && (
            <div className="print:hidden space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModeFilter("all")}
                  aria-pressed={modeFilter === "all"}
                  className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                    modeFilter === "all"
                      ? "bg-brand-700 border-brand-700 text-white"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
                  }`}
                >
                  {t?.trAllModes || "All modes"} ({allLogs.length})
                </button>
                {PCOS_FOCUS_MODES.map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setModeFilter(mode)}
                    aria-pressed={modeFilter === mode}
                    className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition ${
                      modeFilter === mode
                        ? "bg-brand-700 border-brand-700 text-white"
                        : "bg-white dark:bg-slate-900 border-slate-200 dark:border-white/10 text-navy-800 dark:text-slate-200 hover:border-brand-400"
                    }`}
                  >
                    {getFocusModeLabel(mode, t)}
                  </button>
                ))}
              </div>
              {modeFilteredLogs.length === 0 ? (
                <div className={`${card} p-6 text-center text-sm text-slate-600 dark:text-slate-300`}>
                  {t?.pcosEmptyFilteredTitle || "No symptom entries match your selected filters"}{" "}
                  <button type="button" onClick={handleResetFilters} className="font-bold text-brand-700 dark:text-brand-300 underline">
                    {t?.pcosShowAllDates || "Show all"}
                  </button>
                </div>
              ) : (
                <HistoryList logs={modeFilteredLogs} onEdit={handleEditEntry} onDelete={handleDeleteEntry} deletingId={deletingId} t={t} language={language} />
              )}
            </div>
          )}

          {/* Print-only full table */}
          {logs.length > 0 && (
            <table className="hidden print:table w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-300 text-slate-600">
                  {["pcosColDate", "pcosColMode", "pcosColCycle", "pcosColFlow", "pcosColPain", "pcosColFatigue", "pcosColAcne", "pcosColSleep", "pcosColMood"].map((k) => (
                    <th key={k} className="py-2 px-2 text-start">{t?.[k] || k}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((row) => (
                  <tr key={row.id}>
                    <td className="py-1.5 px-2 tabular-nums">{row.logDate}</td>
                    <td className="py-1.5 px-2">{getFocusModeLabel(row.focusMode, t)}</td>
                    <td className="py-1.5 px-2">{row.cycleDay ?? "—"}</td>
                    <td className="py-1.5 px-2">{getFlowLabel(row.menstrualFlow, t)}</td>
                    <td className="py-1.5 px-2">{row.painLevel ?? "—"}</td>
                    <td className="py-1.5 px-2">{row.fatigueLevel ?? "—"}</td>
                    <td className="py-1.5 px-2">{row.acneSeverity ?? "—"}</td>
                    <td className="py-1.5 px-2">{row.sleepHours ?? "—"}</td>
                    <td className="py-1.5 px-2">{getMoodLabel(row.mood, t)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      {/* About PCOS & endometriosis */}
      <section className="space-y-3 break-inside-avoid print:hidden">
        <h2 className="text-sm font-bold text-slate-600 dark:text-slate-300">
          {t?.pcosOverviewHeading || "About PCOS & endometriosis"}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {pcosCards.map((info) => (
            <div key={info.title} className={`${card} p-5`}>
              <h3 className="text-sm font-bold text-navy-900 dark:text-white">{info.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{info.description}</p>
            </div>
          ))}
        </div>
        <details className={`${card} group`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-bold text-navy-900 dark:text-white [&::-webkit-details-marker]:hidden">
            {t?.pcosSourcesHeading || "Verified clinical sources"}
            <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
          </summary>
          <ul className="divide-y divide-slate-100 dark:divide-white/10 px-5 pb-3">
            {PCOS_CLINICAL_REFERENCES.map((ref) => (
              <li key={ref.url} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                <span>
                  <span className="font-semibold text-navy-900 dark:text-white">{ref.org}</span>
                  <span className="mx-1.5 text-slate-300">·</span>
                  <span className="text-slate-600 dark:text-slate-300">{ref.title}</span>
                </span>
                <a href={ref.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:underline shrink-0">
                  {t?.pcosSourceLink || "Source"}
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </li>
            ))}
          </ul>
        </details>
      </section>
    </div>
  );
}
