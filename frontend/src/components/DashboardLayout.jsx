import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  MapPin,
  BookOpen,
  HeartPulse,
  LifeBuoy,
  Bot,
  ShieldCheck,
} from "lucide-react";
import { useRegion } from "../context/RegionContext";
import ChecklistSidebar from "./checklists/ChecklistSidebar";

const CARD =
  "rounded-2xl bg-white dark:bg-slate-900/90 ring-1 ring-violet-100 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.35)] dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.7)]";

// Member pages: light side menu + a colourful header card.
// headerIcon / headerTone are optional; headerImage is kept for older callers.
export default function DashboardLayout({ title, subtitle, headerIcon: HeaderIcon, headerTone = "violet", children }) {
  const { t } = useRegion();

  const sidebarItems = [
    { to: "/dashboard", label: t.dashOverview, icon: LayoutDashboard },
    { to: "/contacts", label: t.dashContacts, icon: Users },
    { to: "/location", label: t.dashLocation, icon: MapPin },
    { to: "/assistant", label: t.dashAssistant, icon: Bot },
    { to: "/resources", label: t.dashResources, icon: LifeBuoy },
    { to: "/education", label: t.dashEducation, icon: BookOpen },
    { to: "/health", label: t.dashHealth, icon: HeartPulse },
  ];

  const tones = {
    violet: "from-violet-100 via-pink-50 to-sky-100 dark:from-navy-950 dark:via-navy-900 dark:to-violet-950",
    teal: "from-teal-100 via-emerald-50 to-sky-100 dark:from-navy-950 dark:via-navy-900 dark:to-teal-950",
  };
  const iconTones = {
    violet: "bg-violet-600 shadow-violet-500/30",
    teal: "bg-teal-600 shadow-teal-500/30",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Side menu */}
        <aside className="lg:col-span-3">
          <div className={`${CARD} p-4 lg:sticky lg:top-24`}>
            <div className="flex items-center gap-3 px-1 pb-4 mb-3 border-b border-violet-100 dark:border-white/10">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-violet-500/25">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-navy-900 dark:text-white truncate">{t.dashWorkspace}</p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-semibold">
                  ● {t?.dashSignedIn || "Signed in"}
                </p>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible -mx-1 px-1 pb-1 lg:pb-0 [scrollbar-width:thin]">
              {sidebarItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${
                      isActive
                        ? "bg-violet-600 text-white shadow-md shadow-violet-500/25"
                        : "text-slate-700 dark:text-slate-200 hover:bg-violet-50 dark:hover:bg-white/5"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <ChecklistSidebar />
          </div>
        </aside>

        {/* Main */}
        <section className="lg:col-span-9 space-y-6">
          <div className={`relative overflow-hidden rounded-2xl p-6 bg-gradient-to-br ${tones[headerTone] || tones.violet} ring-1 ring-violet-200/60 dark:ring-white/10 shadow-[0_10px_30px_-12px_rgba(91,33,182,0.3)]`}>
            <div aria-hidden="true" className="absolute -top-14 -end-10 w-44 h-44 rounded-full bg-white/40 dark:bg-white/5 blur-2xl" />
            <div className="relative flex items-center gap-4">
              {HeaderIcon && (
                <span className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center shadow-lg shrink-0 ${iconTones[headerTone] || iconTones.violet}`}>
                  <HeaderIcon className="w-6 h-6" />
                </span>
              )}
              <div>
                <h1 className="text-2xl font-bold text-navy-900 dark:text-white">{title}</h1>
                {subtitle && <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">{subtitle}</p>}
              </div>
            </div>
          </div>
          {children}
        </section>
      </div>
    </div>
  );
}
