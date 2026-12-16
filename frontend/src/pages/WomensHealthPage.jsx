import React, { useState, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  ShieldAlert,
  ListChecks,
  Stethoscope,
  CalendarHeart,
  Brain,
  Baby,
  Apple,
  Bone,
  ShieldPlus,
} from "lucide-react";
import { WOMENS_HEALTH_TOPICS } from "../data/mockData";
import { useRegion } from "../context/RegionContext";
import HeroVisual from "../components/HeroVisual";
import RevealCard from "../components/cards/RevealCard";
import HealthTopicDialog from "../components/health/HealthTopicDialog";
import MyChecklistsDialog from "../components/checklists/MyChecklistsDialog";
import { useSavedChecklists } from "../hooks/useSavedChecklists";
import { toneClasses } from "../components/cards/tones";

// Topics grouped by colour, so the colours mean something:
// cycle & hormones (pink), pregnancy & motherhood (amber),
// mind & energy (sky), check-ups & long-term health (teal).
const HEALTH_GROUPS = [
  { id: "cycle", tone: "pink", labelKey: "healthGroupCycle", fallback: "Cycle & hormones" },
  { id: "pregnancy", tone: "amber", labelKey: "healthGroupPregnancy", fallback: "Pregnancy & motherhood" },
  { id: "mind", tone: "sky", labelKey: "healthGroupMind", fallback: "Mind & energy" },
  { id: "checkups", tone: "teal", labelKey: "healthGroupCheckups", fallback: "Check-ups & long-term health" },
];
const TOPIC_VISUALS = {
  "health-1": [Stethoscope, "checkups"],
  "health-2": [CalendarHeart, "cycle"],
  "health-3": [Brain, "mind"],
  "health-4": [Baby, "pregnancy"],
  "health-5": [Apple, "mind"],
  "health-6": [Bone, "checkups"],
  "health-7": [Activity, "cycle"],
  "health-8": [ShieldPlus, "pregnancy"],
};
const groupOf = (id) => (TOPIC_VISUALS[id] || [])[1] || "checkups";
const toneOfGroup = (group) => HEALTH_GROUPS.find((g) => g.id === group)?.tone || "sky";
const topicVisual = (id) => [TOPIC_VISUALS[id]?.[0] || HeartPulse, toneOfGroup(groupOf(id))];

const ALL_FILTER = "__ALL__";

