import React from "react";
import { MapPin } from "lucide-react";
import NearbyHelpExplorer from "../components/NearbyHelpExplorer";
import { useRegion } from "../context/RegionContext";

export default function LocationSharingPage() {
  const { t } = useRegion() || {};

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="relative overflow-hidden rounded-2xl p-6 sm:p-8 bg-gradient-to-br from-sky-100 via-violet-100 to-pink-100 text-navy-950 dark:from-navy-950 dark:via-navy-900 dark:to-sky-950 dark:text-white ring-1 ring-sky-200/70 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(56,130,246,0.35)]">
        <div aria-hidden="true" className="absolute -top-16 -end-10 w-56 h-56 rounded-full bg-sky-300/40 dark:bg-sky-500/15 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-20 end-40 w-48 h-48 rounded-full bg-pink-300/40 dark:bg-pink-500/10 blur-2xl" />
        <MapPin aria-hidden="true" className="absolute top-6 end-8 w-20 h-20 text-sky-400/50 dark:text-sky-300/20 motion-safe:animate-float hidden sm:block" strokeWidth={1.25} />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/70 dark:bg-white/10 px-3 py-1 text-sky-800 dark:text-sky-200 text-xs font-semibold mb-3">
            <MapPin className="w-3.5 h-3.5" />
            {t?.pillarLocationTitle || "My Location & Nearby Help"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            {t?.locPageTitle || "My Location, Walking Routes & Live Share"}
          </h1>
          <p className="text-slate-700 dark:text-slate-200 text-sm sm:text-base max-w-3xl">
            {t?.locPageDesc ||
              "Detect your browser location to discover nearby police stations, hospitals, pharmacies, and women's support centres, follow live-updating walking routes, or start a temporary 30-minute live share link."}
          </p>
        </div>
      </div>

      <NearbyHelpExplorer />
    </div>
  );
}
