import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  LifeBuoy,
  Tag,
  Bookmark,
  CheckSquare,
  PhoneCall,
  ArrowRight,
  Map as MapIcon,
  LockKeyhole,
  Briefcase,
  TrainFront,
  Luggage,
  Radar,
  HeartHandshake,
  ShieldHalf,
  UserX,
} from "lucide-react";
import {
  SAFETY_RESOURCES,
  EMERGENCY_REFERENCE_NUMBERS,
} from "../data/mockData";
import { useSearchParams } from "react-router-dom";
import { useRegion } from "../context/RegionContext";
import { aiPillarImg, contactsPillarImg } from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";
import HeroVisual from "../components/HeroVisual";
import RevealCard from "../components/cards/RevealCard";
import InfoDialog from "../components/cards/InfoDialog";
import { toneClasses } from "../components/cards/tones";

// Icon and colour for each guide (by id, so it works in every language).
const GUIDE_VISUALS = {
  "res-1": [MapIcon, "teal"],
  "res-2": [LockKeyhole, "sky"],
  "res-3": [PhoneCall, "pink"],
  "res-4": [Briefcase, "amber"],
  "res-5": [TrainFront, "teal"],
  "res-6": [Luggage, "emerald"],
  "res-7": [Radar, "sky"],
  "res-8": [HeartHandshake, "pink"],
  "res-9": [ShieldHalf, "orange"],
  "res-10": [UserX, "sky"],
};
const guideVisual = (id) => GUIDE_VISUALS[id] || [LifeBuoy, "sky"];

const SAVED_KEY = "hershield_saved_resources";
const ALL_FILTER = "__ALL__";

