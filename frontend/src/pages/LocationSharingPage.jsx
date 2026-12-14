import React from "react";
import { MapPin } from "lucide-react";
import NearbyHelpExplorer from "../components/NearbyHelpExplorer";
import { useRegion } from "../context/RegionContext";
import { locationPillarImg } from "../assets/pillarImages";

export default function LocationSharingPage() {
  const { t } = useRegion() || {};

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-5">
      <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl p-6 sm:p-8 shadow-sm">
        <img
          src={locationPillarImg}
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
            <MapPin className="w-4 h-4" />
            {t?.pillarLocationTitle || "My Location & Nearby Help"}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            {t?.locPageTitle || "My Location, Walking Routes & Live Share"}
          </h1>
          <p className="text-slate-200 text-sm sm:text-base max-w-3xl">
            {t?.locPageDesc ||
              "Detect your browser location to discover nearby police stations, hospitals, pharmacies, and women's support centres, follow live-updating walking routes, or start a temporary 30-minute live share link."}
          </p>
        </div>
      </div>

      <NearbyHelpExplorer />
    </div>
  );
}
