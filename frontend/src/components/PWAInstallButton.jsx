import React from "react";
import { Download } from "lucide-react";
import { usePWAInstall } from "../hooks/usePWAInstall";
import { useRegion } from "../context/RegionContext";

export default function PWAInstallButton({ compact = false }) {
  const { isInstallable, promptInstall } = usePWAInstall();
  const { t } = useRegion() || {};

  if (!isInstallable) return null;

  return (
    <button
      type="button"
      onClick={promptInstall}
      className={`inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-brand-50 text-brand-800 hover:bg-brand-100 font-semibold whitespace-nowrap shrink-0 transition ${
        compact ? "px-2.5 py-1.5 text-xs" : "px-3 py-2 text-xs"
      }`}
      title="Install HerShield AI for quick offline access"
    >
      <Download className="w-3.5 h-3.5" />
      {t?.installApp || "Install App"}
    </button>
  );
}
