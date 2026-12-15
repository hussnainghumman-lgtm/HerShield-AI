import React, { useState } from "react";

// Small, safe Markdown renderer for assistant replies.
// Builds React elements directly and never injects raw HTML, so model output cannot add markup or scripts.
// Supports: paragraphs, line breaks, # headings, - / * bullets, 1. numbered lists, > quotes,
// **bold**, *italic*, `code`, [links](https://...) and tap-to-call emergency numbers.

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildInlinePattern(callableNumbers) {
  const parts = [
    "(`[^`\\n]+`)", // 1 inline code
    "(\\*\\*[^*\\n]+\\*\\*)", // 2 bold
    "(\\[[^\\]\\n]+\\]\\(https?:\\/\\/[^\\s)]+\\))", // 3 link
    "(\\*(?!\\s)[^*\\n]+?\\*)", // 4 italic
  ];
  const numbers = (callableNumbers || [])
    .filter((n) => typeof n === "string" && /^[\d ]{2,}$/.test(n))
    .sort((a, b) => b.length - a.length)
    .map((n) => escapeRegExp(n).replace(/ /g, "\\s?"));
  if (numbers.length) {
    // 5 = preceding char, 6 = number (no lookbehind for older Safari)
    parts.push(`(^|[^\\d+\\-])(${numbers.join("|")})(?!\\d)`);
  }
  return new RegExp(parts.join("|"), "g");
}

