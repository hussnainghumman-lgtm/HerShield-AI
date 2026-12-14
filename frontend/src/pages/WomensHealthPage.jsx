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
import {
  healthPillarImg,
  CARD_POSITIONS,
  getArtworkForTopic,
} from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";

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
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition ${
              selectedCategory === cat
                ? "bg-brand-700 text-white shadow-sm"
                : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            {cat === ALL_FILTER ? t?.resAll || "All" : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {visibleTopics.map((topic, index) => {
          const matched = getArtworkForTopic(
            `${topic.category} ${topic.title}`,
            healthPillarImg,
            index
          );
          const image = index % 3 === 1 ? matched.image : healthPillarImg;
          const position = CARD_POSITIONS[index % CARD_POSITIONS.length];

          return (
            <ModuleArtworkCard
              key={topic.id}
              image={image}
              imagePosition={position}
              scrimVariant="standard"
              interactive
              className="p-6"
            >
              <div className="h-full flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold text-brand-200 mb-2">
                    {topic.category}
                  </p>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    {topic.title}
                  </h2>
                  <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                    {topic.summary}
                  </p>

                  <div className="mt-4 pt-4 border-t border-white/15">
                    <p className="text-xs font-semibold text-brand-200 mb-2">
                      {t?.healthHighlights || "Helpful Highlights"}
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-100 list-disc ps-5">
                      {topic.highlights.map((h, i) => (
                        <li key={i} className="leading-relaxed">
                          {h}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {topic.id === "health-7" && (
                    <div className="mt-4">
                      <Link
                        to="/health/pcos-tracker"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-sm whitespace-nowrap transition"
                      >
                        <Activity className="w-3.5 h-3.5" />
                        {t?.healthOpenAnalytics || "Open Symptom Tracker & Analytics"}
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Link>
                    </div>
                  )}
                </div>

                {topic.questionsForDoctor?.length > 0 && (
                  <div className="mt-5 bg-white/[0.08] backdrop-blur-md border border-white/15 rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold text-brand-200 inline-flex items-center gap-1.5">
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        {t?.healthQuestionsTitle || "Questions for Your Appointment"}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleCopyQuestions(topic)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-200 hover:text-white whitespace-nowrap transition"
                      >
                        {copiedId === topic.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-300" />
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
                    <ul className="space-y-1.5 text-xs text-slate-100 list-disc ps-4">
                      {topic.questionsForDoctor.map((q, idx) => (
                        <li key={idx} className="leading-relaxed">
                          {q}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </ModuleArtworkCard>
          );
        })}
      </div>
    </div>
  );
}

