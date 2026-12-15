import React, { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  ShieldAlert,
  ClipboardCheck,
  Copy,
  Check,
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
import { healthPillarImg } from "../assets/pillarImages";
import RevealCard from "../components/cards/RevealCard";
import InfoDialog from "../components/cards/InfoDialog";

// Icon and colour for each topic (by id, so it works in every language).
const TOPIC_VISUALS = {
  "health-1": [Stethoscope, "emerald"],
  "health-2": [CalendarHeart, "pink"],
  "health-3": [Brain, "sky"],
  "health-4": [Baby, "amber"],
  "health-5": [Apple, "emerald"],
  "health-6": [Bone, "brand"],
  "health-7": [Activity, "pink"],
  "health-8": [ShieldPlus, "amber"],
};
const topicVisual = (id) => TOPIC_VISUALS[id] || [HeartPulse, "brand"];

const ALL_FILTER = "__ALL__";

export default function WomensHealthPage() {
  const { language, t, localizedContent } = useRegion() || {};
  const topics =
    localizedContent?.womensHealthTopics || WOMENS_HEALTH_TOPICS;

  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER);
  const [copiedId, setCopiedId] = useState(null);
  const [openId, setOpenId] = useState(null);
  const closeTopic = useCallback(() => setOpenId(null), []);

  useEffect(() => {
    setSelectedCategory(ALL_FILTER);
  }, [language]);

  const categories = [ALL_FILTER, ...new Set(topics.map((item) => item.category))];

  const openTopic = topics.find((item) => item.id === openId) || null;

  const visibleTopics =
    selectedCategory === ALL_FILTER
      ? topics
      : topics.filter((item) => item.category === selectedCategory);

  const handleCopyQuestions = async (topic) => {
    if (!topic.questionsForDoctor?.length) return;
    const text = `${topic.title} — ${t?.healthQuestionsTitle || "Questions for Your Appointment"}:\n${topic.questionsForDoctor
      .map((q, idx) => `${idx + 1}. ${q}`)
      .join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(topic.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm">
        <img
          src={healthPillarImg}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-brand-200 text-sm font-semibold mb-2">
            <HeartPulse className="w-4 h-4" />
            {t?.healthBadge || "Wellness & Care Literacy"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.healthTitle || "Women's Health Information"}
          </h1>
          <p className="text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
            {t?.healthSubtitle ||
              "Accessible wellness guides with ready-to-copy questions for upcoming healthcare visits."}{" "}
            ({topics.length})
          </p>
        </div>

        <Link
          to="/health/pcos-tracker"
          className="relative z-10 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 shadow-md transition"
        >
          <Activity className="w-4 h-4" />
          {t?.healthOpenTracker || "Open Women's Symptom Tracker"}
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
        </Link>
      </div>

      <div className="bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800 rounded-2xl p-4 flex items-start gap-3 text-sm text-navy-800 dark:text-slate-200">
        <ShieldAlert className="w-5 h-5 text-brand-700 dark:text-brand-300 shrink-0 mt-0.5" />
        <p>
          <strong>{t?.healthDisclaimerPrefix || "Medical Disclaimer:"}</strong>{" "}
          {t?.healthDisclaimerBody ||
            "This information is for general education only and does not constitute medical diagnosis or treatment. Always consult a qualified healthcare professional for personal medical advice."}
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            aria-pressed={selectedCategory === cat}
              className={`min-h-[44px] px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 border transition ${
              selectedCategory === cat
                ? "bg-brand-700 border-brand-700 text-white shadow-md shadow-brand-700/25"
                : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {cat === ALL_FILTER ? t?.resAll || "All" : cat}
          </button>
        ))}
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
        <InfoDialog
          open
          onClose={closeTopic}
          icon={topicVisual(openTopic.id)[0]}
          tone={topicVisual(openTopic.id)[1]}
          eyebrow={openTopic.category}
          title={openTopic.title}
          closeLabel={t?.cardClose || "Close"}
          actions={
            <button
              type="button"
              onClick={closeTopic}
              className="min-h-[44px] px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold transition"
            >
              {t?.cardClose || "Close"}
            </button>
          }
        >
          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">{openTopic.summary}</p>

          {openTopic.highlights?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-brand-700 dark:text-brand-300">
                {t?.healthHighlights || "Helpful Highlights"}
              </h3>
              <ul className="mt-3 space-y-2.5">
                {openTopic.highlights.map((h, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-slate-50 dark:bg-white/5 p-3.5 text-sm leading-relaxed">
                    <Check className="w-4 h-4 mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {openTopic.id === "health-7" && (
            <Link
              to="/health/pcos-tracker"
              className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-full bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold shadow-sm transition"
            >
              <Activity className="w-4 h-4" aria-hidden="true" />
              {t?.healthOpenAnalytics || "Open Symptom Tracker & Analytics"}
              <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
          )}

          {openTopic.questionsForDoctor?.length > 0 && (
            <div className="rounded-2xl border border-brand-100 dark:border-white/10 bg-brand-50/60 dark:bg-brand-500/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 dark:text-brand-300">
                  <ClipboardCheck className="w-4 h-4" aria-hidden="true" />
                  {t?.healthQuestionsTitle || "Questions for Your Appointment"}
                </h3>
                <button
                  type="button"
                  onClick={() => handleCopyQuestions(openTopic)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-full text-sm font-semibold text-brand-700 dark:text-brand-200 hover:bg-brand-100 dark:hover:bg-white/10 transition"
                >
                  {copiedId === openTopic.id ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                      {t?.copied || "Copied"}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      {t?.aiCopy || "Copy"}
                    </>
                  )}
                </button>
              </div>
              <ol className="mt-3 space-y-2 text-sm leading-relaxed list-decimal ps-5">
                {openTopic.questionsForDoctor.map((q, idx) => (
                  <li key={idx}>{q}</li>
                ))}
              </ol>
            </div>
          )}
        </InfoDialog>
      )}
    </div>
  );
}