function renderInline(text, pattern, keyPrefix) {
  const nodes = [];
  let lastIndex = 0;
  let match;
  pattern.lastIndex = 0;
  let i = 0;
  while ((match = pattern.exec(text)) !== null) {
    const [full, code, bold, link, italic, numPrefix, number] = match;
    let start = match.index;
    if (number !== undefined) start += (numPrefix || "").length;
    if (start > lastIndex) nodes.push(text.slice(lastIndex, start));
    const key = `${keyPrefix}-${i++}`;

    if (code) {
      nodes.push(
        <code
          key={key}
          className="px-1 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-[0.85em] font-mono"
        >
          {code.slice(1, -1)}
        </code>
      );
    } else if (bold) {
      nodes.push(
        <strong key={key} className="font-semibold text-navy-950 dark:text-white">
          {renderInline(bold.slice(2, -2), pattern, key)}
        </strong>
      );
    } else if (link) {
      const linkMatch = link.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
      nodes.push(
        <a
          key={key}
          href={linkMatch?.[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-brand-700 dark:text-brand-300 underline underline-offset-2 hover:text-brand-800"
        >
          {linkMatch?.[1]}
        </a>
      );
    } else if (italic) {
      nodes.push(<em key={key}>{italic.slice(1, -1)}</em>);
    } else if (number !== undefined) {
      nodes.push(
        <a
          key={key}
          href={`tel:${number.replace(/\s/g, "")}`}
          className="font-semibold text-red-700 dark:text-red-300 underline decoration-red-300 underline-offset-2"
        >
          {number}
        </a>
      );
    } else {
      nodes.push(full);
    }
    lastIndex = match.index + full.length;
    // Recursion (bold) reuses the same RegExp, so restore our position; also guard zero-length matches.
    pattern.lastIndex = full.length === 0 ? lastIndex + 1 : lastIndex;
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function parseBlocks(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) blocks.push({ type: "p", lines: paragraph });
    paragraph = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const rawLine of lines) {
    const line = rawLine.replace(/\s+$/, "");
    if (!line.trim()) {
      flushParagraph();
      flushList();
      continue;
    }

    const heading = line.match(/^\s*#{1,6}\s+(.*)$/);
    const bullet = line.match(/^(\s*)[-*•]\s+(.*)$/);
    const numbered = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
    const quote = line.match(/^\s*>\s?(.*)$/);
    const rule = /^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line);

    if (rule) {
      flushParagraph();
      flushList();
      continue;
    }
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h", text: heading[1] });
      continue;
    }
    if (bullet || numbered) {
      flushParagraph();
      const type = bullet ? "ul" : "ol";
      const indent = (bullet ? bullet[1] : numbered[1]).length;
      const itemText = bullet ? bullet[2] : numbered[3];
      if (!list || list.type !== type) {
        flushList();
        list = { type, start: numbered ? Number(numbered[2]) : 1, items: [] };
      }
      const task = itemText.match(/^\[( |x|X)\]\s+(.*)$/);
      list.items.push(
        task
          ? { text: task[2], nested: indent >= 2, task: true, done: task[1] !== " " }
          : { text: itemText, nested: indent >= 2 }
      );
      continue;
    }
    if (quote) {
      flushParagraph();
      flushList();
      blocks.push({ type: "quote", text: quote[1] });
      continue;
    }
    // A plain line right after a list item continues that item (common in model output)
    if (list && /^\s{2,}/.test(rawLine)) {
      const last = list.items[list.items.length - 1];
      last.text = `${last.text} ${line.trim()}`;
      continue;
    }
    flushList();
    paragraph.push(line.trim());
  }
  flushParagraph();
  flushList();
  return blocks;
}

// "- [ ] step" lists become a checklist card the user can tick off, with a progress bar.
// Ticks are reported with the item's position among ALL list items in the reply (`offset + i`),
// which matches extractChecklistItems(), so saving a checklist keeps what was ticked.
function TaskList({ items, pattern, keyPrefix, offset = 0, checks, onCheck }) {
  const [localChecks, setLocalChecks] = useState({});
  const source = onCheck ? checks || {} : localChecks;
  const isDone = (i) => {
    const key = offset + i;
    return Object.prototype.hasOwnProperty.call(source, key) ? Boolean(source[key]) : Boolean(items[i].done);
  };
  const toggle = (i) => {
    const key = offset + i;
    const next = !isDone(i);
    if (onCheck) onCheck(key, next);
    else setLocalChecks((prev) => ({ ...prev, [key]: next }));
  };
  const doneCount = items.filter((_, i) => isDone(i)).length;
  const percent = Math.round((doneCount / items.length) * 100);

  return (
    <div className="rounded-2xl border border-brand-100 dark:border-white/10 bg-brand-50/40 dark:bg-white/5 overflow-hidden">
      <div className="flex items-center gap-3 px-3.5 pt-3 pb-2">
        <div
          className="flex-1 h-1.5 rounded-full bg-brand-100 dark:bg-white/10 overflow-hidden"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={items.length}
          aria-valuenow={doneCount}
        >
          <div
            className="h-full rounded-full bg-brand-600 dark:bg-brand-400 transition-all duration-300"
            style={{ width: `${percent}%` }}
          />
        </div>
        <span className="text-[11px] font-semibold tabular-nums text-brand-700 dark:text-brand-300">
          {doneCount}/{items.length}
        </span>
      </div>
      <ul className="px-1.5 pb-1.5 space-y-0.5" dir="auto">
        {items.map((item, i) => (
          <li key={`${keyPrefix}-${i}`}>
            <label className="flex items-start gap-2.5 px-2 py-1.5 rounded-xl cursor-pointer hover:bg-white/70 dark:hover:bg-white/5 transition">
              <input
                type="checkbox"
                checked={isDone(i)}
                onChange={() => toggle(i)}
                className="mt-1 w-4 h-4 shrink-0 accent-brand-600 cursor-pointer"
              />
              <span className={`transition ${isDone(i) ? "line-through text-slate-400 dark:text-slate-500" : ""}`}>
                {renderInline(item.text, pattern, `${keyPrefix}-${i}`)}
              </span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ChatMarkdown({
  text,
  callableNumbers = [],
  asChecklist = false,
  checks,
  onCheck,
}) {
  const pattern = buildInlinePattern(callableNumbers);
  const blocks = parseBlocks(typeof text === "string" ? text : "");
  // Position of each list's first item among all list items in the reply
  const listOffsets = [];
  let listItemCount = 0;
  blocks.forEach((block, i) => {
    listOffsets[i] = listItemCount;
    if (block.items) listItemCount += block.items.length;
  });

  return (
    <div className="space-y-2.5 break-words">
      {blocks.map((block, bi) => {
        const key = `b${bi}`;
        if (block.type === "h") {
          return (
            <p key={key} dir="auto" className="font-semibold text-navy-950 dark:text-white pt-1">
              {renderInline(block.text, pattern, key)}
            </p>
          );
        }
        if (block.type === "quote") {
          return (
            <p
              key={key}
              dir="auto"
              className="border-s-2 border-brand-300 dark:border-brand-500/60 ps-3 text-slate-600 dark:text-slate-300"
            >
              {renderInline(block.text, pattern, key)}
            </p>
          );
        }
        // Task syntax ("- [ ]") always, and any list when the user asked for a checklist
        if (block.items?.length && (asChecklist || block.items.every((item) => item.task))) {
          return (
            <TaskList
              key={key}
              items={block.items}
              pattern={pattern}
              keyPrefix={key}
              offset={listOffsets[bi]}
              checks={checks}
              onCheck={onCheck}
            />
          );
        }
        if (block.type === "ul" || block.type === "ol") {
          const ListTag = block.type === "ul" ? "ul" : "ol";
          return (
            <ListTag
              key={key}
              dir="auto"
              start={block.type === "ol" ? block.start : undefined}
              className={`space-y-1.5 ps-5 ${
                block.type === "ul" ? "list-disc" : "list-decimal"
              } marker:text-brand-500 dark:marker:text-brand-300`}
            >
              {block.items.map((item, ii) => (
                <li key={`${key}-${ii}`} className={item.nested ? "ms-4" : undefined}>
                  {renderInline(item.text, pattern, `${key}-${ii}`)}
                </li>
              ))}
            </ListTag>
          );
        }
        return (
          <p key={key} dir="auto">
            {block.lines.map((line, li) => (
              <React.Fragment key={`${key}-${li}`}>
                {li > 0 && <br />}
                {renderInline(line, pattern, `${key}-${li}`)}
              </React.Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
