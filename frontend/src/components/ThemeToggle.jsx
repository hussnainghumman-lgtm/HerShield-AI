import React from "react";
import { Sun, Moon } from "lucide-react";
import { useRegion } from "../context/RegionContext";

/**
 * Day/night switch: a small sky with a sliding sun or moon. Day is a warm
 * pink-to-peach sky, night a deep violet one with stars.
 */
export default function ThemeToggle({ className = "" }) {
  const { t, theme, toggleTheme } = useRegion();
  const isDark = theme === "dark";
  const label = isDark ? t?.themeLightLabel || "Light" : t?.themeDarkLabel || "Night";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`group relative inline-flex h-8 w-[3.75rem] shrink-0 items-center rounded-full p-1 overflow-hidden shadow-inner ring-1 transition-colors duration-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
        isDark
          ? "bg-gradient-to-r from-indigo-950 via-violet-900 to-fuchsia-900 ring-white/15"
          : "bg-gradient-to-r from-sky-200 via-pink-200 to-amber-200 ring-black/5"
      } ${className}`}
    >
      {/* Stars at night, a cloud by day */}
      <span aria-hidden="true" className={`absolute inset-0 transition-opacity duration-500 ${isDark ? "opacity-100" : "opacity-0"}`}>
        <span className="absolute left-2 top-1.5 h-0.5 w-0.5 rounded-full bg-white" />
        <span className="absolute left-4 top-4 h-1 w-1 rounded-full bg-white/80" />
        <span className="absolute left-6 top-2 h-0.5 w-0.5 rounded-full bg-white/70" />
      </span>
      <span
        aria-hidden="true"
        className={`absolute right-2 top-2.5 h-2 w-4 rounded-full bg-white/90 transition-all duration-500 ${
          isDark ? "translate-y-3 opacity-0" : "opacity-100"
        }`}
      />
      <span
        aria-hidden="true"
        className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(0.68,-0.35,0.27,1.35)] ${
          isDark
            ? "translate-x-7 rtl:-translate-x-7 bg-slate-100 text-violet-700 rotate-[360deg]"
            : "translate-x-0 bg-gradient-to-br from-amber-300 to-orange-400 text-white rotate-0"
        }`}
      >
        {isDark ? <Moon className="h-3.5 w-3.5" fill="currentColor" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
    </button>
  );
}