export default function SafetyResourcesPage() {
  const { language, t, localizedContent } = useRegion() || {};
  const resources = localizedContent?.safetyResources || SAFETY_RESOURCES;
  const refNumbers =
    localizedContent?.emergencyRefNumbers || EMERGENCY_REFERENCE_NUMBERS;

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_FILTER);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  // ?guide=res-3 opens that guide straight away (used by Education lessons).
  const [searchParams] = useSearchParams();
  const [openId, setOpenId] = useState(() => searchParams.get("guide"));
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    setSelectedCategory(ALL_FILTER);
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  const toggleSave = (id) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const openGuide = resources.find((r) => r.id === openId) || null;
  const closeGuide = useCallback(() => setOpenId(null), []);

  const categories = [ALL_FILTER, ...new Set(resources.map((r) => r.category))];
  // A category's colour is the colour of its guides.
  const categoryTone = (cat) => guideVisual(resources.find((r) => r.category === cat)?.id)[1];

  const filtered = resources.filter((item) => {
    const matchesCat =
      selectedCategory === ALL_FILTER || item.category === selectedCategory;
    const matchesSaved = !showSavedOnly || savedIds.includes(item.id);
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.tags.some((tag) => tag.toLowerCase().includes(q));
    return matchesCat && matchesSaved && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="relative overflow-hidden bg-gradient-to-br from-pink-100 via-violet-100 to-sky-100 text-navy-950 dark:from-[#1a1033] dark:via-[#24123f] dark:to-[#3b1450] dark:text-white dark:ring-1 dark:ring-white/10 rounded-2xl p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center shadow-sm">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(420px_260px_at_88%_20%,rgba(251,191,36,0.25),transparent_70%),radial-gradient(420px_260px_at_70%_110%,rgba(244,114,182,0.3),transparent_70%)] dark:bg-[radial-gradient(380px_240px_at_85%_15%,rgba(45,212,191,0.22),transparent_70%),radial-gradient(420px_260px_at_65%_115%,rgba(236,72,153,0.25),transparent_70%),radial-gradient(360px_220px_at_5%_0%,rgba(139,92,246,0.25),transparent_70%)]"
        />
        <div className="relative z-10">
          <div className="flex items-center gap-2 text-pink-600 dark:text-brand-200 text-sm font-semibold mb-2">
            <LifeBuoy className="w-4 h-4" />
            {t?.resBadge || "Support & Planning Directory"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.resTitle || "Safety Resources"}
          </h1>
          <p className="text-slate-700 dark:text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
            {t?.resSubtitle ||
              "Personal safety guides, digital privacy checklists, self-defence fundamentals, transit habits, and support pathways."}{" "}
            ({resources.length})
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSavedOnly((prev) => !prev)}
          className={`relative z-10 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border transition shrink-0 whitespace-nowrap ${
            showSavedOnly
              ? "bg-brand-600 text-white border-brand-500"
              : "bg-white/80 backdrop-blur-md text-navy-900 border-white hover:bg-white shadow-sm dark:shadow-none dark:bg-white/15 dark:text-white dark:border-white/20 dark:hover:bg-white/25"
          }`}
        >
          <Bookmark className="w-4 h-4" />
          {t?.resSavedBtn || "Saved Guides"} ({savedIds.length})
        </button>

        <HeroVisual page="resources" className="hidden lg:block relative z-10 w-[280px] h-[210px] -my-4 shrink-0" />
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col gap-4">
        <div className="relative w-full max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute start-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t?.resSearchPlaceholder || "Search guides, topics, or tags..."}
            className="w-full min-h-[44px] ps-10 pe-4 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-navy-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              aria-pressed={selectedCategory === cat}
              className={`inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 border transition ${
                selectedCategory === cat
                  ? "bg-brand-700 border-brand-700 text-white shadow-md shadow-brand-700/25"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-navy-800 dark:text-slate-200 hover:border-brand-400 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              {cat !== ALL_FILTER && (
                <span aria-hidden="true" className={`w-2.5 h-2.5 rounded-full ${toneClasses(categoryTone(cat)).bar}`} />
              )}
              {cat === ALL_FILTER ? t?.resAll || "All" : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <ModuleArtworkCard
          image={aiPillarImg}
          scrimVariant="deep"
          className="p-8 text-center"
        >
          <p className="text-slate-200 text-sm">
            {t?.resNoneMatch ||
              "No matching safety resources found. Try clearing your search or saved filter."}
          </p>
        </ModuleArtworkCard>
      ) : (
        <ul className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((res, index) => {
            const isSaved = savedIds.includes(res.id);
            const [Icon, tone] = guideVisual(res.id);
            return (
              <li
                key={res.id}
                className="motion-safe:animate-msg-in"
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <RevealCard
                  onClick={() => setOpenId(res.id)}
                  icon={Icon}
                  tone={tone}
                  eyebrow={res.category}
                  title={res.title}
                  description={res.summary}
                  corner={
                    <button
                      type="button"
                      onClick={() => toggleSave(res.id)}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? t?.resRemoveGuide || "Remove from saved" : t?.resSaveGuide || "Save guide"}
                      title={isSaved ? t?.resRemoveGuide || "Remove from saved" : t?.resSaveGuide || "Save guide"}
                      className={`flex w-11 h-11 items-center justify-center rounded-full border transition ${
                        isSaved
                          ? "bg-brand-600 border-brand-600 text-white shadow-sm"
                          : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500 hover:text-brand-700 hover:border-brand-400 dark:text-slate-300"
                      }`}
                    >
                      <Bookmark className="w-4 h-4" fill={isSaved ? "currentColor" : "none"} aria-hidden="true" />
                    </button>
                  }
                  footer={
                    <span className="inline-flex items-center gap-1.5 group-hover:gap-2.5 text-sm font-bold text-brand-700 dark:text-brand-300 transition-all">
                      <CheckSquare className="w-4 h-4" aria-hidden="true" />
                      {t?.resViewChecklist || "View Action Checklist"}
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                    </span>
                  }
                />
              </li>
            );
          })}
        </ul>
      )}

      {/* Emergency Number Reference */}
      <ModuleArtworkCard
        image={contactsPillarImg}
        scrimVariant="deep"
        className="p-6"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-brand-200" />
            <h2 className="text-lg font-bold text-white">
              {t?.resEmergencyRefTitle ||
                "Quick Emergency & Helpline Reference (Informational)"}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {refNumbers.map((item) => (
              <div
                key={item.region}
                className="rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 p-4"
              >
                <p className="text-xs font-semibold text-brand-200">
                  {item.region}
                </p>
                <p className="text-sm font-bold text-white mt-1 tabular-nums">
                  {item.emergency}
                </p>
                <p className="text-xs text-slate-300 mt-1">{item.note}</p>
              </div>
            ))}
          </div>
        </div>
      </ModuleArtworkCard>

      {openGuide && (
        <InfoDialog
          open
          onClose={closeGuide}
          icon={guideVisual(openGuide.id)[0]}
          tone={guideVisual(openGuide.id)[1]}
          eyebrow={`${openGuide.category} · ${openGuide.availability}`}
          title={openGuide.title}
          closeLabel={t?.cardClose || "Close"}
          actions={
            <>
              <button
                type="button"
                onClick={() => toggleSave(openGuide.id)}
                aria-pressed={savedIds.includes(openGuide.id)}
                className={`inline-flex items-center gap-2 min-h-[44px] px-5 rounded-full text-sm font-bold border transition ${
                  savedIds.includes(openGuide.id)
                    ? "bg-brand-600 border-brand-600 text-white"
                    : "border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-brand-400"
                }`}
              >
                <Bookmark className="w-4 h-4" fill={savedIds.includes(openGuide.id) ? "currentColor" : "none"} aria-hidden="true" />
                {savedIds.includes(openGuide.id)
                  ? t?.resRemoveGuide || "Remove from saved"
                  : t?.resSaveGuide || "Save guide"}
              </button>
              <button
                type="button"
                onClick={closeGuide}
                className="min-h-[44px] px-5 rounded-full bg-brand-700 hover:bg-brand-800 text-white text-sm font-bold transition"
              >
                {t?.cardClose || "Close"}
              </button>
            </>
          }
        >
          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">{openGuide.summary}</p>
          {openGuide.checklist?.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-brand-700 dark:text-brand-300">
                {t?.resChecklistHeading || "Action checklist"}
              </h3>
              <ol className="mt-3 space-y-2.5">
                {openGuide.checklist.map((step, i) => (
                  <li key={i} className="flex gap-3 rounded-2xl bg-slate-50 dark:bg-white/5 p-3.5">
                    <span className="flex w-7 h-7 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white text-xs font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
          {openGuide.tags?.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {openGuide.tags.map((tag) => (
                <li
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 dark:bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-800 dark:text-brand-200"
                >
                  <Tag className="w-3 h-3" aria-hidden="true" />
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </InfoDialog>
      )}
    </div>
  );
}

