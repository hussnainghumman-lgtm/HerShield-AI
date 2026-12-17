import React from "react";
import { Link } from "react-router-dom";
import { useRegion } from "../context/RegionContext";

export default function Footer() {
  const { t } = useRegion();

  return (
    <footer className="bg-gradient-to-br from-navy-950 via-navy-900 to-brand-950 text-slate-300 border-t border-brand-500/25 mt-auto print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/pwa-192x192.png"
              alt="HerShield AI"
              className="w-8 h-8 rounded-lg object-cover border border-brand-400/30 shadow-sm"
            />
            <div>
              <p className="font-semibold text-white">HerShield AI</p>
              <p className="text-xs text-slate-400">{t.footerTagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-5 text-sm font-semibold">
            <Link to="/resources" className="text-slate-200 hover:text-white transition">
              {t.navResources}
            </Link>
            <Link to="/education" className="text-slate-200 hover:text-white transition">
              {t.navEducation}
            </Link>
            <Link to="/health" className="text-slate-200 hover:text-white transition">
              {t.navHealth}
            </Link>
            <Link to="/assistant" className="text-slate-200 hover:text-white transition">
              {t.navAssistant}
            </Link>
            <Link to="/?tour=1" className="text-slate-200 hover:text-white transition">
              {t?.tourFooter || "Take the tour"}
            </Link>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-navy-800 text-xs text-slate-400 flex flex-col sm:flex-row justify-between gap-3">
          <p>{t.footerPrivacy}</p>
          <p>{t.footerDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
