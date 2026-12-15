import React from "react";
import { Link } from "react-router-dom";
import { toneClasses } from "./tones";

// Hover-only collapse: on screens with a mouse the description is hidden
// until the card is hovered or reached with the keyboard. Touch screens
// have no hover, so there it always shows. Class names are written out in
// full so Tailwind can find them.
const REVEAL =
  "grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none " +
  "[@media(hover:hover)]:grid-rows-[0fr] [@media(hover:hover)]:opacity-0 " +
  "[@media(hover:hover)]:group-hover:grid-rows-[1fr] [@media(hover:hover)]:group-hover:opacity-100 " +
  "[@media(hover:hover)]:group-has-[:focus-visible]:grid-rows-[1fr] [@media(hover:hover)]:group-has-[:focus-visible]:opacity-100";

/**
 * A topic card: big icon and title at rest; the description slides in on
 * hover or keyboard focus, with a coloured line growing along the top.
 * The whole card is one link (`to`) or button (`onClick`). `corner` sits
 * above that click area, so it can hold its own button (e.g. bookmark).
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
    "text-start focus:outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']";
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
      className={`group relative h-full min-h-[300px] flex flex-col overflow-hidden rounded-3xl border border-slate-200/70 dark:border-white/10 bg-white dark:bg-slate-900 p-6 hover:-translate-y-1 hover:shadow-xl hover:shadow-brand-900/10 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand-500 transition-all duration-200 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${className}`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-0 start-0 h-1 w-0 ${t.bar} group-hover:w-1/2 group-has-[:focus-visible]:w-1/2 transition-[width] duration-500 ease-out motion-reduce:transition-none`}
      />

      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex w-16 h-16 items-center justify-center rounded-2xl ${t.tile} origin-top-left rtl:origin-top-right [@media(hover:hover)]:group-hover:scale-90 transition-transform duration-300 motion-reduce:transition-none`}
        >
          {Icon && <Icon className="w-8 h-8" strokeWidth={1.7} aria-hidden="true" />}
        </span>
        {corner && <div className="relative z-10 shrink-0">{corner}</div>}
      </div>

      <div className="mt-auto pt-8">
        {eyebrow && (
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">{eyebrow}</p>
        )}
        <h2 className="mt-1 text-lg font-bold leading-snug tracking-tight text-navy-900 dark:text-white">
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
        {footer && <div className="mt-4">{footer}</div>}
      </div>
    </article>
  );
}
