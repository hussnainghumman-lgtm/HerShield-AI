import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Shield, Menu, X, LogOut, LayoutDashboard, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useRegion } from "../context/RegionContext";
import PWAInstallButton from "./PWAInstallButton";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t } = useRegion();
  const navigate = useNavigate();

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-700 to-navy-900 flex items-center justify-center text-white shadow-sm">
            <Shield className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg text-navy-900 tracking-tight whitespace-nowrap">
            HerShield <span className="text-brand-700">AI</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `px-2.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-navy-700 hover:bg-slate-100 hover:text-navy-900"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2 shrink-0">
          <PWAInstallButton />

          <button
            type="button"
            onClick={handleQuickExit}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300 whitespace-nowrap shrink-0 transition"
            title="Switch immediately to a neutral study notes screen (or press Esc twice)"
          >
            <EyeOff className="w-3.5 h-3.5" />
            {t.quickExit}
            <span className="hidden xl:inline text-[10px] font-medium text-slate-500">
              {t.quickExitShort}
            </span>
          </button>

          {user ? (
            <>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold bg-brand-700 text-white hover:bg-brand-800 whitespace-nowrap shrink-0 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                {t.dashboard}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-navy-700 hover:bg-slate-100 whitespace-nowrap shrink-0 transition"
              >
                <LogOut className="w-4 h-4" />
                {t.signOut}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 rounded-lg text-sm font-medium text-navy-800 hover:bg-slate-100 whitespace-nowrap shrink-0 transition"
              >
                {t.login}
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-2 rounded-lg text-sm font-semibold bg-brand-700 text-white hover:bg-brand-800 shadow-sm whitespace-nowrap shrink-0 transition"
              >
                {t.getStarted}
              </Link>
            </>
          )}
        </div>

        {/* Mobile Quick Actions */}
        <div className="flex lg:hidden items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleQuickExit}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-300 whitespace-nowrap"
          >
            <EyeOff className="w-3.5 h-3.5" />
            {t.quickExit}
          </button>

          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="p-2 rounded-lg text-navy-800 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-2">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? "bg-brand-50 text-brand-700"
                    : "text-navy-800 hover:bg-slate-100"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="pt-2">
            <PWAInstallButton compact />
          </div>

          <div className="pt-3 border-t border-slate-200 flex flex-col gap-2">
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
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 text-navy-800"
                >
                  {t.signOut}
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="w-full text-center px-4 py-2.5 rounded-lg text-sm font-medium border border-slate-300 text-navy-800"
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

