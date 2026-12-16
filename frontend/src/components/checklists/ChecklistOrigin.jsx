import React from "react";

// Where a saved checklist came from, so one shared list stays easy to read.
export function checklistOrigin(checklist) {
  if (checklist?.origin) return checklist.origin;
  const source = String(checklist?.source || "");
  if (source.startsWith("res-")) return "safety";
  if (source.startsWith("health-")) return "health";
  return "assistant";
}

const STYLES = {
  safety: "bg-teal-50 text-teal-800 dark:bg-teal-500/15 dark:text-teal-200",
  health: "bg-pink-50 text-pink-800 dark:bg-pink-500/15 dark:text-pink-200",
  assistant: "bg-brand-50 text-brand-800 dark:bg-brand-500/15 dark:text-brand-200",
};
const DOTS = { safety: "bg-teal-500", health: "bg-pink-500", assistant: "bg-brand-500" };

export default function ChecklistOrigin({ checklist, t, className = "" }) {
  const origin = checklistOrigin(checklist);
  const label =
    origin === "safety"
      ? t?.originSafety || "Safety"
      : origin === "health"
        ? t?.originHealth || "Health"
        : t?.originAssistant || "AI assistant";
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STYLES[origin]} ${className}`}>
      <span aria-hidden="true" className={`w-1.5 h-1.5 rounded-full ${DOTS[origin]}`} />
      {label}
    </span>
  );
}
