import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Users,
  BookOpen,
  ArrowRight,
  MapPin,
  Activity,
  PhoneCall,
  MessageSquare,
  ChevronDown,
  Trash2,
  CheckCircle2,
  Star,
  ShieldAlert,
  Award,
  Bookmark,
  ExternalLink,
  LayoutDashboard,
  UserPlus,
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import { contactsService } from "../services/contactsService";
import { fetchPcosLogs } from "../services/pcosService";
import useEducationProgress from "../hooks/useEducationProgress";
import { CheckInTimer } from "../components/home/HomeExtras";
import { requestOpenSos } from "../components/GlobalSosLauncher";
import { EDUCATION_MODULES, SAFETY_RESOURCES } from "../data/mockData";
import { useAssistantChat } from "../context/ChatContext";
import { extractDialablePhone } from "../utils/phoneUtils";
import { loadSavedPlaces } from "../utils/offlineSafetyStorage";
import { loadLive, SOS_LIVE_EVENT } from "../utils/sosLiveStore";

const CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";
const LINK =
  "inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline";
const fill = (text, values) =>
  Object.entries(values).reduce((out, [k, v]) => out.replace(`{${k}}`, v), text);
const initialsOf = (name) =>
  (name || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("") || "?";

const SECONDARY =
  "w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-200 dark:border-white/15 bg-white dark:bg-white/5 text-sm font-bold py-2.5 text-violet-700 dark:text-violet-200 hover:bg-violet-50 dark:hover:bg-white/10 transition";
const SAVED_GUIDES_KEY = "hershield_saved_resources";

function loadSavedGuideIds() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SAVED_GUIDES_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// One heading style for every card, so the page reads as one set.
function CardTitle({ icon: Icon, tone, children, action }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2.5 min-w-0 text-lg font-bold text-navy-900 dark:text-white">
        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
          <Icon className="w-5 h-5" />
        </span>
        <span className="truncate">{children}</span>
      </h2>
      {action}
    </div>
  );
}

