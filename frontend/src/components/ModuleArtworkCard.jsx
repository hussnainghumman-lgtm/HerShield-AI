import React from "react";
import { aiPillarImg } from "../assets/pillarImages";

const SCRIM_VARIANTS = {
  standard:
    "bg-gradient-to-br from-navy-950/92 via-navy-950/78 to-navy-950/60",
  deep: "bg-gradient-to-br from-navy-950/96 via-navy-950/88 to-brand-950/80",
  subtle:
    "bg-gradient-to-br from-navy-950/88 via-navy-950/72 to-navy-950/48",
};

export default function ModuleArtworkCard({
  image = aiPillarImg,
  imagePosition = "object-center",
  imageOpacity = "opacity-80",
  scrimVariant = "standard",
  interactive = false,
  printable = false,
  lightInDay = false,
  as: Component = "div",
  className = "",
  children,
  ...rest
}) {
  const scrimClass = SCRIM_VARIANTS[scrimVariant] || SCRIM_VARIANTS.standard;

  return (
    <Component
      className={`relative overflow-hidden rounded-2xl border bg-gradient-to-br shadow-md ${
        lightInDay
          ? "border-rose-200/80 from-white via-rose-50/70 to-violet-50 text-navy-900 dark:border-brand-400/20 dark:from-navy-950 dark:via-navy-900 dark:to-brand-950 dark:text-white"
          : "border-brand-300/20 dark:border-brand-400/20 from-navy-950 via-navy-900 to-brand-950 text-white"
      } ${
        interactive
          ? "group hover:border-brand-400/50 hover:shadow-xl transition-all duration-300"
          : ""
      } ${
        printable
          ? "print:bg-white print:bg-none print:text-navy-900 print:border-slate-300 print:shadow-none"
          : ""
      } ${className}`}
      {...rest}
    >
      <img
        src={image}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover ${imagePosition} ${imageOpacity} ${
          lightInDay ? "hidden dark:block" : ""
        } ${
          interactive
            ? "group-hover:scale-105 group-hover:opacity-90 transition-all duration-500 ease-out"
            : ""
        } ${printable ? "print:hidden" : ""}`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 ${scrimClass} ${lightInDay ? "hidden dark:block" : ""} ${
          printable ? "print:hidden" : ""
        }`}
      />
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-gradient-to-tr from-brand-800/30 via-transparent to-brand-400/15 pointer-events-none ${lightInDay ? "hidden dark:block" : ""} ${
          printable ? "print:hidden" : ""
        }`}
      />
      <div className="relative z-10 h-full">{children}</div>
    </Component>
  );
}
