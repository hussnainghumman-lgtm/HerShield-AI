import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { ShieldAlert, X } from "lucide-react";
import { useRegion } from "../context/RegionContext";
import { useAuth } from "../context/AuthContext";
import SOSButton from "./SOSButton";
import { loadLive, SOS_LIVE_EVENT } from "../utils/sosLiveStore";

export const OPEN_SOS_EVENT = "hershield:open-sos";

export function requestOpenSos() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new window.Event(OPEN_SOS_EVENT));
  }
}

export default function GlobalSosLauncher() {
  const { pathname } = useLocation();
  const { t } = useRegion() || {};
  const { user, loading } = useAuth() || {};
  const [open, setOpen] = useState(false);
  const [scrolledHome, setScrolledHome] = useState(false);
  const [liveOn, setLiveOn] = useState(() => Boolean(loadLive()));

  useEffect(() => {
    const sync = () => setLiveOn(Boolean(loadLive()));
    window.addEventListener(SOS_LIVE_EVENT, sync);
    const id = window.setInterval(sync, 30000);
    return () => {
      window.removeEventListener(SOS_LIVE_EVENT, sync);
      window.clearInterval(id);
    };
  }, []);

  const isHome = pathname === "/";

  useEffect(() => {
    setOpen(false);
  }, [pathname, user?.uid]);

  useEffect(() => {
    if (!isHome) {
      setScrolledHome(true);
      return undefined;
    }
    const checkScroll = () => {
      setScrolledHome(window.scrollY > 360);
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [isHome]);

  // Other screens (e.g. the AI assistant's urgent card) can open SOS without prop drilling.
  useEffect(() => {
    const handleOpenRequest = () => setOpen(true);
    window.addEventListener(OPEN_SOS_EVENT, handleOpenRequest);
    return () => window.removeEventListener(OPEN_SOS_EVENT, handleOpenRequest);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open]);

  if (loading || !user) {
    return null;
  }

  const showFloatingTrigger = !open && (!isHome || scrolledHome);

  return (
    <>
      {showFloatingTrigger && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t?.sosQuickLabel || "Open Quick Emergency SOS"}
          className={`fixed ${
            // On the chat page, sit above the message composer so it never covers the send button
            // The full assistant page has its own SOS in the sidebar on large screens
            pathname === "/assistant" ? "bottom-36 lg:hidden" : "bottom-4"
          } right-4 z-40 hs-sos-fab inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold shadow-xl shadow-red-900/35 border border-red-300/40 whitespace-nowrap transition print:hidden focus:outline-none focus:ring-2 focus:ring-red-400`}
        >
          <ShieldAlert className="w-4 h-4 shrink-0" />
          <span>{t?.sosQuickShort || "SOS"}</span>
          {liveOn && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-white motion-safe:animate-pulse" />
              {t?.sosLiveBadge || "Live"}
            </span>
          )}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t?.sosTitle || "Emergency SOS"}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
          className="fixed inset-0 z-50 bg-navy-950/50 backdrop-blur-sm pt-10 sm:p-6 overflow-y-auto flex items-end sm:items-center justify-center print:hidden"
        >
          <div className="w-full max-w-5xl relative sm:my-auto">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Quick SOS"
              className="sr-only"
            >
              <X className="w-4 h-4" />
            </button>
            <SOSButton defaultActive inModal onCloseModal={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
