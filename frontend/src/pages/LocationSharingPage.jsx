import React from "react";
import NearbyHelpExplorer from "../components/NearbyHelpExplorer";

export default function LocationSharingPage() {
  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div>
        <h1 className="text-3xl font-bold text-navy-900 mb-2">
          My Location, Walking Routes &amp; Live Share
        </h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Detect your browser location to discover nearby police stations, hospitals, pharmacies, and women&apos;s support centres, follow live-updating walking routes, or start a temporary 30-minute live share link.
        </p>
      </div>

      <NearbyHelpExplorer />
    </div>
  );
}
