import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Shield, Menu, X, LogOut, LayoutDashboard, EyeOff, Sun, Moon } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import PWAInstallButton from "./PWAInstallButton";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t, theme, toggleTheme } = useRegion();
  const navigate = useNavigate();

  const isDark = theme === "dark";
  const themeButtonLabel = isDark
    ? t.themeLightLabel || "Light"
    : t.themeDarkLabel || "Night";

  const publicLinks = [
    { to: "/", label: t.navHome },
    { to: "/resources", label: t.navResources },
    { to: "/education", label: t.navEducation },
    { to: "/health", label: t.navHealth },
    { to: "/assistant", label: t.navAssistant },
  ];

  const handleLogout = async () => {
    await logout();
    setOpen(false);
    navigate("/");
  };

  const handleQuickExit = () => {
    setOpen(false);
    navigate("/focus-notes", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 print:hidden transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 xl:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 xl:w-9 xl:h-9 rounded-xl bg-gradient-to-br from-brand-700 to-navy-900 flex items-center justify-center text-white shadow-sm">
            <Shield className="w-4 h-4 xl:w-5 xl:h-5" />
          </div>
          <span className="font-bold text-base xl:text-lg text-navy-900 dark:text-slate-100 tracking-tight whitespace-nowrap">
            HerShield <span className="text-brand-700 dark:text-brand-400">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1 min-w-0">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `px-1.5 py-1.5 xl:px-2.5 xl:py-2 rounded-lg text-xs xl:text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300"
                    : "text-navy-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-navy-900 dark:hover:text-white"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
          <div className="hidden xl:inline-flex">
            <PWAInstallButton compact />
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeButtonLabel}
            title={themeButtonLabel}
            className="inline-flex items-center gap-1.5 p-2 2xl:px-2.5 2xl:py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-navy-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 whitespace-nowrap shrink-0 transition"
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : (
              <Moon className="w-3.5 h-3.5 text-navy-700" />
            )}
            <span className="hidden 2xl:inline">{themeButtonLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleQuickExit}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 xl:px-3 xl:py-2 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 whitespace-nowrap shrink-0 transition"
            title="Switch immediately to a neutral study notes screen (or press Esc twice)"
          >
            <EyeOff className="w-3.5 h-3.5" />
            {t.quickExit}
            <span className="hidden 2xl:inline text-[10px] font-medium text-slate-500 dark:text-slate-400">
              {t.quickExitShort}
            </span>
          </button>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 xl:px-3 xl:py-2 rounded-lg text-xs xl:text-sm font-semibold bg-brand-700 text-white hover:bg-brand-800 whitespace-nowrap shrink-0 transition"
              >
                <LayoutDashboard className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                {t.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 xl:px-3 xl:py-2 rounded-lg text-xs xl:text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition"
              >
                <LogOut className="w-3.5 h-3.5 xl:w-4 xl:h-4" />
                {t.signOut}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-2.5 py-1.5 xl:px-3 xl:py-2 rounded-lg text-xs xl:text-sm font-medium text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 transition"
              >
                {t.login}
              </Link>
              <Link
                to="/register"
                className="px-2.5 py-1.5 xl:px-3.5 xl:py-2 rounded-lg text-xs xl:text-sm font-semibold bg-brand-700 text-white hover:bg-brand-800 shadow-sm whitespace-nowrap shrink-0 transition"
              >
                {t.getStarted}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex lg:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeButtonLabel}
            title={themeButtonLabel}
            className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-navy-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition"
          >
            {isDark ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={handleQuickExit}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 whitespace-nowrap"
          >
            <EyeOff className="w-3.5 h-3.5" />
            {t.quickExit}
          </button>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 py-3 space-y-2">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 dark:bg-brand-950/60 text-brand-700 dark:text-brand-300"
                    : "text-navy-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="pt-1 flex flex-wrap items-center gap-2">
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-navy-800 dark:text-slate-200"
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
              {themeButtonLabel}
            </button>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-brand-700 text-white"
                >
                  {t.dashboard}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-navy-800 dark:text-slate-200"
                >
                  {t.signOut}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-navy-800 dark:text-slate-200"
                >
                  {t.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-semibold bg-brand-700 text-white"
                >
                  {t.getStarted}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

