import React, { createContext, useContext, useState, useEffect } from "react";
import { EMERGENCY_REGIONS } from "../data/mockData";

const REGION_KEY = "hershield_region_id";
const LANG_KEY = "hershield_ui_lang";

export const UI_TRANSLATIONS = {
  en: {
    langLabel: "EN",
    safetyNoticePrefix: "Safety Notice:",
    safetyNoticeBody:
      "HerShield AI is an informational & empowerment preview. It does not place real emergency calls.",
    immediateHelpLabel: "Emergency:",
    quickExit: "Quick Exit",
    navHome: "Home",
    navResources: "Safety Resources",
    navEducation: "Education",
    navHealth: "Women's Health",
    navAssistant: "AI Assistant",
    login: "Log In",
    getStarted: "Get Started",
    dashboard: "Dashboard",
    signOut: "Sign Out",
  },
  de: {
    langLabel: "DE",
    safetyNoticePrefix: "Sicherheitshinweis:",
    safetyNoticeBody:
      "HerShield AI ist eine Informations- & Vorsorgeplattform und tätigt keine echten Notrufe.",
    immediateHelpLabel: "Notruf:",
    quickExit: "Schnell verlassen",
    navHome: "Start",
    navResources: "Sicherheitstipps",
    navEducation: "Lernmodule",
    navHealth: "Frauengesundheit",
    navAssistant: "KI-Assistent",
    login: "Anmelden",
    getStarted: "Registrieren",
    dashboard: "Übersicht",
    signOut: "Abmelden",
  },
  fr: {
    langLabel: "FR",
    safetyNoticePrefix: "Avis de sécurité :",
    safetyNoticeBody:
      "HerShield AI est une plateforme d'information et de prévention ; elle ne passe pas d'appels d'urgence.",
    immediateHelpLabel: "Urgence :",
    quickExit: "Sortie rapide",
    navHome: "Accueil",
    navResources: "Ressources",
    navEducation: "Éducation",
    navHealth: "Santé des femmes",
    navAssistant: "Assistant IA",
    login: "Connexion",
    getStarted: "Commencer",
    dashboard: "Tableau de bord",
    signOut: "Déconnexion",
  },
};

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

  useEffect(() => {
    try {
      localStorage.setItem(REGION_KEY, regionId);
    } catch {
      // Ignore storage failure
    }
  }, [regionId]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, language);
    } catch {
      // Ignore storage failure
    }
  }, [language]);

  const currentRegion =
    EMERGENCY_REGIONS.find((r) => r.id === regionId) || EMERGENCY_REGIONS[0];
  const t = UI_TRANSLATIONS[language] || UI_TRANSLATIONS.en;

  return (
    <RegionContext.Provider
      value={{
        regionId,
        setRegionId,
        currentRegion,
        regions: EMERGENCY_REGIONS,
        language,
        setLanguage,
        languages: Object.keys(UI_TRANSLATIONS),
        t,
      }}
    >
      {children}
    </RegionContext.Provider>
  );
}

export const useRegion = () => useContext(RegionContext);
