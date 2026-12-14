import React, { useState, useEffect } from "react";
import {
  Search,
  LifeBuoy,
  Tag,
  Bookmark,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  PhoneCall,
} from "lucide-react";
import {
  SAFETY_RESOURCES,
  EMERGENCY_REFERENCE_NUMBERS,
} from "../data/mockData";
import { useRegion } from "../context/RegionContext";
import {
  aiPillarImg,
  contactsPillarImg,
  getArtworkForTopic,
} from "../assets/pillarImages";
import ModuleArtworkCard from "../components/ModuleArtworkCard";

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
  const [expandedId, setExpandedId] = useState(resources[0]?.id || null);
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

  const categories = [ALL_FILTER, ...new Set(resources.map((r) => r.category))];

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
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl p-8 flex flex-col md:flex-row justify-between gap-6 items-start md:items-center shadow-sm">
        <img
          src={aiPillarImg}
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
            <LifeBuoy className="w-4 h-4" />
            {t?.resBadge || "Support & Planning Directory"}
          </div>
          <h1 className="text-3xl font-bold">
            {t?.resTitle || "Safety Resources"}
          </h1>
          <p className="text-slate-200 mt-2 max-w-2xl text-sm sm:text-base">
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
              : "bg-white/15 backdrop-blur-md text-white border-white/20 hover:bg-white/25"
          }`}
        >
          <Bookmark className="w-4 h-4" />
          {t?.resSavedBtn || "Saved Guides"} ({savedIds.length})
        </button>
      </div>

      {/* Search & Category Filter */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t?.resSearchPlaceholder || "Search guides, topics, or tags..."}
            className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-navy-900 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((res, index) => {
            const isSaved = savedIds.includes(res.id);
            const isExpanded = expandedId === res.id;
            const artwork = getArtworkForTopic(
              `${res.category} ${res.title} ${(res.tags || []).join(" ")}`,
              aiPillarImg,
              index
            );

            return (
              <ModuleArtworkCard
                key={res.id}
                image={artwork.image}
                imagePosition={artwork.position}
                scrimVariant="standard"
                interactive
                className="p-6"
              >
                <div className="h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-semibold text-brand-200">
                          {res.category}
                        </span>
                        <span aria-hidden="true" className="text-slate-400">
                          ·
                        </span>
                        <span className="text-slate-300">
                          {res.availability}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleSave(res.id)}
                        className={`p-2 rounded-xl border backdrop-blur-md transition shrink-0 ${
                          isSaved
                            ? "bg-brand-600/80 border-brand-400/60 text-white shadow-sm"
                            : "bg-white/10 border-white/20 text-slate-200 hover:bg-white/20 hover:text-white"
                        }`}
                        title={isSaved ? "Remove bookmark" : "Save guide"}
                      >
                        <Bookmark
                          className="w-4 h-4"
                          fill={isSaved ? "currentColor" : "none"}
                        />
                      </button>
                    </div>

                    <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                      {res.title}
                    </h2>
                    <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                      {res.summary}
                    </p>

                    {res.checklist?.length > 0 && (
                      <div className="mt-4">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : res.id)
                          }
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-200 hover:text-white transition-colors"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          {isExpanded
                            ? t?.resHideChecklist || "Hide Action Checklist"
                            : `${t?.resViewChecklist || "View Action Checklist"} (${res.checklist.length} ${t?.resStepsWord || "steps"})`}
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {isExpanded && (
                          <ul className="mt-3 p-4 rounded-xl bg-white/[0.08] backdrop-blur-md border border-white/15 space-y-2 text-xs text-slate-100 list-disc ps-6">
                            {res.checklist.map((step, i) => (
                              <li key={i} className="leading-relaxed">
                                {step}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/15 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    {res.tags.map((tag, tagIdx) => (
                      <React.Fragment key={tag}>
                        {tagIdx > 0 && (
                          <span aria-hidden="true" className="text-white/30 text-xs">
                            ·
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-200">
                          <Tag className="w-3 h-3 text-brand-300" />
                          {tag}
                        </span>
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </ModuleArtworkCard>
            );
          })}
        </div>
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
    </div>
  );
}

