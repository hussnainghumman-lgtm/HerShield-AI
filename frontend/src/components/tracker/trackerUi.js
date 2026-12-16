// Small shared helpers for the symptom tracker UI.

export const MOOD_EMOJI = {
  Steady: "🙂",
  Calm: "😌",
  Tired: "😴",
  Anxious: "😟",
  Low: "😔",
  Irritable: "😠",
  Energized: "⚡",
};

// Local calendar date as YYYY-MM-DD (not UTC, so late evenings stay "today").
export function isoDate(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  return isoDate(new Date(y, m - 1, d + days));
}

export function daysBetween(a, b) {
  const [y1, m1, d1] = a.split("-").map(Number);
  const [y2, m2, d2] = b.split("-").map(Number);
  return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
}

export function formatDay(iso, language, opts = { weekday: "short", day: "numeric", month: "short" }) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  try {
    return new Date(y, m - 1, d).toLocaleDateString(language || undefined, opts);
  } catch {
    return iso;
  }
}

const has = (v) => v !== null && v !== undefined && v !== "";

// Colour for a 0–max severity value (green → amber → red).
export function levelColor(value, max = 10) {
  if (!has(value)) return "bg-slate-200 dark:bg-white/10 text-slate-500";
  const r = Number(value) / max;
  if (r === 0) return "bg-emerald-500 text-white";
  if (r <= 0.3) return "bg-lime-500 text-white";
  if (r <= 0.6) return "bg-amber-500 text-white";
  return "bg-rose-600 text-white";
}

export function levelWord(value, max, t) {
  if (!has(value)) return t?.pcosUnrecorded || "Not logged";
  const r = Number(value) / max;
  if (r === 0) return t?.trLevelNone || "None";
  if (r <= 0.3) return t?.trLevelMild || "Mild";
  if (r <= 0.6) return t?.trLevelModerate || "Moderate";
  return t?.trLevelSevere || "Severe";
}

export const FLOW_LEVEL = { None: 0, Spotting: 1, Light: 2, Medium: 3, Heavy: 4 };
export const FLOW_FILL = [
  "bg-slate-100 dark:bg-white/5",
  "bg-pink-200 dark:bg-pink-500/30",
  "bg-pink-300 dark:bg-pink-500/50",
  "bg-pink-500 dark:bg-pink-500/75",
  "bg-rose-600 dark:bg-rose-500",
];

export { has };
