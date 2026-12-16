import React from "react";

// Original illustration for the Education banner: three women learning
// together (reading, a tablet with a safety shield, and pointing at a
// "got it" card), with small icons floating around them.
// Colours follow day/night through Tailwind fill classes.

const SKIN_DARK = "#8d5524";
const SKIN_LIGHT = "#f1c27d";
const SKIN_MID = "#c68642";
const INK = "#1e1b4b"; // tablet frame

function Floating({ delay = 0, children }) {
  return (
    <g
      className="motion-safe:animate-float"
      style={{ transformBox: "fill-box", transformOrigin: "center", animationDelay: `${delay}s` }}
    >
      {children}
    </g>
  );
}

function Sparkle({ x, y, size = 7, className }) {
  const s = size;
  return (
    <path
      d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`}
      className={className}
    />
  );
}

export default function EducationHeroArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 560 360"
      className={className}
      role="img"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Soft backdrop shape */}
      <path
        d="M70 210c-10-80 60-150 160-160 70-7 110 25 170 20 70-6 130 40 125 115-6 85-90 140-220 142-140 2-225-35-235-117z"
        className="fill-white/60 dark:fill-white/[0.06]"
      />
      <ellipse cx="300" cy="330" rx="230" ry="14" className="fill-violet-300/40 dark:fill-black/30" />

      {/* Floating icons */}
      <Floating delay={0}>
        <circle cx="112" cy="84" r="24" className="fill-amber-200 dark:fill-amber-400/25" />
        <path
          d="M104 86a9 9 0 1 1 16 0c-2 3-3 4-3 7h-10c0-3-1-4-3-7zM107.5 97h9"
          fill="none"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-amber-600 dark:stroke-amber-300"
        />
      </Floating>
      <Floating delay={1.2}>
        <circle cx="236" cy="62" r="19" className="fill-pink-200 dark:fill-pink-400/25" />
        <path
          d="M236 71s-10-6-10-12a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 12-10 12z"
          className="fill-pink-500 dark:fill-pink-300"
        />
      </Floating>
      <Floating delay={2.1}>
        <circle cx="372" cy="88" r="21" className="fill-sky-200 dark:fill-sky-400/25" />
        <path
          d="M372 76l10 4v7c0 6-4 10-10 12-6-2-10-6-10-12v-7z"
          className="fill-sky-600 dark:fill-sky-300"
        />
        <path d="M367 88l4 4 6-7" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </Floating>
      <Floating delay={0.6}>
        <rect x="448" y="70" width="78" height="48" rx="14" className="fill-white dark:fill-slate-800" />
        <path d="M466 118l-4 12 14-12z" className="fill-white dark:fill-slate-800" />
        <circle cx="470" cy="94" r="10" className="fill-teal-500" />
        <path d="M465 94l3.5 3.5 6-7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="486" y="87" width="28" height="5" rx="2.5" className="fill-slate-300 dark:fill-slate-600" />
        <rect x="486" y="97" width="18" height="5" rx="2.5" className="fill-slate-200 dark:fill-slate-700" />
      </Floating>
      <Sparkle x={178} y={122} className="fill-pink-400 dark:fill-pink-300" />
      <Sparkle x={420} y={150} size={6} className="fill-amber-400 dark:fill-amber-300" />
      <Sparkle x={300} y={108} size={5} className="fill-teal-400 dark:fill-teal-300" />
      <Sparkle x={530} y={190} size={6} className="fill-violet-400 dark:fill-violet-300" />

      {/* Woman 1: sitting on a cushion, reading */}
      <ellipse cx="150" cy="300" rx="72" ry="26" className="fill-amber-300 dark:fill-amber-500/70" />
      <path d="M150 268 L196 258 L206 312" fill="none" strokeWidth="18" className="stroke-indigo-950 dark:stroke-indigo-300" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="214" cy="316" rx="13" ry="6" className="fill-pink-600" />
      <rect x="122" y="186" width="54" height="92" rx="26" className="fill-pink-500 dark:fill-pink-500" />
      <circle cx="149" cy="152" r="29" fill="#1f1b2e" />
      <circle cx="149" cy="160" r="19" fill={SKIN_DARK} />
      <circle cx="132" cy="134" r="11" fill="#1f1b2e" />
      <circle cx="146" cy="159" r="1.8" fill="#1f1b2e" /><circle cx="156" cy="159" r="1.8" fill="#1f1b2e" /><path d="M147 166 q4 3.5 8 0" fill="none" stroke="#1f1b2e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M170 200 L194 222" stroke={SKIN_DARK} strokeWidth="11" strokeLinecap="round" />
      {/* open book */}
      <path d="M180 212 l26 -10 l0 34 l-26 10z" className="fill-white stroke-sky-400" strokeWidth="2" strokeLinejoin="round" />
      <path d="M206 202 l26 10 l0 34 l-26 -10z" className="fill-sky-50 stroke-sky-400" strokeWidth="2" strokeLinejoin="round" />
      <path d="M206 202 v34" className="stroke-sky-300" strokeWidth="2" />
      <path d="M186 220 l14 -5 M186 227 l14 -5 M212 215 l14 5 M212 222 l14 5" className="stroke-sky-300" strokeWidth="2" strokeLinecap="round" />

      {/* Woman 2: standing with a tablet showing a shield */}
      <path d="M292 272 L289 322 M310 272 L313 322" strokeWidth="14" strokeLinecap="round" className="stroke-indigo-950 dark:stroke-indigo-300" />
      <ellipse cx="285" cy="326" rx="11" ry="5" className="fill-teal-700" />
      <ellipse cx="318" cy="326" rx="11" ry="5" className="fill-teal-700" />
      <rect x="280" y="138" width="44" height="74" rx="20" fill="#7c2d12" />
      <rect x="276" y="188" width="50" height="92" rx="24" className="fill-teal-500 dark:fill-teal-500" />
      <circle cx="301" cy="164" r="19" fill={SKIN_LIGHT} />
      <path d="M282 160c2-16 12-24 22-23 11 1 18 9 17 22-8-7-22-9-39 1z" fill="#7c2d12" />
      <circle cx="297" cy="165" r="1.8" fill="#1f1b2e" /><circle cx="307" cy="165" r="1.8" fill="#1f1b2e" /><path d="M298 172 q4 3.5 8 0" fill="none" stroke="#1f1b2e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M322 204 L338 236" stroke={SKIN_LIGHT} strokeWidth="11" strokeLinecap="round" />
      <rect x="326" y="208" width="44" height="58" rx="8" fill={INK} transform="rotate(8 348 237)" />
      <rect x="331" y="214" width="34" height="46" rx="5" className="fill-sky-100" transform="rotate(8 348 237)" />
      <path d="M349 226l9 3.5v6c0 5.5-3.5 9-9 11-5.5-2-9-5.5-9-11v-6z" className="fill-pink-500" transform="rotate(8 348 237)" />

      {/* Woman 3: in a hijab, pointing up at the "got it" card */}
      <path d="M422 276 L420 322 M440 276 L443 322" strokeWidth="14" strokeLinecap="round" className="stroke-indigo-950 dark:stroke-indigo-300" />
      <ellipse cx="416" cy="326" rx="11" ry="5" className="fill-violet-800" />
      <ellipse cx="448" cy="326" rx="11" ry="5" className="fill-violet-800" />
      <rect x="406" y="194" width="52" height="88" rx="24" className="fill-amber-400 dark:fill-amber-400" />
      <path d="M408 168a24 24 0 0 1 48 0v30c0 6-10 12-24 12s-24-6-24-12z" className="fill-violet-500 dark:fill-violet-400" />
      <ellipse cx="432" cy="171" rx="13" ry="15" fill={SKIN_MID} />
      <circle cx="427" cy="169" r="1.8" fill="#1f1b2e" /><circle cx="437" cy="169" r="1.8" fill="#1f1b2e" /><path d="M428 176 q4 3.5 8 0" fill="none" stroke="#1f1b2e" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M454 214 L474 160" className="stroke-amber-400" strokeWidth="12" strokeLinecap="round" />
      <circle cx="476" cy="154" r="7" fill={SKIN_MID} />
    </svg>
  );
}
