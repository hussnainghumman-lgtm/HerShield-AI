// Download / print helpers for saved checklists. Pure functions (no DOM) so they can be tested.

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Items grouped under their headings, in order: [{ section, items: [{ text, done }] }] */
export function groupChecklistItems(checklist) {
  const groups = [];
  for (const item of Array.isArray(checklist?.items) ? checklist.items : []) {
    const section = item.section || "";
    const last = groups[groups.length - 1];
    if (last && last.section === section) last.items.push(item);
    else groups.push({ section, items: [item] });
  }
  return groups;
}

/** Plain-text checklist that opens anywhere (Notes, phone, email). */
export function checklistToText(checklist) {
  const lines = [checklist?.title || "Checklist", ""];
  for (const group of groupChecklistItems(checklist)) {
    if (group.section) lines.push(group.section.toUpperCase());
    for (const item of group.items) lines.push(`${item.done ? "[x]" : "[ ]"} ${item.text}`);
    lines.push("");
  }
  return lines.join("\n").trimEnd() + "\n";
}

/** A safe file name from the title, e.g. "Travel checklist" -> "travel-checklist.txt". */
export function checklistFileName(checklist, extension = "txt") {
  const slug = String(checklist?.title || "checklist")
    .normalize("NFKD")
    .replace(/\p{M}+/gu, "") // ö -> o
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase()
    .slice(0, 60);
  return `${slug || "checklist"}.${extension}`;
}

/** A clean printable page (also "Save as PDF" from the print dialog). All text is escaped. */
export function checklistToPrintHtml(checklist, { lang = "en", dir = "ltr", footer = "" } = {}) {
  const sections = groupChecklistItems(checklist)
    .map((group) => {
      const heading = group.section ? `<h2>${escapeHtml(group.section)}</h2>` : "";
      const items = group.items
        .map(
          (item) =>
            `<li class="${item.done ? "done" : ""}"><span class="box">${item.done ? "&#10003;" : ""}</span><span>${escapeHtml(item.text)}</span></li>`
        )
        .join("");
      return `${heading}<ul>${items}</ul>`;
    })
    .join("");

  return `<!doctype html>
<html lang="${escapeHtml(lang)}" dir="${dir === "rtl" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(checklist?.title || "Checklist")}</title>
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; color: #111827; margin: 40px; }
  h1 { font-size: 22px; margin: 0 0 18px; }
  h2 { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: #4b5563; margin: 20px 0 8px; }
  ul { list-style: none; padding: 0; margin: 0; }
  li { display: flex; gap: 12px; align-items: flex-start; font-size: 14px; line-height: 1.45; padding: 6px 0; border-bottom: 1px solid #f1f5f9; break-inside: avoid; }
  .box { flex: none; width: 14px; height: 14px; border: 1.5px solid #374151; border-radius: 3px; font-size: 11px; line-height: 14px; text-align: center; margin-top: 2px; }
  .done span:last-child { text-decoration: line-through; color: #6b7280; }
  footer { margin-top: 28px; font-size: 11px; color: #6b7280; }
</style>
</head>
<body>
<h1>${escapeHtml(checklist?.title || "Checklist")}</h1>
${sections}
${footer ? `<footer>${escapeHtml(footer)}</footer>` : ""}
</body>
</html>`;
}
