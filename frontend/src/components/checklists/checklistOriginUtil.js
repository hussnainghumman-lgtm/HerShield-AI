// Where a saved checklist came from, so one shared list stays easy to read.
export function checklistOrigin(checklist) {
  if (checklist?.origin) return checklist.origin;
  const source = String(checklist?.source || "");
  if (source.startsWith("res-")) return "safety";
  if (source.startsWith("health-")) return "health";
  return "assistant";
}