export default function WomensHealthPage() {
  const { t, localizedContent, language, regionId } = useRegion() || {};
  const { checklists, save: saveChecklist, update: updateChecklist, remove: removeChecklist, isGuest } = useSavedChecklists();
  // "My checklists" pop-up: null = closed, { id } = open with that checklist shown.
  const [listsOpen, setListsOpen] = useState(null);
  const closeLists = useCallback(() => setListsOpen(null), []);
  const topics =
    localizedContent?.womensHealthTopics || WOMENS_HEALTH_TOPICS;

  const [selectedGroup, setSelectedGroup] = useState(ALL_FILTER);
  const [openId, setOpenId] = useState(null);
  const closeTopic = useCallback(() => setOpenId(null), []);



  const openTopic = topics.find((item) => item.id === openId) || null;

  const visibleTopics =
    selectedGroup === ALL_FILTER
      ? topics
      : topics.filter((item) => groupOf(item.id) === selectedGroup);

  const savedForTopic = openTopic ? checklists.find((c) => c.source === openTopic.id) : null;
  const saveQuestions = (title, questions) => {
    if (!openTopic || !questions.length) return;
    const now = Date.now();
    saveChecklist({
      id: `health-${openTopic.id}-${now}`,
      source: openTopic.id,
      origin: "health",
      title,
      items: questions.map((text) => ({ text, done: false, section: "" })),
      createdAt: now,
      updatedAt: now,
    });
  };
  const openSavedQuestions = () => {
    const id = savedForTopic?.id || null;
    setOpenId(null);
    setListsOpen({ id });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-violet-100 to-sky-100 text-navy-950 dark:from-[#1a1033] dark:via-[#24123f] dark:to-[#3b1450] dark:text-white dark:ring-1 dark:ring-white/10 rounded-2xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(420px_260px_at_88%_20%,rgba(251,191,36,0.25),transparent_70%),radial-gradient(420px_260px_at_70%_110%,rgba(244,114,182,0.3),transparent_70%)] dark:bg-[radial-gradient(380px_240px_at_85%_15%,rgba(251,191,36,0.18),transparent_70%),radial-gradient(420px_260px_at_65%_115%,rgba(236,72,153,0.28),transparent_70%),radial-gradient(360px_220px_at_5%_0%,rgba(45,212,191,0.18),transparent_70%)]"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-pink-600 dark:text-brand-200 text-sm font-semibold mb-2">
            <HeartPulse className="w-4 h-4" />
            {t?.healthBadge || "Wellness & Care Literacy"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.healthTitle || "Women's Health Information"}
          </h1>
          <p className="text-slate-700 dark:text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
            {t?.healthSubtitle ||
              "Accessible wellness guides with ready-to-copy questions for upcoming healthcare visits."}{" "}
            ({topics.length})
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap lg:flex-col gap-2 shrink-0">
          <Link
            to="/health/pcos-tracker"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold whitespace-nowrap shadow-md transition"
          >
            <Activity className="w-4 h-4" />
            {t?.healthOpenTracker || "Open Women's Symptom Tracker"}
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </Link>
          <button
            type="button"
            onClick={() => setListsOpen({ id: null })}
            aria-haspopup="dialog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold border transition whitespace-nowrap bg-white/80 backdrop-blur-md text-navy-900 border-white hover:bg-white shadow-sm dark:shadow-none dark:bg-white/15 dark:text-white dark:border-white/20 dark:hover:bg-white/25"
          >
            <ListChecks className="w-4 h-4" aria-hidden="true" />
            {t?.resMyChecklists || "My checklists"} ({checklists.length})
          </button>
        </div>

        <HeroVisual page="health" className="hidden lg:block relative z-10 w-[280px] h-[210px] -my-4 shrink-0" />
      </div>

      <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-2xl p-4 flex items-start gap-3 text-sm text-navy-800 dark:text-slate-200">
        <ShieldAlert className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5" />
        <p>
          <strong>{t?.healthDisclaimerPrefix || "Medical Disclaimer:"}</strong>{" "}
          {t?.healthDisclaimerBody ||
            "This information is for general education only and does not constitute medical diagnosis or treatment. Always consult a qualified healthcare professional for personal medical advice."}
        </p>
      </div>

      {/* Colour group filter */}
      <div className="flex flex-wrap gap-2.5">
        {[{ id: ALL_FILTER }, ...HEALTH_GROUPS].map((group) => {
          const active = selectedGroup === group.id;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => setSelectedGroup(group.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 border transition ${
                active
                  ? "bg-brand-700 border-brand-700 text-white shadow-md shadow-brand-700/25"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {group.tone && (
                <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${toneClasses(group.tone).bar}`} />
              )}
              {group.id === ALL_FILTER ? t?.resAll || "All" : t?.[group.labelKey] || group.fallback}
            </button>
          );
        })}
      </div>

      <ul className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleTopics.map((topic, index) => {
          const [Icon, tone] = topicVisual(topic.id);
          return (
            <li
              key={topic.id}
              className="motion-safe:animate-msg-in"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <RevealCard
                onClick={() => setOpenId(topic.id)}
                icon={Icon}
                tone={tone}
                eyebrow={topic.category}
                title={topic.title}
                description={topic.summary}
                footer={
                  <span className="inline-flex items-center gap-1.5 group-hover:gap-2.5 text-sm font-bold text-brand-700 dark:text-brand-300 transition-all">
                    {t?.cardReadMore || "Read more"}
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                  </span>
                }
              />
            </li>
          );
        })}
      </ul>

      {openTopic && (
        <HealthTopicDialog
          topic={openTopic}
          icon={topicVisual(openTopic.id)[0]}
          tone={topicVisual(openTopic.id)[1]}
          onClose={closeTopic}
          t={t}
          language={language}
          regionId={regionId}
          savedChecklist={savedForTopic}
          onSaveChecklist={saveQuestions}
          onOpenChecklist={openSavedQuestions}
        />
      )}

      <MyChecklistsDialog
        open={listsOpen !== null}
        onClose={closeLists}
        checklists={checklists}
        onChange={updateChecklist}
        onDelete={removeChecklist}
        initialOpenId={listsOpen?.id}
        isGuest={isGuest}
        t={t}
      />
    </div>
  );
}

