import React, { useEffect, useState } from "react";
import { Radio, Timer, PhoneIncoming, MapPin } from "lucide-react";
import { useRegion } from "../../context/RegionContext";

/** Small phone-style notifications that take turns beside the hero picture. */
export default function HeroToasts({ className = "" }) {
  const { t } = useRegion() || {};
  const items = [
    { icon: Radio, tone: "bg-sky-500", title: t?.toastLiveTitle || "Live location shared", text: t?.toastLiveText || "Your contact can follow you home" },
    { icon: Timer, tone: "bg-violet-600", title: t?.toastCheckTitle || "Safety check-in", text: t?.toastCheckText || "12 min left · tap I'm safe" },
    { icon: MapPin, tone: "bg-rose-500", title: t?.toastPlaceTitle || "Help nearby", text: t?.toastPlaceText || "Pharmacy open · 4 min walk" },
    { icon: PhoneIncoming, tone: "bg-emerald-600", title: t?.toastCallTitle || "Fake call", text: t?.toastCallText || "A call to help you leave" },
  ];
  const still =
    typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const [i, setI] = useState(0);
  useEffect(() => {
    if (still) return undefined;
    const id = window.setInterval(() => setI((v) => (v + 1) % items.length), 3200);
    return () => window.clearInterval(id);
  }, [still, items.length]);
  const { icon: Icon, tone, title, text } = items[i];
  return (
    <div aria-hidden="true" className={className}>
      <div
        key={i}
        className="flex items-center gap-3 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_16px_32px_-16px_rgba(76,29,149,0.45)] px-3 py-2.5 motion-safe:animate-[hs-toast_3.2s_ease-in-out]"
      >
        <span className={`w-9 h-9 rounded-xl ${tone} text-white flex items-center justify-center shrink-0`}>
          <Icon className="w-4 h-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] font-bold text-navy-900 dark:text-white">{title}</span>
          <span className="block text-[12px] text-slate-500 dark:text-slate-400">{text}</span>
        </span>
      </div>
    </div>
  );
}
