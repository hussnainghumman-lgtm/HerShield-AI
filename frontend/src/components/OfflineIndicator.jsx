import React, { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { useRegion } from "../context/RegionContext";

export default function OfflineIndicator() {
  const { t } = useRegion() || {};
  const [offline, setOffline] = useState(
    typeof navigator !== "undefined" ? !navigator.onLine : false
  );

  useEffect(() => {
    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (!offline) return null;

  return (
    <div
      role="status"
      className="bg-amber-950 text-amber-100 text-xs px-4 py-1.5 flex items-center justify-center gap-2 border-b border-amber-800 print:hidden"
    >
      <WifiOff className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>
        {t?.offlineNotice ||
          "You are offline — cached safety guides & emergency numbers remain available."}
      </span>
    </div>
  );
}
