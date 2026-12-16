import React, { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { toneClasses } from "./tones";

/**
 * Pop-up for a card's full details (checklists, doctor questions).
 * Closes on Esc, the X or a click outside; focus returns to the card.
 */
export default function InfoDialog({
  open,
  onClose,
  icon: Icon,
  tone = "sky",
  eyebrow,
  title,
  closeLabel = "Close",
  actions,
  children,
}) {
  const titleId = useId();
  const closeRef = useRef(null);
  const t = toneClasses(tone);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (previous && typeof previous.focus === "function") previous.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  // Rendered on <body> so no card or sticky menu can draw over it.
  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm motion-safe:animate-msg-in cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative w-full sm:max-w-2xl max-h-[92vh] flex flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-slate-900 shadow-2xl motion-safe:animate-chat-in"
      >
        <div className="flex items-start gap-4 p-6 pb-4 border-b border-slate-100 dark:border-white/10">
          <span className={`flex w-12 h-12 shrink-0 items-center justify-center rounded-2xl ${t.tile}`}>
            {Icon && <Icon className="w-6 h-6" aria-hidden="true" />}
          </span>
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{eyebrow}</p>
            )}
            <h2 id={titleId} className="mt-0.5 text-xl font-extrabold leading-snug tracking-tight text-navy-900 dark:text-white">
              {title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="flex w-11 h-11 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-white/10 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 transition"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-navy-900 dark:text-slate-100">{children}</div>
        {actions && (
          <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 dark:border-white/10">
            {actions}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
