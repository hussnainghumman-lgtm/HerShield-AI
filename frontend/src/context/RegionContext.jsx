import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import { EMERGENCY_REGIONS } from "../data/mockData";
import { LANGUAGE_OPTIONS, getTranslations, UI_TRANSLATIONS } from "../i18n/translations";
import { getLocalizedContent } from "../i18n/contentTranslations";

const REGION_KEY = "hershield_region_id";
const LANG_KEY = "hershield_ui_lang";
const THEME_KEY = "hershield_theme";

export { UI_TRANSLATIONS, LANGUAGE_OPTIONS };

const RegionContext = createContext(null);

export function RegionProvider({ children }) {
  const [regionId, setRegionId] = useState(() => {
    try {
      return localStorage.getItem(REGION_KEY) || "eu-de";
    } catch {
      return "eu-de";
    }
  });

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

  useEffect(() => {
    try {
      localStorage.setItem(REGION_KEY, regionId);
    } catch {
      // Ignore storage failure
    }
  }, [regionId]);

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

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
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
