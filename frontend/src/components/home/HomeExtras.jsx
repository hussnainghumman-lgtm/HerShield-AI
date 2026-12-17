import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Activity,
  Lightbulb,
  MapPin,
  Plus,
  RefreshCw,
  ShieldAlert,
  Timer,
  UserPlus,
  Users,
  X,
  Circle,
  CheckCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useRegion } from "../../context/RegionContext";
import { contactsService } from "../../services/contactsService";
import { fetchPcosLogs } from "../../services/pcosService";
import useEducationProgress from "../../hooks/useEducationProgress";
import { useSavedChecklists } from "../../hooks/useSavedChecklists";
import { SAFETY_RESOURCES, EDUCATION_MODULES } from "../../data/mockData";
import { guideExtras } from "../../data/guideExtras";
import { requestOpenSos } from "../GlobalSosLauncher";
import { fakeCallTried, requestFakeCall, SETUP_EVENT } from "../../utils/setupStore";
import {
  loadCheckIn,
  startCheckIn,
  addCheckInTime,
  clearCheckIn,
  CHECKIN_EVENT,
} from "../../utils/checkInStore";

const CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";

const fill = (text, values) =>
  Object.entries(values).reduce((out, [k, v]) => out.replace(`{${k}}`, v), text);

/* ---------- How it works (guests) ---------- */
export function HowItWorks() {
  const { t } = useRegion() || {};
  const steps = [
    { icon: UserPlus, tone: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200", title: t?.howStep1Title || "Add people you trust", text: t?.howStep1 || "Save one or more trusted contacts. It takes a minute." },
    { icon: ShieldAlert, tone: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200", title: t?.howStep2Title || "Press SOS or share a walk", text: t?.howStep2 || "Your location is added to a ready-made message." },
    { icon: MapPin, tone: "bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-200", title: t?.howStep3Title || "They see where you are", text: t?.howStep3 || "They follow a live map link and can call or come to you." },
  ];
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
      <div className={`${CARD} p-5 sm:p-6`}>
        <div className="flex flex-col lg:flex-row lg:items-center gap-5">
          <div className="lg:w-56 shrink-0">
            <h2 className="text-xl font-bold text-navy-900 dark:text-white">{t?.howTitle || "How HerShield works"}</h2>
            <Link to="/register" className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold px-4 py-2.5 shadow-md shadow-violet-500/25 transition">
              {t?.howCta || "Create free account"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </Link>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            {steps.map(({ icon: Icon, tone, title, text }, i) => (
              <li key={title} className="relative flex gap-3">
                <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${tone}`}>
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[11px] font-bold text-slate-400">{i + 1}</p>
                  <p className="font-bold text-sm text-navy-900 dark:text-white">{title}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ---------- Your space (members) ---------- */
function daysAgo(iso) {
  if (!iso) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(`${iso}T00:00:00`);
  return Math.round((today - d) / 86400000);
}

/** Three first steps that make SOS really work. Gone once all are done. */
function GetSetUp({ contactCount }) {
  const { t, regionId, currentRegion, regionAutoDetected, setRegionId } = useRegion() || {};
  const [tried, setTried] = useState(() => fakeCallTried());
  useEffect(() => {
    const sync = () => setTried(fakeCallTried());
    window.addEventListener(SETUP_EVENT, sync);
    return () => window.removeEventListener(SETUP_EVENT, sync);
  }, []);
  if (contactCount === null) return null;
  const steps = [
    {
      done: contactCount > 0,
      title: t?.setupContact || "Add your first trusted contact",
      action: (
        <Link to="/contacts" className="text-xs font-bold text-violet-700 dark:text-violet-300 hover:underline">
          {t?.setupContactGo || "Add"}
        </Link>
      ),
    },
    {
      done: tried,
      title: t?.setupFakeCall || "Try the fake call once",
      action: (
        <button type="button" onClick={requestFakeCall} className="text-xs font-bold text-violet-700 dark:text-violet-300 hover:underline">
          {t?.setupFakeCallGo || "Try it"}
        </button>
      ),
    },
    {
      done: !regionAutoDetected,
      title: fill(t?.setupRegion || "Check your emergency number: {region} · {number}", {
        region: currentRegion?.label || "",
        number: currentRegion?.emergency || "",
      }),
      action: (
        <button type="button" onClick={() => setRegionId?.(regionId)} className="text-xs font-bold text-violet-700 dark:text-violet-300 hover:underline">
          {t?.setupRegionGo || "It's right"}
        </button>
      ),
    },
  ];
  const doneCount = steps.filter((s) => s.done).length;
  if (doneCount === steps.length) return null;
  return (
    <div className="mb-4 rounded-xl bg-violet-50/70 dark:bg-violet-500/10 ring-1 ring-violet-100 dark:ring-violet-400/20 p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold text-navy-900 dark:text-white">{t?.setupTitle || "Get set up"}</p>
        <span className="text-[11px] font-semibold text-violet-700 dark:text-violet-300 tabular-nums">
          {doneCount}/{steps.length}
        </span>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-white dark:bg-white/10 overflow-hidden">
        <div className="h-full rounded-full bg-violet-500 transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
      </div>
      <ul className="mt-2 space-y-1">
        {steps.map((st) => (
          <li key={st.title} className="flex items-center gap-2 py-1">
            {st.done ? (
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <Circle className="w-4 h-4 text-violet-300 shrink-0" />
            )}
            <span className={`flex-1 text-sm ${st.done ? "text-slate-400 line-through" : "text-navy-900 dark:text-slate-100"}`}>{st.title}</span>
            {!st.done && st.action}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function YourSpace() {
  const { user } = useAuth() || {};
  const { t, localizedContent } = useRegion() || {};
  const { completed } = useEducationProgress();
  const { checklists } = useSavedChecklists();
  const [contactCount, setContactCount] = useState(null);
  const [lastLog, setLastLog] = useState(undefined);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let alive = true;
    contactsService
      .getAll(user.uid)
      .then((list) => alive && setContactCount(Array.isArray(list) ? list.length : 0))
      .catch(() => alive && setContactCount(contactsService.getCachedSnapshot(user.uid).contacts.length));
    fetchPcosLogs()
      .then((data) => {
        if (!alive) return;
        const dates = (data?.logs || []).map((l) => l.logDate).filter(Boolean).sort();
        setLastLog(dates.length ? dates[dates.length - 1] : null);
      })
      .catch(() => alive && setLastLog(null));
    return () => {
      alive = false;
    };
  }, [user?.uid]);

  const lessons = localizedContent?.educationModules || EDUCATION_MODULES;
  const next = lessons.find((m) => !completed.includes(m.id));
  const ago = daysAgo(lastLog);
  const agoText =
    ago === 0
      ? t?.spaceToday || "today"
      : ago === 1
      ? t?.spaceYesterday || "yesterday"
      : fill(t?.spaceDaysAgo || "{n} days ago", { n: ago });

  const tiles = [
    {
      to: "/contacts",
      icon: Users,
      tone: "bg-teal-50 text-teal-700 dark:bg-teal-500/15 dark:text-teal-200",
      label: t?.cardContactsTitle || "Trusted Contacts",
      value:
        contactCount === null
          ? "…"
          : contactCount > 0
          ? fill(t?.spaceContacts || "{n} saved", { n: contactCount })
          : t?.spaceContactsNone || "Add your first contact",
      warn: contactCount === 0,
    },
    {
      to: next ? `/education/${next.id}` : "/education",
      icon: BookOpen,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200",
      label: fill(t?.spaceLessons || "{n} of {total} lessons", { n: completed.length, total: lessons.length }),
      value: next ? fill(t?.spaceNextLesson || "Next: {title}", { title: next.title }) : t?.spaceAllLessons || "All lessons done",
    },
    {
      to: "/health/pcos-tracker",
      icon: Activity,
      tone: "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-200",
      label: t?.spaceLog || "Last symptom log",
      value: lastLog === undefined ? "…" : lastLog ? agoText : t?.spaceLogNone || "No logs yet · log today",
    },
    {
      to: "/resources",
      icon: ClipboardList,
      tone: "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-200",
      label: t?.spaceChecklistsLabel || "My checklists",
      value: checklists.length
        ? fill(t?.spaceChecklists || "{n} saved", { n: checklists.length })
        : t?.spaceChecklistsNone || "None yet",
    },
  ];

  return (
    <div className={`${CARD} p-5`}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t?.spaceTitle || "Your space"}</h2>
        <Link to="/dashboard" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline">
          {t?.spaceOpenDashboard || "Open dashboard"}
          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
        </Link>
      </div>
      <GetSetUp contactCount={contactCount} />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {tiles.map(({ to, icon: Icon, tone, label, value, warn }) => (
          <Link
            key={to}
            to={to}
            className={`group flex items-center gap-3 rounded-xl p-3 ring-1 transition hover:-translate-y-0.5 hover:shadow-md ${
              warn
                ? "ring-amber-200 bg-amber-50/60 dark:ring-amber-400/30 dark:bg-amber-500/10"
                : "ring-violet-100 dark:ring-white/10 hover:bg-violet-50/50 dark:hover:bg-white/5"
            }`}
          >
            <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
              <Icon className="w-5 h-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400">{label}</span>
              <span className="block text-sm font-bold text-navy-900 dark:text-white truncate">{value}</span>
            </span>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition rtl:rotate-180" />
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------- Safety check-in timer (members) ---------- */
const CHOICES = [10, 20, 30, 60];

export function CheckInTimer({ className = "" }) {
  const { t } = useRegion() || {};
  const [checkIn, setCheckIn] = useState(() => loadCheckIn());
  const [minutes, setMinutes] = useState(20);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const sync = () => setCheckIn(loadCheckIn());
    window.addEventListener(CHECKIN_EVENT, sync);
    const id = window.setInterval(() => {
      setNow(Date.now());
      sync();
    }, 1000);
    return () => {
      window.removeEventListener(CHECKIN_EVENT, sync);
      window.clearInterval(id);
    };
  }, []);

  const start = () => {
    try {
      if (typeof window.Notification === "function" && window.Notification.permission === "default") {
        window.Notification.requestPermission().catch(() => {});
      }
    } catch {
      // ignore
    }
    startCheckIn(minutes);
  };

  const left = checkIn ? Math.max(0, checkIn.endsAt - now) : 0;
  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  const running = checkIn && !checkIn.missed;

  return (
    <div className={`${CARD} p-5 flex flex-col ${className} ${checkIn?.missed ? "ring-2 ring-rose-300 dark:ring-rose-400/50" : ""}`}>
      <div className="flex items-center gap-2.5">
        <span className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/20 text-violet-700 dark:text-violet-200 flex items-center justify-center">
          <Timer className="w-5 h-5" />
        </span>
        <h2 className="text-lg font-bold text-navy-900 dark:text-white">{t?.checkTitle || "Safety check-in"}</h2>
      </div>

      {!checkIn && (
        <>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {t?.checkDesc ||
              "Walking home or meeting someone new? If you don't tap I'm safe in time, your SOS opens, ready to send."}
          </p>
          <div className="mt-3 grid grid-cols-4 gap-1.5" role="radiogroup" aria-label={t?.checkTitle || "Safety check-in"}>
            {CHOICES.map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={minutes === m}
                onClick={() => setMinutes(m)}
                className={`px-1 py-1.5 rounded-full text-xs font-bold border whitespace-nowrap transition ${
                  minutes === m
                    ? "bg-violet-600 text-white border-violet-600"
                    : "bg-white dark:bg-white/5 text-navy-900 dark:text-slate-100 border-violet-200 dark:border-white/15 hover:border-violet-400"
                }`}
              >
                {m} {t?.checkMinutes || "min"}
              </button>
            ))}
          </div>
          <div className="mt-auto pt-4">
          <button
            type="button"
            onClick={start}
            className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-sm font-bold py-2.5 shadow-md shadow-violet-500/25 transition"
          >
            <Timer className="w-4 h-4" />
            {fill(t?.checkStart || "Start {n}-minute check-in", { n: minutes })}
          </button>
          </div>
        </>
      )}

      {running && (
        <>
          <p className="mt-3 text-4xl font-extrabold tabular-nums text-violet-700 dark:text-violet-300">
            {mm}:{ss}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{t?.checkLeft || "until your check-in"}</p>
          <div className="mt-auto pt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={clearCheckIn}
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold py-2.5 shadow-md shadow-emerald-600/25 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t?.checkSafe || "I'm safe"}
            </button>
            <button type="button" onClick={() => addCheckInTime(10)} className="inline-flex items-center justify-center gap-1 rounded-xl border border-violet-200 dark:border-white/15 text-xs font-semibold py-2 hover:bg-violet-50 dark:hover:bg-white/5">
              <Plus className="w-3.5 h-3.5" />
              {t?.checkAdd || "10 min"}
            </button>
            <button type="button" onClick={clearCheckIn} className="inline-flex items-center justify-center gap-1 rounded-xl border border-violet-200 dark:border-white/15 text-xs font-semibold py-2 hover:bg-violet-50 dark:hover:bg-white/5">
              <X className="w-3.5 h-3.5" />
              {t?.checkCancel || "Cancel"}
            </button>
          </div>
        </>
      )}

      {checkIn?.missed && (
        <>
          <p className="mt-2 text-sm font-bold text-rose-700 dark:text-rose-300">{t?.checkMissedTitle || "You didn't check in"}</p>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            {t?.checkMissedText || "Your SOS is open and ready to send. Tap I'm safe if you're OK."}
          </p>
          <div className="mt-auto pt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={clearCheckIn} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold py-2.5">
              <CheckCircle2 className="w-4 h-4" />
              {t?.checkSafe || "I'm safe"}
            </button>
            <button type="button" onClick={requestOpenSos} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold py-2.5">
              <ShieldAlert className="w-4 h-4" />
              {t?.checkOpenSos || "Open SOS"}
            </button>
          </div>
        </>
      )}

      <p className="mt-3 text-[11px] text-slate-400">
        {t?.checkKeepOpen || "Keep HerShield open while the timer runs. It never sends anything by itself."}
      </p>
    </div>
  );
}

/* ---------- Tip of the day (everyone) ---------- */
export function TipOfTheDay({ tall = false }) {
  const { t, language, localizedContent } = useRegion() || {};
  const guides = localizedContent?.safetyResources || SAFETY_RESOURCES;
  const today = Math.floor(Date.now() / 86400000);
  const [offset, setOffset] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const guide = useMemo(() => {
    const list = guides.filter((g) => guideExtras(language || "en", g.id)?.why);
    return list.length ? list[(today + offset) % list.length] : null;
  }, [guides, language, today, offset]);
  if (!guide) return null;
  const why = guideExtras(language || "en", guide.id)?.why;

  return (
    <section className={tall ? "h-full flex flex-col" : "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12"}>
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="flex items-center gap-2 text-xl font-bold text-navy-900 dark:text-white">
          <Lightbulb className="w-5 h-5 text-amber-500" />
          {t?.homeTipTitle || "Tip of the day"}
        </h2>
        <button
          type="button"
          onClick={() => {
            setFlipped(false);
            setOffset((o) => o + 1);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300 hover:underline"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          {t?.homeTipAnother || "Another tip"}
        </button>
      </div>
      <div className={tall ? "flex-1 min-h-[260px] [perspective:1000px]" : "h-44 sm:h-36 [perspective:1000px]"}>
        <div className={`relative w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${flipped ? "[transform:rotateY(180deg)]" : ""}`}>
          <button
            type="button"
            onClick={() => setFlipped(true)}
            aria-hidden={flipped}
            tabIndex={flipped ? -1 : 0}
            className={`absolute inset-0 ${CARD} bg-gradient-to-br from-amber-50 via-white to-pink-50 dark:from-amber-500/10 dark:via-slate-900 dark:to-pink-500/10 p-5 flex flex-col justify-between text-start [backface-visibility:hidden] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400`}
          >
            <span>
              {tall && (
                <span className="mb-4 w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-pink-400 text-white flex items-center justify-center shadow-md shadow-amber-400/30">
                  <Lightbulb className="w-6 h-6" />
                </span>
              )}
              <span className="block text-[11px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">{guide.category}</span>
              <span className="block mt-1 text-lg font-bold text-navy-900 dark:text-white">{guide.title}</span>
              {tall && guide.summary && (
                <span className="block mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-6">{guide.summary}</span>
              )}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
              <RefreshCw className="w-3.5 h-3.5" />
              {t?.homeTipFlip || "Tap to see why it matters"}
            </span>
          </button>
          <div
            aria-hidden={!flipped}
            className="absolute inset-0 rounded-2xl bg-gradient-to-br from-violet-600 to-pink-600 text-white p-5 flex flex-col justify-between [backface-visibility:hidden] [transform:rotateY(180deg)] shadow-lg"
          >
            <p className="text-sm sm:text-base leading-relaxed">{why}</p>
            <div className="flex items-center gap-2">
              <Link
                to={`/resources?guide=${guide.id}`}
                tabIndex={flipped ? 0 : -1}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/20 hover:bg-white/30 px-3 py-1.5 text-xs font-bold"
              >
                {t?.homeTipOpen || "Open the guide"}
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
              <button
                type="button"
                onClick={() => setFlipped(false)}
                tabIndex={flipped ? 0 : -1}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white/90 hover:bg-white/15"
              >
                {t?.homeTipBack || "Back"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