// A short list where only the row you tap opens.
function Expandable({ open, onToggle, icon: Icon, iconTone, title, meta, children }) {
  return (
    <li className={`rounded-xl ring-1 transition ${open ? "ring-violet-300 dark:ring-violet-400/40 bg-violet-50/50 dark:bg-white/5" : "ring-violet-100 dark:ring-white/10"}`}>
      <button type="button" onClick={onToggle} aria-expanded={open} className="w-full flex items-center gap-2.5 p-2.5 text-start">
        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
          <Icon className="w-4 h-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span dir="auto" className="block truncate text-sm font-semibold text-navy-900 dark:text-white">{title}</span>
          {meta && <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">{meta}</span>}
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="px-3 pb-3">{children}</div>}
    </li>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, localizedContent } = useRegion() || {};
  const navigate = useNavigate();
  const { starredChats = [], starSyncError = "", openStarredChat, removeStarred } =
    useAssistantChat() || {};
  const [savedGuideIds, setSavedGuideIds] = useState(() => loadSavedGuideIds());
  const [openGuideId, setOpenGuideId] = useState(null);
  const [openChatId, setOpenChatId] = useState(null);
  const { completed } = useEducationProgress();

  const [contacts, setContacts] = useState(null);
  const [logs, setLogs] = useState(null);
  const [live, setLive] = useState(() => loadLive());
  const [now, setNow] = useState(() => Date.now());
  const savedPlaces = loadSavedPlaces(user?.uid || "guest");

  useEffect(() => {
    if (!user?.uid) return undefined;
    let alive = true;
    contactsService
      .getAll(user.uid)
      .then((list) => alive && setContacts(Array.isArray(list) ? list : []))
      .catch(() => alive && setContacts(contactsService.getCachedSnapshot(user.uid).contacts));
    fetchPcosLogs()
      .then((data) => alive && setLogs(Array.isArray(data?.logs) ? data.logs : []))
      .catch(() => alive && setLogs([]));
    return () => {
      alive = false;
    };
  }, [user?.uid]);

  useEffect(() => {
    const sync = () => setLive(loadLive());
    window.addEventListener(SOS_LIVE_EVENT, sync);
    const id = window.setInterval(() => {
      setNow(Date.now());
      sync();
    }, 15000);
    return () => {
      window.removeEventListener(SOS_LIVE_EVENT, sync);
      window.clearInterval(id);
    };
  }, []);

  const allGuides = localizedContent?.safetyResources || SAFETY_RESOURCES;
  const savedGuides = savedGuideIds.map((id) => allGuides.find((g) => g.id === id)).filter(Boolean);
  const unsaveGuide = (id) => {
    const next = savedGuideIds.filter((x) => x !== id);
    setSavedGuideIds(next);
    try {
      localStorage.setItem(SAVED_GUIDES_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };
  const continueChat = (chat) => {
    openStarredChat?.(chat);
    navigate("/assistant");
  };
  const primary = (contacts || []).find((c) => c.isPrimary) || (contacts || [])[0];

  const lessons = localizedContent?.educationModules || EDUCATION_MODULES;
  const done = lessons.filter((m) => completed.includes(m.id));
  const next = lessons.find((m) => !completed.includes(m.id));
  const pct = lessons.length ? Math.round((done.length / lessons.length) * 100) : 0;

  // Last 14 days of pain (0-10) for a small chart.
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (13 - i));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const log = (logs || []).find((l) => l.logDate === iso);
    return { iso, pain: typeof log?.painLevel === "number" ? log.painLevel : null, logged: Boolean(log) };
  });
  const loggedDays = days.filter((d) => d.logged).length;
  const painValues = days.map((d) => d.pain).filter((v) => v !== null);
  const avgPain = painValues.length ? (painValues.reduce((a, b) => a + b, 0) / painValues.length).toFixed(1) : null;
  const liveMinutes = live?.endsAt ? Math.max(0, Math.ceil((live.endsAt - now) / 60000)) : 0;

  return (
    <DashboardLayout
      title={t?.dashOverviewTitle || "Your safety overview"}
      subtitle={t?.dashOverviewDesc || "Everything about your safety, learning and health in one place."}
      headerIcon={LayoutDashboard}
    >
      {/* Right now: SOS and check-in */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle icon={ShieldAlert} tone="bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-200">
            {t?.dashSosStatus || "SOS status"}
          </CardTitle>
          {live ? (
            <div className="mt-3 rounded-xl bg-sky-50 dark:bg-sky-500/10 ring-1 ring-sky-200 dark:ring-sky-400/30 p-3 text-sm">
              <p className="flex items-center gap-2 font-bold text-sky-900 dark:text-sky-100">
                <span className="relative flex w-2.5 h-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex w-2.5 h-2.5 rounded-full bg-sky-500" />
                </span>
                {t?.sosLiveOn || "Live tracking on"} · {liveMinutes} {t?.sosMinLeft || "min left"}
              </p>
              <a href={live.url} target="_blank" rel="noopener noreferrer" className={`${LINK} mt-1`}>
                {t?.sosViewLive || "View"} <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          ) : (
            <>
              <p className="mt-3 inline-flex self-start items-center gap-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 px-2.5 py-1 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {t?.dashSosReady || "Ready"}
              </p>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                {t?.dashSosIdle || "No alert is active. Your SOS is ready when you need it."}
              </p>
            </>
          )}
          {primary && (
            <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
              {t?.dashSosFirst || "Alerts go first to"}{" "}
              <span className="font-semibold text-navy-900 dark:text-white">{primary.name}</span>
            </p>
          )}
          <div className="mt-auto pt-4">
            <button
              type="button"
              onClick={requestOpenSos}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold py-2.5 shadow-md shadow-red-600/25 transition"
            >
              <ShieldAlert className="w-4 h-4" />
              {live ? t?.dashOpenSos || "Open SOS" : t?.sosBtnActivate || "SOS — I Need Help"}
            </button>
          </div>
        </div>
        <CheckInTimer className="h-full" />
      </div>

      {/* People and places */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle icon={Users} tone="bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-200">
            {t?.cardContactsTitle || "Trusted Contacts"}
          </CardTitle>
          <div className="mt-3">
            {contacts === null ? (
              <p className="text-sm text-slate-500">…</p>
            ) : contacts.length === 0 ? (
              <p className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 ring-1 ring-amber-200 dark:ring-amber-400/30 p-3 text-sm font-semibold text-amber-900 dark:text-amber-100">
                <UserPlus className="w-4 h-4 mt-0.5 shrink-0" />
                {t?.sosAddContactNudge || "Add a trusted contact so SOS can reach someone"}
              </p>
            ) : (
              <ul className="space-y-2">
                {[...contacts]
                  .sort((a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary)))
                  .slice(0, 3)
                  .map((c) => {
                    const dial = extractDialablePhone(c.phoneNote);
                    return (
                      <li key={c.id} className="flex items-center gap-2.5">
                        <span className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-200 to-violet-200 dark:from-pink-500/30 dark:to-violet-500/30 text-pink-900 dark:text-pink-100 text-xs font-bold flex items-center justify-center shrink-0">
                          {initialsOf(c.name)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1 text-sm font-semibold text-navy-900 dark:text-white">
                            <span className="truncate">{c.name}</span>
                            {c.isPrimary && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                          </span>
                          <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">{c.relationship}</span>
                        </span>
                        {dial ? (
                          <a
                            href={`tel:${dial}`}
                            aria-label={`${t?.sosCallLabel || "Call"} ${c.name}`}
                            className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shrink-0"
                          >
                            <PhoneCall className="w-3.5 h-3.5" />
                          </a>
                        ) : (
                          <span className="w-8 h-8 shrink-0" />
                        )}
                      </li>
                    );
                  })}
              </ul>
            )}
            {contacts && contacts.length > 3 && (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">+{contacts.length - 3}</p>
            )}
          </div>
          <div className="mt-auto pt-4">
            <Link to="/contacts" className={SECONDARY}>
              {contacts && contacts.length === 0 ? <UserPlus className="w-4 h-4" /> : <Users className="w-4 h-4" />}
              {contacts && contacts.length === 0 ? t?.dashAddContact || "Add a contact" : t?.dashManageContacts || "Manage contacts"}
            </Link>
          </div>
        </div>
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle
            icon={MapPin}
            tone="bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-200"
            action={<span className="text-xs font-bold tabular-nums text-slate-400">{savedPlaces.length}</span>}
          >
            {t?.dashSafePlacesTitle || "Saved places"}
          </CardTitle>
          {savedPlaces.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {t?.dashPlacesEmpty || "Save police stations, clinics or shelters from the map to find them fast."}{" "}
              <Link to="/location" className={LINK}>
                {t?.dashOpenMap || "Open map"} <ArrowRight className="w-3 h-3 rtl:rotate-180" />
              </Link>
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 max-h-[420px] overflow-y-auto pe-0.5">
              {savedPlaces.map((p) => (
                <li key={p.id}>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.lat},${p.lng}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 rounded-xl ring-1 ring-violet-100 dark:ring-white/10 p-2.5 hover:bg-sky-50/60 dark:hover:bg-white/5"
                  >
                    <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200 flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <span className="min-w-0 flex-1 text-sm font-semibold text-navy-900 dark:text-white truncate">{p.name}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Your progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle
            icon={BookOpen}
            tone="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
            action={
              <Link to="/education" className={LINK}>
                {t?.dashAllLessons || "All lessons"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            }
          >
            {t?.cardEducationTitle || "Learn"}
          </CardTitle>
          <div className="mt-3 flex items-end justify-between gap-3">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {fill(t?.spaceLessons || "{n} of {total} lessons", { n: done.length, total: lessons.length })}
            </p>
            <p className="text-2xl font-extrabold text-amber-600 dark:text-amber-300 tabular-nums">{pct}%</p>
          </div>
          <div className="mt-2 h-2.5 rounded-full bg-amber-100 dark:bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <div className="mt-4 flex flex-wrap gap-2" aria-label={t?.dashBadges || "Badges"}>
            {lessons.map((m) => {
              const got = completed.includes(m.id);
              return (
                <span
                  key={m.id}
                  title={m.title}
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    got
                      ? "bg-gradient-to-br from-amber-300 to-pink-400 text-white shadow-md shadow-amber-400/30"
                      : "bg-slate-100 dark:bg-white/5 text-slate-300 dark:text-slate-600"
                  }`}
                >
                  <Award className="w-4 h-4" />
                </span>
              );
            })}
          </div>
          {next ? (
            <Link
              to={`/education/${next.id}`}
              className="mt-auto pt-3 flex items-center gap-2 rounded-xl ring-1 ring-amber-200 dark:ring-amber-400/30 bg-amber-50/60 dark:bg-amber-500/10 p-3 hover:-translate-y-0.5 transition"
            >
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold text-amber-800 dark:text-amber-200">{t?.dashNextLesson || "Next lesson"}</span>
                <span className="block text-sm font-bold text-navy-900 dark:text-white truncate">{next.title}</span>
              </span>
              <ArrowRight className="w-4 h-4 text-amber-700 dark:text-amber-200 rtl:rotate-180" />
            </Link>
          ) : (
            <p className="mt-4 text-sm font-semibold text-emerald-700 dark:text-emerald-300">{t?.spaceAllLessons || "All lessons done"}</p>
          )}
        </div>
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle
            icon={Activity}
            tone="bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/20 dark:text-fuchsia-200"
            action={
              <Link to="/health/pcos-tracker" className={LINK}>
                {t?.dashLogToday || "Log today"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            }
          >
            {t?.cardTrackerTitle || "Symptom Tracker"}
          </CardTitle>
          <div className="mt-3 flex gap-6 text-sm">
            <p>
              <span className="block text-2xl font-extrabold text-fuchsia-700 dark:text-fuchsia-300 tabular-nums">{loggedDays}/14</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t?.dashDaysLogged || "days logged"}</span>
            </p>
            <p>
              <span className="block text-2xl font-extrabold text-rose-600 dark:text-rose-300 tabular-nums">{avgPain ?? "–"}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t?.dashAvgPain || "average pain"}</span>
            </p>
          </div>
          <div className="mt-4 flex-1 min-h-[96px] flex items-end gap-1" role="img" aria-label={t?.dashPainChart || "Pain over the last 14 days"}>
            {days.map((d) => (
              <span key={d.iso} className="flex-1 flex flex-col justify-end h-full" title={`${d.iso}: ${d.pain ?? "–"}`}>
                <span
                  className={`block rounded-t-md ${d.pain === null ? "bg-slate-100 dark:bg-white/5" : d.pain >= 7 ? "bg-rose-500" : d.pain >= 4 ? "bg-amber-400" : "bg-emerald-400"}`}
                  style={{ height: d.pain === null ? "6%" : `${Math.max(8, d.pain * 10)}%` }}
                />
              </span>
            ))}
          </div>
          <p className="mt-1 flex justify-between text-[10px] text-slate-400">
            <span>{t?.dashTwoWeeksAgo || "2 weeks ago"}</span>
            <span>{t?.spaceToday || "today"}</span>
          </p>
        </div>
      </div>

      {/* Saved for later – one item opens at a time */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle
            icon={Bookmark}
            tone="bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-200"
            action={<span className="text-xs font-bold tabular-nums text-slate-400">{savedGuides.length}</span>}
          >
            {t?.dashSavedGuides || "Saved guides"}
          </CardTitle>
          {savedGuides.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {t?.dashGuidesEmpty || "Tap the bookmark on a Safety Guide to keep it here."}{" "}
              <Link to="/resources" className={LINK}>
                {t?.cardResourcesTitle || "Safety Guides"} <ArrowRight className="w-3 h-3 rtl:rotate-180" />
              </Link>
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 max-h-[420px] overflow-y-auto pe-0.5">
              {savedGuides.map((g) => (
                <Expandable
                  key={g.id}
                  open={openGuideId === g.id}
                  onToggle={() => setOpenGuideId(openGuideId === g.id ? null : g.id)}
                  icon={BookOpen}
                  iconTone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
                  title={g.title}
                  meta={g.category}
                >
                  <p className="text-xs text-slate-600 dark:text-slate-300">{g.summary}</p>
                  {Array.isArray(g.checklist) && (
                    <ul className="mt-2 space-y-1">
                      {g.checklist.slice(0, 3).map((step) => (
                        <li key={step} className="flex gap-1.5 text-xs text-navy-900 dark:text-slate-100">
                          <CheckCircle2 className="w-3.5 h-3.5 mt-px text-teal-600 shrink-0" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-3 flex items-center gap-2">
                    <Link
                      to={`/resources?guide=${g.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold py-2"
                    >
                      {t?.dashOpenGuide || "Open full guide"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                    <button
                      type="button"
                      onClick={() => unsaveGuide(g.id)}
                      aria-label={t?.resRemoveGuide || "Remove from saved"}
                      title={t?.resRemoveGuide || "Remove from saved"}
                      className="w-8 h-8 rounded-lg ring-1 ring-slate-200 dark:ring-white/15 text-slate-500 hover:text-rose-600 flex items-center justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Expandable>
              ))}
            </ul>
          )}
        </div>
        <div className={`${CARD} p-5 flex flex-col h-full`}>
          <CardTitle
            icon={Star}
            tone="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-200"
            action={<span className="text-xs font-bold tabular-nums text-slate-400">{starredChats.length}</span>}
          >
            {t?.starredTitle || "Starred chats"}
          </CardTitle>
          {starSyncError && (
            <p className="mt-3 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-950/40 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              {starSyncError}
            </p>
          )}
          {starredChats.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {t?.dashChatsEmpty || "Star a chat in the AI Assistant to keep it here."}{" "}
              <Link to="/assistant" className={LINK}>
                {t?.cardAiTitle || "AI Assistant"} <ArrowRight className="w-3 h-3 rtl:rotate-180" />
              </Link>
            </p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 max-h-[420px] overflow-y-auto pe-0.5">
              {starredChats.map((chat) => {
                const msgs = Array.isArray(chat.messages) ? chat.messages.filter((m) => m.text) : [];
                return (
                  <Expandable
                    key={chat.id}
                    open={openChatId === chat.id}
                    onToggle={() => setOpenChatId(openChatId === chat.id ? null : chat.id)}
                    icon={MessageSquare}
                    iconTone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200"
                    title={chat.title}
                    meta={fill(t?.dashMessages || "{n} messages", { n: msgs.length })}
                  >
                    <div className="space-y-1.5">
                      {msgs.slice(-3).map((m, i) => (
                        <p
                          key={m.id || i}
                          dir="auto"
                          className={`rounded-lg px-2.5 py-1.5 text-xs ${
                            m.role === "user"
                              ? "ms-6 bg-violet-600 text-white"
                              : "me-6 bg-white dark:bg-white/10 ring-1 ring-violet-100 dark:ring-white/10 text-navy-900 dark:text-slate-100"
                          }`}
                        >
                          <span className="line-clamp-3">{m.text}</span>
                        </p>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => continueChat(chat)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold py-2"
                      >
                        {t?.dashContinueChat || "Continue this chat"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeStarred?.(chat.id)}
                        aria-label={t?.aiUnstar || "Remove star"}
                        title={t?.aiUnstar || "Remove star"}
                        className="w-8 h-8 rounded-lg ring-1 ring-slate-200 dark:ring-white/15 text-slate-500 hover:text-rose-600 flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </Expandable>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
