import React from "react";
import { Link } from "react-router-dom";
import { toneClasses } from "./tones";

// On screens with a mouse the card keeps a fixed height. Its white text
// panel sits at the bottom, over the coloured half, and on hover (or
// keyboard focus) the description opens and the panel slides up inside
// the card. Nothing else on the page moves.
// Touch screens have no hover: there the card flows normally and the
// description always shows. Class names are written out in full so
// Tailwind can find them.
const CARD_HOVER_MODE = "[@media(hover:hover)]:h-[360px]";
const PANEL_HOVER_MODE =
  "[@media(hover:hover)]:absolute [@media(hover:hover)]:inset-x-0 [@media(hover:hover)]:bottom-0 " +
  "[@media(hover:hover)]:group-hover:shadow-[0_-12px_30px_-12px_rgba(15,23,42,0.25)] " +
  "[@media(hover:hover)]:group-has-[:focus-visible]:shadow-[0_-12px_30px_-12px_rgba(15,23,42,0.25)]";
const REVEAL =
  "grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none " +
  "[@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 " +
  "[@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 " +
  "[@media(hover:hover)]:group-has-[:focus-visible]:grid-rows-[1fr] [@media(hover:hover)]:group-has-[:focus-visible]:opacity-100";

/**
 * A topic card with a big coloured icon half and a text panel. The whole
 * card is one link (`to`) or button (`onClick`). `corner` sits above that
 * click area, so it can hold its own button (e.g. bookmark).
 */
export default function RevealCard({
  icon: Icon,
  tone = "brand",
  eyebrow,
  title,
  description,
  corner,
  footer,
  to,
  onClick,
  className = "",
}) {
  const t = toneClasses(tone);
  const primaryClass =
    "text-start focus:outline-none after:absolute after:inset-0 after:z-[1] after:rounded-3xl after:content-['']";
  const primary = to ? (
    <Link to={to} className={primaryClass}>
      {title}
    </Link>
  ) : (
    <button type="button" onClick={onClick} className={primaryClass}>
      {title}
    </button>
  );

  return (
    <article
      className={`group relative h-full flex flex-col overflow-hidden rounded-3xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900 hover:shadow-xl hover:shadow-brand-900/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 transition-shadow duration-200 ${CARD_HOVER_MODE} ${className}`}
    >
      <div className={`relative h-40 [@media(hover:hover)]:h-48 shrink-0 flex items-center justify-center ${t.tile}`}>
        {Icon && (
          <Icon
            className="w-16 h-16 transition-transform duration-500 ease-out group-hover:scale-110 group-hover:-rotate-3 motion-reduce:transition-none motion-reduce:group-hover:transform-none"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        )}
        <span
          aria-hidden="true"
          className={`absolute top-0 start-0 h-1 w-0 ${t.bar} group-hover:w-1/2 group-has-[:focus-visible]:w-1/2 transition-[width] duration-500 ease-out motion-reduce:transition-none`}
        />
      </div>

      {corner && <div className="absolute top-3 end-3 z-[2]">{corner}</div>}

      <div
        className={`relative flex flex-1 flex-col bg-white dark:bg-slate-900 p-5 transition-shadow duration-300 ${PANEL_HOVER_MODE}`}
      >
        {eyebrow && (
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">{eyebrow}</p>
        )}
        <h2 className="mt-1 text-[17px] font-bold leading-snug tracking-tight text-navy-900 dark:text-white line-clamp-3">
          {primary}
        </h2>
        {description && (
          <div className={REVEAL}>
            <div className="overflow-hidden">
              <p className="pt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-4">
                {description}
              </p>
            </div>
          </div>
        )}
        {footer && <div className="mt-auto pt-3">{footer}</div>}
      </div>
    </article>
  );
}
