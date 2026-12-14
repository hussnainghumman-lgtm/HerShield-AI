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
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import ModuleArtworkCard from "./ModuleArtworkCard";
import { aiPillarImg } from "../assets/pillarImages";

export default function DashboardLayout({ title, subtitle, headerImage, children }) {
  const { user } = useAuth();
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

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <ModuleArtworkCard
            image={aiPillarImg}
            imagePosition="object-bottom"
            scrimVariant="deep"
            className="p-5 sticky top-24"
          >
            <div className="pb-4 mb-4 border-b border-white/15">
              <p className="text-xs uppercase tracking-wider text-brand-200 font-semibold">
                {t.dashWorkspace}
              </p>
              <p className="text-lg font-bold text-white mt-1 truncate">
                {user?.name || "Member"}
              </p>
              <p className="text-xs text-slate-300 truncate">{user?.email}</p>
            </div>

            <nav className="space-y-1">
              {sidebarItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? "bg-brand-600/95 text-white shadow-sm border border-brand-300/30"
                        : "text-slate-200 hover:bg-white/10 hover:text-white border border-transparent"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </ModuleArtworkCard>
        </aside>

        {/* Main Panel */}
        <section className="lg:col-span-9 space-y-6">
          {headerImage ? (
            <div className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-navy-900 to-brand-900 text-white rounded-2xl border border-slate-200/20 dark:border-slate-800 p-6 shadow-sm">
              <img
                src={headerImage}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/80 to-navy-950/45"
              />
              <div className="relative z-10">
                <h1 className="text-2xl font-bold text-white">{title}</h1>
                {subtitle && (
                  <p className="text-sm text-slate-200 mt-1">{subtitle}</p>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
              <h1 className="text-2xl font-bold text-navy-900 dark:text-slate-100">{title}</h1>
              {subtitle && (
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{subtitle}</p>
              )}
            </div>
          )}
          {children}
        </section>
      </div>
    </div>
  );
}
