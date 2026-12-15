import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useRegion } from "../../context/RegionContext";
import { useAssistantChat } from "../../context/ChatContext";
import { isChatWidgetHidden } from "../../utils/chatUtils";
import AssistantChatPanel from "./AssistantChatPanel";

const DOCKED_CLASS = "hs-chat-docked";
const GAP = 16;

/**
 * "Ask AI" chat, docked on the right as a rounded floating panel.
 * - Large screens: the page makes room for it (index.css adds padding while it is open),
 *   and it starts below the site header so the navigation and page title stay visible.
 * - Tablets: the same rounded panel floats over the right edge.
 * - Phones: a full-screen sheet.
 * Opened from a round "Ask AI" button that sits just above the SOS button.
 */
export default function ChatWidget() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useRegion() || {};
  const { widgetOpen, setWidgetOpen, unread, loading, messages } = useAssistantChat();
  const launcherRef = useRef(null);
  const hidden = isChatWidgetHidden(pathname);
  const isHome = pathname === "/";
  const [scrolledHome, setScrolledHome] = useState(false);
  const [panelTop, setPanelTop] = useState(96);
  const open = widgetOpen && !hidden;

  // Same rule as the floating SOS button: on the home page the launcher appears once the hero
  // (which has its own "Try AI Safety Assistant" button) is scrolled away.
  useEffect(() => {
    if (!isHome) return undefined;
    const checkScroll = () => setScrolledHome(window.scrollY > 360);
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [isHome]);

  // Start the panel just below the sticky navigation bar, wherever it currently is.
  useEffect(() => {
    if (!open) return undefined;
    const measure = () => {
      const nav = document.querySelector("[data-hs-navbar]");
      const bottom = nav ? nav.getBoundingClientRect().bottom : 0;
      setPanelTop(Math.max(bottom, 0) + GAP);
    };
    measure();
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [open]);

  // While open, the page makes room for the panel (see index.css).
  useEffect(() => {
    const root = document.documentElement;
    if (open) root.classList.add(DOCKED_CLASS);
    else root.classList.remove(DOCKED_CLASS);
    return () => root.classList.remove(DOCKED_CLASS);
  }, [open]);

  // Esc closes the chat (pressing it twice still triggers Quick Exit, handled in App)
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setWidgetOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setWidgetOpen]);

  // On phones the chat covers the screen, so keep the page behind it from scrolling
  useEffect(() => {
    if (!open) return undefined;
    if (!window.matchMedia?.("(max-width: 639px)").matches) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (hidden) return null;

  const close = () => {
    setWidgetOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  };
  const showActivityDot = unread || (loading && messages.length > 0);
  const showLauncher = !widgetOpen && (!isHome || scrolledHome);

  return (
    <>
      {showLauncher && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setWidgetOpen(true)}
          aria-haspopup="dialog"
          aria-label={t?.aiLauncher || "Ask AI"}
          className="group fixed right-4 bottom-[4.5rem] z-40 inline-flex items-center gap-2 ps-1.5 pe-4 py-1.5 rounded-full bg-gradient-to-r from-brand-600 to-brand-800 text-white text-sm font-bold shadow-xl shadow-brand-900/30 border border-brand-300/30 hover:-translate-y-0.5 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 transition-all motion-safe:animate-chat-in print:hidden"
        >
          <span className="relative w-8 h-8 rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDE9FE,#A78BFA_50%,#4C1D95)] motion-safe:animate-orb-pulse">
            {showActivityDot && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-700"
              />
            )}
          </span>
          {t?.aiLauncher || "Ask AI"}
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t?.aiTitle || "HerShield AI Assistant"}
          style={{ "--hs-chat-top": `${panelTop}px` }}
          className="fixed z-[45] inset-0 sm:inset-auto sm:right-4 sm:bottom-4 sm:top-[var(--hs-chat-top)] sm:w-[400px] bg-white dark:bg-navy-900 sm:rounded-[28px] sm:border border-brand-100 dark:border-white/10 shadow-2xl shadow-brand-900/25 overflow-hidden motion-safe:animate-chat-in origin-right print:hidden"
        >
          <AssistantChatPanel
            variant="widget"
            onClose={close}
            onExpand={() => navigate("/assistant")}
          />
        </div>
      )}
    </>
  );
}
