import React from "react";
import NearbyHelpExplorer from "../components/NearbyHelpExplorer";
import { useRegion } from "../context/RegionContext";

export default function LocationSharingPage() {
  const { t } = useRegion() || {};

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-navy-900 dark:text-slate-100 mb-2">
          {t?.locPageTitle || "My Location, Walking Routes & Live Share"}
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          {t?.locPageDesc ||
            "Detect your browser location to discover nearby police stations, hospitals, pharmacies, and women's support centres, follow live-updating walking routes, or start a temporary 30-minute live share link."}
        </p>
      </div>

      <NearbyHelpExplorer />
    </div>
  );
}
