import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  BookOpen,
  ArrowRight,
  MapPin,
  Activity,
  ListChecks,
  PhoneCall,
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
import { useSavedChecklists } from "../hooks/useSavedChecklists";
import useEducationProgress from "../hooks/useEducationProgress";
import ChecklistCard from "../components/checklists/ChecklistCard";
import { CheckInTimer } from "../components/home/HomeExtras";
import { requestOpenSos } from "../components/GlobalSosLauncher";
import { EDUCATION_MODULES } from "../data/mockData";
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

function CardTitle({ icon: Icon, tone, children, action }) {
  return (
    <div className="flex items-center justify-between gap-2 mb-3">
      <h2 className="flex items-center gap-2.5 text-base font-bold text-navy-900 dark:text-white">
        <span className={`w-9 h-9 rounded-xl flex items-center justify-center ${tone}`}>
          <Icon className="w-[18px] h-[18px]" />
        </span>
        {children}
      </h2>
      {action}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { t, localizedContent } = useRegion() || {};
  const { checklists, update, remove } = useSavedChecklists();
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
      {/* Row 1: SOS status + contacts + check-in */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className={`${CARD} p-5`}>
          <CardTitle icon={ShieldAlert} tone="bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200">
            {t?.dashSosStatus || "SOS status"}
          </CardTitle>
          {live ? (
            <div className="rounded-xl bg-sky-50 dark:bg-sky-500/10 ring-1 ring-sky-200 dark:ring-sky-400/30 p-3 text-sm">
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
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {t?.dashSosIdle || "No alert is active. Your SOS is ready when you need it."}
            </p>
          )}
          <button
            type="button"
            onClick={requestOpenSos}
            className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-bold py-2.5 shadow-md shadow-red-600/25 transition"
          >
            <ShieldAlert className="w-4 h-4" />
            {live ? t?.dashOpenSos || "Open SOS" : t?.sosBtnActivate || "SOS — I Need Help"}
          </button>
        </div>

        <div className={`${CARD} p-5`}>
          <CardTitle
            icon={Users}
            tone="bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200"
            action={
              <Link to="/contacts" className={LINK}>
                {t?.dashManage || "Manage"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            }
          >
            {t?.cardContactsTitle || "Trusted Contacts"}
          </CardTitle>
          {contacts === null ? (
            <p className="text-sm text-slate-500">…</p>
          ) : contacts.length === 0 ? (
            <Link
              to="/contacts"
              className="flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 ring-1 ring-amber-200 dark:ring-amber-400/30 p-3 text-sm font-semibold text-amber-900 dark:text-amber-100"
            >
              <UserPlus className="w-4 h-4" />
              {t?.sosAddContactNudge || "Add a trusted contact so SOS can reach someone"}
            </Link>
          ) : (
            <ul className="space-y-2">
              {[...contacts]
                .sort((a, b) => Number(Boolean(b.isPrimary)) - Number(Boolean(a.isPrimary)))
                .slice(0, 4)
                .map((c) => {
                  const dial = extractDialablePhone(c.phoneNote);
                  return (
                    <li key={c.id} className="flex items-center gap-2.5">
                      <span className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-200 to-violet-200 dark:from-pink-500/30 dark:to-violet-500/30 text-pink-900 dark:text-pink-100 text-xs font-bold flex items-center justify-center shrink-0">
                        {initialsOf(c.name)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1 text-sm font-semibold text-navy-900 dark:text-white truncate">
                          {c.name}
                          {c.isPrimary && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">{c.relationship}</span>
                      </span>
                      {dial && (
                        <a
                          href={`tel:${dial}`}
                          aria-label={`${t?.sosCallLabel || "Call"} ${c.name}`}
                          className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center shrink-0"
                        >
                          <PhoneCall className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </li>
                  );
                })}
            </ul>
          )}
        </div>

        <CheckInTimer />
      </div>

      {/* Row 2: learning + symptom trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className={`${CARD} p-5`}>
          <CardTitle
            icon={BookOpen}
            tone="bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200"
            action={
              <Link to="/education" className={LINK}>
                {t?.dashAllLessons || "All lessons"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            }
          >
            {t?.cardEducationTitle || "Learn"}
          </CardTitle>
          <div className="flex items-end justify-between gap-3">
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
              className="mt-4 flex items-center gap-2 rounded-xl ring-1 ring-amber-200 dark:ring-amber-400/30 bg-amber-50/60 dark:bg-amber-500/10 p-3 hover:-translate-y-0.5 transition"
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

        <div className={`${CARD} p-5`}>
          <CardTitle
            icon={Activity}
            tone="bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-200"
            action={
              <Link to="/health/pcos-tracker" className={LINK}>
                {t?.dashLogToday || "Log today"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            }
          >
            {t?.cardTrackerTitle || "Symptom Tracker"}
          </CardTitle>
          <div className="flex gap-6 text-sm">
            <p>
              <span className="block text-2xl font-extrabold text-fuchsia-700 dark:text-fuchsia-300 tabular-nums">{loggedDays}/14</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t?.dashDaysLogged || "days logged"}</span>
            </p>
            <p>
              <span className="block text-2xl font-extrabold text-rose-600 dark:text-rose-300 tabular-nums">{avgPain ?? "–"}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{t?.dashAvgPain || "average pain"}</span>
            </p>
          </div>
          <div className="mt-4 flex items-end gap-1 h-24" role="img" aria-label={t?.dashPainChart || "Pain over the last 14 days"}>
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

      {/* Row 3: saved places */}
      <div className={`${CARD} p-5`}>
        <CardTitle
          icon={Bookmark}
          tone="bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200"
          action={
            <Link to="/location" className={LINK}>
              {t?.dashOpenMap || "Open map"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          }
        >
          {t?.locTabSaved || "Saved"} · {t?.dashSafePlaces || "safe places"}
        </CardTitle>
        {savedPlaces.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {t?.savedPlacesEmpty ||
              "Bookmark shelters, police stations, clinics, or women-only stays from search results to keep them available offline."}
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {savedPlaces.slice(0, 6).map((p) => (
              <li key={p.id}>
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${p.lat},${p.lng}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2.5 rounded-xl ring-1 ring-violet-100 dark:ring-white/10 p-2.5 hover:bg-sky-50/60 dark:hover:bg-white/5"
                >
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="min-w-0 text-sm font-semibold text-navy-900 dark:text-white truncate">{p.name}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 ms-auto shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Row 4: saved checklists */}
      <section aria-labelledby="dash-checklists-title">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h2 id="dash-checklists-title" className="flex items-center gap-2 text-lg font-bold text-navy-950 dark:text-white">
            <ListChecks className="w-5 h-5 text-violet-600 dark:text-violet-300" />
            {t?.checklistsTitle || "Saved checklists"}
          </h2>
          <Link to="/resources" className={LINK}>
            {t?.dashMoreGuides || "Find more in Safety Guides"} <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </div>
        {checklists.length === 0 ? (
          <p className={`${CARD} px-5 py-6 text-sm text-slate-600 dark:text-slate-300`}>
            {t?.checklistsEmpty || "Checklists you save from the AI assistant appear here."}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {checklists.map((checklist) => (
              <ChecklistCard
                key={checklist.id}
                checklist={checklist}
                onChange={update}
                onDelete={() => remove(checklist.id)}
              />
            ))}
          </div>
        )}
      </section>
    </DashboardLayout>
  );
}
