import React, { useEffect, useId, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Check,
  ClipboardCheck,
  Copy,
  ExternalLink,
  ListPlus,
  MessageCircleHeart,
  Phone,
  Plus,
  Stethoscope,
  X,
} from "lucide-react";
import InfoDialog from "../cards/InfoDialog";
import { EmergencyLine } from "../education/LessonHelpBox";
import { healthExtras, HEALTH_SOURCES, MENTAL_HEALTH_TOPICS } from "../../data/healthExtras";
import { MEDICAL_NUMBER, MENTAL_LINES } from "../../data/supportLines";

const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

/**
 * A Women's Health topic in three small tabs, so only one part shows at a time:
 *  - Overview: summary and tips
 *  - When to see a doctor: "get help now" and "see a doctor soon" signs (+ crisis line)
 *  - My questions: tick questions for the appointment, add your own, save or copy
 */
export default function HealthTopicDialog({
  topic,
  icon,
  tone,
  onClose,
  t,
  language,
  regionId,
  savedChecklist,
  onSaveChecklist,
  onOpenChecklist,
}) {
  const baseId = useId();
  const [tab, setTab] = useState("overview");
  const [picked, setPicked] = useState(() => (topic.questionsForDoctor || []).map(() => true));
  const [own, setOwn] = useState([]);
  const [draft, setDraft] = useState("");
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setTab("overview");
    setPicked((topic.questionsForDoctor || []).map(() => true));
    setOwn([]);
    setDraft("");
  }, [topic]);

  const extras = healthExtras(language, topic.id);
  const source = HEALTH_SOURCES[topic.id];
  const danger = regionId in MEDICAL_NUMBER ? MEDICAL_NUMBER[regionId] : "112";
  const mentalLines = MENTAL_HEALTH_TOPICS.has(topic.id) ? MENTAL_LINES[regionId] || MENTAL_LINES.intl : [];
  const hasUrgent = extras?.urgent?.length > 0;

  const chosen = [
    ...(topic.questionsForDoctor || []).filter((_, i) => picked[i]),
    ...own,
  ];

  const addOwn = (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setOwn((prev) => [...prev, text]);
    setDraft("");
  };

  const copy = async () => {
    const text = `${topic.title}\n${chosen.map((q, i) => `${i + 1}. ${q}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  const tabs = [
    { id: "overview", label: t?.healthTabOverview || "Overview" },
    { id: "doctor", label: t?.healthTabDoctor || "When to see a doctor", dot: hasUrgent },
    { id: "questions", label: t?.healthTabQuestions || "My questions" },
  ];

  return (
    <InfoDialog
      open
      onClose={onClose}
      icon={icon}
      tone={tone}
      eyebrow={topic.category}
      title={topic.title}
      closeLabel={t?.cardClose || "Close"}
    >
      <div role="tablist" aria-label={topic.title} className="flex gap-1 rounded-2xl bg-slate-100 dark:bg-white/5 p-1 -mt-1">
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.id}`}
              aria-selected={active}
              aria-controls={`${baseId}-panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`relative flex-1 min-h-[40px] px-2 rounded-xl text-[13px] font-semibold transition ${
                active
                  ? "bg-white dark:bg-slate-800 text-navy-900 dark:text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-navy-900 dark:hover:text-white"
              }`}
            >
              {item.label}
              {item.dot && (
                <span aria-hidden="true" className="inline-block ms-1.5 mb-0.5 align-middle w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" id={`${baseId}-panel-${tab}`} aria-labelledby={`${baseId}-tab-${tab}`} className="space-y-4">
        {tab === "overview" && (
          <>
            <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">{topic.summary}</p>
            {topic.highlights?.length > 0 && (
              <ul className="space-y-2.5">
                {topic.highlights.map((h, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-slate-50 dark:bg-white/5 p-3.5 text-sm leading-relaxed">
                    <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
            {topic.id === "health-7" && (
              <Link
                to="/health/pcos-tracker"
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shadow-sm transition"
              >
                <Activity className="w-4 h-4" aria-hidden="true" />
                {t?.healthOpenAnalytics || "Open Symptom Tracker & Analytics"}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              onClick={() => setTab("doctor")}
              className="group w-full flex items-center gap-3 rounded-2xl border border-slate-200 dark:border-white/10 px-4 py-3 text-start hover:border-brand-400 transition"
            >
              <Stethoscope className="w-5 h-5 shrink-0 text-pink-600 dark:text-pink-300" aria-hidden="true" />
              <span className="flex-1 text-sm font-semibold text-navy-900 dark:text-white">
                {t?.healthTabDoctor || "When to see a doctor"}
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400 transition group-hover:translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </>
        )}

        {tab === "doctor" && extras && (
          <>
            {hasUrgent && (
              <div className="rounded-2xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/25 p-4 space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-red-800 dark:text-red-200">
                  <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                  {topic.id === "health-8"
                    ? t?.healthUrgentPregnancy || "Contact your midwife or maternity unit straight away"
                    : t?.healthUrgentTitle || "Get help now"}
                </h3>
                <ul className="space-y-1.5">
                  {extras.urgent.map((line, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-red-950/90 dark:text-red-50/90">
                      <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-red-500" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
                <EmergencyLine t={t} number={danger} />
              </div>
            )}

            {mentalLines.length > 0 && (
              <div className="rounded-2xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200 dark:border-teal-400/25 p-4 space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-teal-800 dark:text-teal-200">
                  <MessageCircleHeart className="w-4 h-4" aria-hidden="true" />
                  {t?.healthMentalTitle || "Talk to someone now – free and confidential"}
                </h3>
                {mentalLines.map((line) => (
                  <div key={line.name} className="flex flex-col gap-2">
                    <p className="text-sm">
                      <span className="font-semibold text-navy-900 dark:text-white">{line.name}</span>{" "}
                      <span className="text-slate-600 dark:text-slate-300">· {t?.[line.descKey]}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {line.tel && (
                        <a href={`tel:${line.tel}`} className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold transition">
                          <Phone className="w-4 h-4" aria-hidden="true" />
                          <span dir="ltr">{line.display}</span>
                        </a>
                      )}
                      {line.tel2 && (
                        <a href={`tel:${line.tel2}`} className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-teal-300 dark:border-teal-400/40 text-teal-800 dark:text-teal-200 text-sm font-bold transition hover:bg-teal-100/60">
                          <Phone className="w-4 h-4" aria-hidden="true" />
                          <span dir="ltr">{line.display2}</span>
                        </a>
                      )}
                      <a href={line.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 text-sm font-semibold hover:bg-white dark:hover:bg-white/5 transition">
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        <span dir="ltr">{new URL(line.url).hostname.replace(/^www\./, "")}</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {extras.soon?.length > 0 && (
              <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-400/20 p-4 space-y-2.5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-amber-800 dark:text-amber-200">
                  <Stethoscope className="w-4 h-4" aria-hidden="true" />
                  {t?.healthSoonTitle || "See a doctor soon"}
                </h3>
                <ul className="space-y-1.5">
                  {extras.soon.map((line, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-amber-950/90 dark:text-amber-50/90">
                      <span className="mt-2 w-1.5 h-1.5 shrink-0 rounded-full bg-amber-500" aria-hidden="true" />
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {!hasUrgent && <EmergencyLine t={t} number={danger} />}

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t?.healthNotDiagnosis || "This doesn't replace a doctor. If you're worried, get checked – even if your symptom isn't listed."}
              {source && (
                <>
                  {" "}
                  {t?.healthSource || "Source"}:{" "}
                  <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                    {source.name.split(" · ")[0]}
                  </a>
                  {source.url2 && (
                    <>
                      {" · "}
                      <a href={source.url2} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                        {source.name.split(" · ")[1]}
                      </a>
                    </>
                  )}
                </>
              )}
            </p>
          </>
        )}

        {tab === "questions" && (
          <>
            <p className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <ClipboardCheck className="w-4 h-4 mt-0.5 shrink-0 text-brand-600 dark:text-brand-300" aria-hidden="true" />
              {t?.healthPickQuestions || "Tick the questions you want to ask and add your own. Take the list to your appointment."}
            </p>
            <ul className="space-y-2">
              {(topic.questionsForDoctor || []).map((q, i) => (
                <li key={`q-${i}`}>
                  <label className="flex gap-3 rounded-2xl bg-slate-50 dark:bg-white/5 p-3.5 text-sm leading-relaxed cursor-pointer">
                    <input
                      type="checkbox"
                      checked={picked[i] ?? true}
                      onChange={() => setPicked((prev) => prev.map((v, j) => (j === i ? !v : v)))}
                      className="mt-0.5 w-4 h-4 shrink-0 accent-brand-600"
                    />
                    <span>{q}</span>
                  </label>
                </li>
              ))}
              {own.map((q, i) => (
                <li key={`own-${i}`} className="flex gap-3 rounded-2xl bg-brand-50 dark:bg-brand-500/10 p-3.5 text-sm leading-relaxed">
                  <Check className="w-4 h-4 mt-0.5 shrink-0 text-brand-600" aria-hidden="true" />
                  <span className="flex-1" dir="auto">{q}</span>
                  <button
                    type="button"
                    onClick={() => setOwn((prev) => prev.filter((_, j) => j !== i))}
                    aria-label={t?.checklistRemoveItem || "Remove"}
                    className="shrink-0 text-slate-400 hover:text-red-600"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <form onSubmit={addOwn} className="flex gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={t?.healthAddQuestion || "Add your own question…"}
                dir="auto"
                className="flex-1 min-h-[44px] px-4 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="inline-flex items-center gap-1 min-h-[44px] px-4 rounded-full border border-brand-200 dark:border-brand-400/30 text-brand-800 dark:text-brand-200 text-sm font-semibold disabled:opacity-40"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                {t?.healthAdd || "Add"}
              </button>
            </form>
            <div className="flex flex-wrap gap-2 pt-1">
              {savedChecklist ? (
                <button
                  type="button"
                  onClick={onOpenChecklist}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200 text-sm font-bold"
                >
                  <Check className="w-4 h-4" aria-hidden="true" />
                  {t?.healthSavedQuestions || "In My checklists"}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={chosen.length === 0}
                  onClick={() => onSaveChecklist(fill(t?.healthQuestionsListTitle || "Questions: {topic}", { topic: topic.title }), chosen)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold disabled:opacity-40 transition"
                >
                  <ListPlus className="w-4 h-4" aria-hidden="true" />
                  {t?.healthSaveQuestions || "Save to My checklists"}
                </button>
              )}
              <button
                type="button"
                onClick={copy}
                disabled={chosen.length === 0}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-full text-sm font-semibold text-brand-700 dark:text-brand-200 hover:bg-brand-50 dark:hover:bg-white/10 disabled:opacity-40 transition"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
                {copied ? t?.copied || "Copied" : t?.aiCopy || "Copy"}
              </button>
            </div>
          </>
        )}
      </div>
    </InfoDialog>
  );
}
