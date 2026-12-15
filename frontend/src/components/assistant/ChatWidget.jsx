import React, { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { useRegion } from "../../context/RegionContext";
import { useAssistantChat } from "../../context/ChatContext";
import { isChatWidgetHidden } from "../../utils/chatUtils";
import AssistantChatPanel from "./AssistantChatPanel";

/**
 * Floating "Ask AI" chat. Sits bottom-left so it never competes with the red SOS button
 * (bottom-right). Desktop: a 400×620 panel. Phones: a full-screen sheet.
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

  // Same rule as the floating SOS button: on the home page the launchers appear once the hero
  // (which has its own "Try AI Safety Assistant" button) is scrolled away, so the chat is
  // never more prominent than SOS.
  useEffect(() => {
    if (!isHome) return undefined;
    const checkScroll = () => setScrolledHome(window.scrollY > 360);
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    return () => window.removeEventListener("scroll", checkScroll);
  }, [isHome]);

  const close = () => {
    setWidgetOpen(false);
    window.requestAnimationFrame(() => launcherRef.current?.focus());
  };

  // Esc closes the chat (pressing it twice still triggers Quick Exit, handled in App)
  useEffect(() => {
    if (!widgetOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setWidgetOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [widgetOpen, setWidgetOpen]);

  // On phones the chat covers the screen, so keep the page behind it from scrolling
  useEffect(() => {
    if (!widgetOpen || hidden) return undefined;
    if (!window.matchMedia?.("(max-width: 639px)").matches) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [widgetOpen, hidden]);

  if (hidden) return null;

  const showActivityDot = unread || (loading && messages.length > 0);

  return (
    <>
      {!widgetOpen && (!isHome || scrolledHome) && (
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setWidgetOpen(true)}
          aria-haspopup="dialog"
          aria-label={t?.aiLauncher || "Ask AI"}
          className="fixed bottom-4 left-4 z-40 group inline-flex items-center gap-2 ps-1.5 pe-4 py-1.5 rounded-full bg-gradient-to-r from-brand-600 to-brand-800 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-brand-900/30 hover:shadow-xl hover:shadow-brand-900/40 hover:-translate-y-0.5 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:ring-offset-2 transition print:hidden motion-safe:animate-chat-in"
        >
          <span className="relative w-8 h-8 rounded-full bg-white/15 flex items-center justify-center">
            <Sparkles className="w-4 h-4 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
            {showActivityDot && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-brand-700 motion-safe:animate-pulse"
              />
            )}
          </span>
          {t?.aiLauncher || "Ask AI"}
        </button>
      )}

      {widgetOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-label={t?.aiTitle || "HerShield AI Assistant"}
          className="fixed z-[45] inset-0 sm:inset-auto sm:bottom-4 sm:left-4 sm:w-[400px] sm:h-[620px] sm:max-h-[calc(100dvh-2rem)] bg-white dark:bg-navy-900 sm:rounded-3xl sm:border border-slate-200 dark:border-white/10 shadow-2xl shadow-brand-900/25 overflow-hidden motion-safe:animate-chat-in origin-bottom-left print:hidden"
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
