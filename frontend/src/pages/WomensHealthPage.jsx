import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  HeartPulse,
  ShieldAlert,
  ClipboardCheck,
  Copy,
  Check,
} from "lucide-react";
import { WOMENS_HEALTH_TOPICS } from "../data/mockData";
import { useRegion } from "../context/RegionContext";

const ALL_FILTER = "__ALL__";

export default function WomensHealthPage() {
  const { language, t, localizedContent } = useRegion() || {};
  const topics =
    localizedContent?.womensHealthTopics || WOMENS_HEALTH_TOPICS;

  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setSelectedCategory(ALL_FILTER);
  }, [language]);

  const categories = [ALL_FILTER, ...new Set(topics.map((item) => item.category))];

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
      <div className="bg-navy-900 text-white rounded-2xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-brand-200 text-sm font-semibold mb-2">
            <HeartPulse className="w-4 h-4" />
            {t?.healthBadge || "Wellness & Care Literacy"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.healthTitle || "Women's Health Information"}
          </h1>
          <p className="text-slate-300 mt-2 max-w-2xl text-sm sm:text-base">
            {t?.healthSubtitle ||
              "Accessible wellness guides with ready-to-copy questions for upcoming healthcare visits."}{" "}
            ({topics.length})
          </p>
        </div>

        <Link
          to="/health/pcos-tracker"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-semibold whitespace-nowrap shrink-0 transition"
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
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              selectedCategory === cat
                ? "bg-brand-700 text-white"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            }`}
          >
            {cat === ALL_FILTER ? t?.resAll || "All" : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleTopics.map((topic) => (
          <div
            key={topic.id}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm flex flex-col justify-between"
          >
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300 mb-3">
                {topic.category}
              </span>
              <h2 className="text-xl font-bold text-navy-900 dark:text-slate-100">{topic.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {topic.summary}
              </p>

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold uppercase tracking-wider text-navy-700 dark:text-slate-300 mb-2">
                  {t?.healthHighlights || "Helpful Highlights"}
                </p>
                <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc ps-5">
                  {topic.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>

              {topic.id === "health-7" && (
                <div className="mt-4">
                  <Link
                    to="/health/pcos-tracker"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-semibold transition"
                  >
                    <Activity className="w-3.5 h-3.5" />
                    {t?.healthOpenAnalytics || "Open Symptom Tracker & Analytics"}
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </Link>
                </div>
              )}
            </div>

            {topic.questionsForDoctor?.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 rounded-xl p-4">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-800 dark:text-brand-300 inline-flex items-center gap-1.5">
                    <ClipboardCheck className="w-3.5 h-3.5" />
                    {t?.healthQuestionsTitle || "Questions for Your Appointment"}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyQuestions(topic)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 dark:text-brand-300 hover:text-brand-800 dark:hover:text-brand-200"
                  >
                    {copiedId === topic.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        {t?.copied || "Copied"}
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        {t?.aiCopy || "Copy"}
                      </>
                    )}
                  </button>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-disc ps-4">
                  {topic.questionsForDoctor.map((q, idx) => (
                    <li key={idx}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
