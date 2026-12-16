import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { flushSync } from "react-dom";
import { EMERGENCY_REGIONS } from "../data/mockData";
import { LANGUAGE_OPTIONS, getTranslations, UI_TRANSLATIONS } from "../i18n/translations";
import { getLocalizedContent } from "../i18n/contentTranslations";
import { detectRegionFromDevice } from "../utils/detectRegion";

const REGION_KEY = "hershield_region_id";
// Set once the user picks a region themselves; until then we follow the device.
const REGION_CHOSEN_KEY = "hershield_region_chosen";
const LANG_KEY = "hershield_ui_lang";
const THEME_KEY = "hershield_theme";

export { UI_TRANSLATIONS, LANGUAGE_OPTIONS };

const RegionContext = createContext(null);

export function RegionProvider({ children }) {
  // Helpline region: the user's own choice if they made one, otherwise a guess
  // from the device's time zone (no location permission needed).
  const [regionState, setRegionState] = useState(() => {
    const detected = detectRegionFromDevice();
    try {
      const saved = localStorage.getItem(REGION_KEY);
      const valid = saved && EMERGENCY_REGIONS.some((r) => r.id === saved);
      // Older versions saved "eu-de" for everyone, so only a different value
      // counts as a real choice when the "chosen" flag is missing.
      const chosen = localStorage.getItem(REGION_CHOSEN_KEY) === "1" || (valid && saved !== "eu-de");
      if (valid && chosen) return { id: saved, auto: false };
    } catch {
      // Storage unavailable: fall through to the device guess
    }
    return { id: detected, auto: true };
  });
  const regionId = regionState.id;
  const regionAutoDetected = regionState.auto;

  const setRegionId = (id) => {
    setRegionState({ id, auto: false });
    try {
      localStorage.setItem(REGION_KEY, id);
      localStorage.setItem(REGION_CHOSEN_KEY, "1");
    } catch {
      // Ignore storage failure
    }
  };

  const [language, setLanguage] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved && UI_TRANSLATIONS[saved] ? saved : "en";
    } catch {
      return "en";
    }
  });

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      return saved === "dark" ? "dark" : "light";
    } catch {
      return "light";
    }
  });

  const currentLangMeta = useMemo(
    () =>
      LANGUAGE_OPTIONS.find((item) => item.code === language) ||
      LANGUAGE_OPTIONS[0],
    [language]
  );

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore storage failure
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = currentLangMeta.code;
      document.documentElement.dir = currentLangMeta.dir;
    }
  }, [language, currentLangMeta]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage failure
    }
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", theme === "dark");
    }
  }, [theme]);

  // Switching day/night washes the new colours across the screen in a
  // circle that grows from the button. Browsers without view transitions
  // (and people who prefer reduced motion) get a short fade instead.
  const toggleTheme = (event) => {
    const next = theme === "dark" ? "light" : "dark";
    const root = typeof document !== "undefined" ? document.documentElement : null;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!root || reduce || typeof document.startViewTransition !== "function") {
      root?.classList.add("hs-theme-fade");
      setTheme(next);
      window.setTimeout(() => root?.classList.remove("hs-theme-fade"), 450);
      return;
    }

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 80;
    const y = rect ? rect.top + rect.height / 2 : 40;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next));
      root.classList.toggle("dark", next === "dark");
    });
    transition.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      })
      .catch(() => {});
  };

  const currentRegion =
    EMERGENCY_REGIONS.find((r) => r.id === regionId) || EMERGENCY_REGIONS[0];

  const t = useMemo(() => getTranslations(language), [language]);
  const localizedContent = useMemo(
    () => getLocalizedContent(language),
    [language]
  );

  return (
    <RegionContext.Provider
      value={{
        regionId,
        setRegionId,
        regionAutoDetected,
        currentRegion,
        regions: EMERGENCY_REGIONS,
        language,
        setLanguage,
        languages: LANGUAGE_OPTIONS.map((item) => item.code),
        languageOptions: LANGUAGE_OPTIONS,
        currentLangMeta,
        theme,
        setTheme,
        toggleTheme,
        t,
        localizedContent,
      }}
    >
      {children}
    </RegionContext.Provider>
  );
}

export const useRegion = () => useContext(RegionContext);
