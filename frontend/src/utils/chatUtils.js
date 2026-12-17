// Helpers for the AI assistant chat. Kept free of React so they can be unit-tested with node --test.

// Must match FOLLOWUP_MARKER in lib/aiChatUtils.js (the server asks the model to end replies with it).
export const FOLLOWUP_MARKER = "<<FOLLOWUPS>>";

function parseFollowUpList(tail) {
  const match = tail.match(/\[[\s\S]*\]/);
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[0]);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set();
    const result = [];
    for (const item of parsed) {
      if (typeof item !== "string") continue;
      const question = item.replace(/\s+/g, " ").trim();
      const key = question.toLowerCase();
      if (question.length < 2 || question.length > 120 || seen.has(key)) continue;
      seen.add(key);
      result.push(question);
      if (result.length === 3) break;
    }
    return result;
  } catch {
    return [];
  }
}

/**
 * Splits raw model text into the visible reply and up to three follow-up questions.
 * While streaming (final=false) a partially received marker at the very end is hidden as well,
 * so users never see "<<FOLLO" flash on screen.
 */
export function splitReplyAndFollowUps(rawText, { final = true } = {}) {
  const text = typeof rawText === "string" ? rawText : "";
  const idx = text.indexOf(FOLLOWUP_MARKER);
  if (idx === -1) {
    let body = text;
    if (!final) {
      const maxLen = Math.min(FOLLOWUP_MARKER.length - 1, body.length);
      for (let len = maxLen; len > 0; len -= 1) {
        if (FOLLOWUP_MARKER.startsWith(body.slice(-len))) {
          body = body.slice(0, -len);
          break;
        }
      }
    }
    return { body: body.trimEnd(), followUps: [] };
  }
  const body = text.slice(0, idx).replace(/`+\s*$/, "").trimEnd();
  const tail = text.slice(idx + FOLLOWUP_MARKER.length);
  return { body, followUps: parseFollowUpList(tail) };
}

// Phrases that suggest someone may be in danger right now. Deliberately focused on the present
// ("following me", "I'm in danger") so routine planning questions don't trigger the alert card.
const URGENT_PATTERNS = [
  // English
  /\b(someone|somebody|a (man|guy|person|stranger|car)|he|they|this (man|guy|person))\b.{0,40}\b(following|chasing|stalking|watching)\s+me\b(?!\s+on\s+(insta|instagram|social|twitter|x|tiktok|facebook|snapchat|online))/i,
  /\b(being|been|getting)\s+(followed|chased|stalked|attacked|assaulted|threatened|grabbed|hit|beaten|raped)\b/i,
  /\b(attack|assault|rap|beat|chok|strangl|kidnap|threaten)(e|ed|ing|s)?\s+me\b/i,
  /\b(hits?|hitting)\s+me\b/i,
  /\b(i'?m|i am|im)\s+(in danger|not safe|unsafe|trapped|being followed|scared for my life)\b/i,
  /\bhelp me\s*(now|right now|asap)\b|\bplease help( me)?\s*[!.]*$/i,
  /\b(has|have|got|with)\s+a\s+(knife|gun|weapon)\b/i,
  /\b(someone|somebody|he|they)('s| is| are)?\s+(breaking|trying to break|trying to get)\s+in\b/i,
  /\b(this is|it's|it is)\s+an?\s+emergency\b|\bemergency\s*!/i,
  // German
  /\bverfolgt\s+mich\b|\b(werde|wurde|bin)\s+(verfolgt|angegriffen|bedroht)\b|\bvergewaltig/i,
  /\b(greift|griff)\s+mich\s+an\b|\bbedroht\s+mich\b|\b(schlägt|schlug)\s+mich\b/i,
  /\bich\s+bin\s+in\s+gefahr\b|\b(das ist ein|es ist ein)\s+notfall\b|\bnotfall\s*!|\bhilfe\s*!/i,
  // French
  /\b(me\s+suit|me\s+poursuit)\b|\bje\s+suis\s+en\s+danger\b|\bau\s+secours\b|\bon\s+m'agresse\b/i,
  // Spanish
  /\bme\s+(está\s+)?(sigue|siguiendo|persigue|persiguiendo)\b|\bestoy\s+en\s+peligro\b|\bauxilio\b|\bme\s+(atacan|atacó|agredi)/i,
  // Arabic
  /يلاحقني|يتبعني|في خطر|النجدة|ساعدوني|يهاجمني/,
  // Urdu
  /پیچھا کر رہا|خطرے میں|بچاؤ|مجھ پر حملہ/,
  // Hindi
  /पीछा कर रहा|खतरे में|बचाओ|मुझ पर हमला/,
  // Chinese
  /跟踪我|有人跟着我|我有危险|我很危险|救命|袭击我/,
  // Punjabi (Gurmukhi)
  /ਪਿੱਛਾ ਕਰ ਰਿਹਾ|ਮੇਰੇ ਪਿੱਛੇ|ਖ਼ਤਰੇ ਵਿੱਚ|ਖਤਰੇ ਵਿੱਚ|ਬਚਾਓ|ਮਦਦ ਕਰੋ|ਮੇਰੇ 'ਤੇ ਹਮਲਾ/,
];

export function detectUrgentMessage(text) {
  if (typeof text !== "string" || !text.trim()) return false;
  return URGENT_PATTERNS.some((pattern) => pattern.test(text));
}

/** Unique dialable numbers for a region entry from EMERGENCY_REGIONS, e.g. ["112", "110"]. */
export function getRegionNumbers(region) {
  if (!region) return [];
  const numbers = [];
  for (const source of [region.emergency, region.police]) {
    if (typeof source !== "string") continue;
    for (const part of source.split(/[^0-9]+/)) {
      if (part.length >= 2 && !numbers.includes(part)) numbers.push(part);
    }
  }
  return numbers;
}

/** Only user/assistant turns with text go to the server as history. */
export function toChatHistory(messages) {
  if (!Array.isArray(messages)) return [];
  return messages
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.text === "string" &&
        m.text.trim()
    )
    .map((m) => ({ role: m.role, text: m.text }));
}

// The floating chat is not shown on the full assistant page, on the Quick Exit decoy page
// (must match QUICK_EXIT_PATH in ChatContext), or on the Live Walk tracking page, which is
// opened by friends/family rather than by the app's user.
export function isChatWidgetHidden(pathname) {
  if (typeof pathname !== "string") return false;
  return (
    pathname === "/assistant" ||
    pathname === "/focus-notes" ||
    pathname === "/track" ||
    pathname.startsWith("/track/")
  );
}

// ---- Checklists -------------------------------------------------------------

// The model doesn't always use "- [ ]" task syntax, so when the user clearly asked for a
// checklist, plan or steps, the chat turns that reply's lists into tick-off checklists itself.
const CHECKLIST_REQUEST =
  /\b(check\s?-?lists?|to-?dos?|steps?|plan|checkliste|liste|schritte|étapes|lista|pasos)\b|قائمة|خطوات|چیک لسٹ|فہرست|چेकलिस्ट|चेकलिस्ट|सूची|清单|步骤|ਚੈੱਕਲਿਸਟ|ਸੂਚੀ|ਕਦਮ|ਯੋਜਨਾ/i;

export function wantsChecklist(text) {
  return typeof text === "string" && CHECKLIST_REQUEST.test(text);
}

export function stripInlineMarkdown(text) {
  return String(text || "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|__|`/g, "")
    .replace(/(^|\s)\*(\S[^*]*?)\*(?=\s|$|[.,;:!?])/g, "$1$2")
    .replace(/\s+/g, " ")
    .trim();
}

/** Every list item in a reply, with the heading it sits under: [{ text, done, section }]. */
export function extractChecklistItems(markdown) {
  if (typeof markdown !== "string") return [];
  const items = [];
  let section = "";
  for (const rawLine of markdown.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trimEnd();
    if (!line.trim()) continue;
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(?:\[( |x|X)\]\s+)?(.+)$/);
    if (item) {
      const text = stripInlineMarkdown(item[2]);
      if (text) items.push({ text, done: Boolean(item[1] && item[1] !== " "), section });
      continue;
    }
    const heading =
      line.match(/^\s*#{1,6}\s+(.+?)\s*:?\s*$/) ||
      line.match(/^\s*\*\*(.+?)\*\*\s*:?\s*$/) ||
      line.match(/^\s*([^.!?]{2,60}):\s*$/);
    if (heading) section = stripInlineMarkdown(heading[1]).replace(/:$/, "");
  }
  return items.slice(0, 40);
}

// Words that say *what kind of thing* was asked for, not what it is about.
const TITLE_FILLER = new Set(
  (
    "please pls can could would will you u give make create write show send tell me i im i'm need want " +
    "get a an the my some us help with do"
  ).split(" ")
);
const TITLE_KIND = /\b(check\s?-?lists?|to-?do(\s+lists?)?|lists?|plans?|steps?)\b/gi;
const TITLE_LEADING_JOINERS = new Set("for to on about when while of before during in".split(" "));

/**
 * A short title for a saved checklist, from the question that produced it:
 * "can u give me a checklist for travelling alone?" -> "Travelling alone",
 * "make me a travel checklist" -> "Travel". Questions without filler are kept as they are.
 */
export function makeChecklistTitle(question) {
  const clean = stripInlineMarkdown(question).replace(/[?.!]+$/, "").trim();
  if (!clean) return "Checklist";
  let words = clean.replace(TITLE_KIND, " ").split(/\s+/).filter(Boolean);
  const hadKindWord = words.length !== clean.split(/\s+/).length;
  if (hadKindWord) {
    while (words.length && TITLE_FILLER.has(words[0].toLowerCase())) words.shift();
    while (words.length && TITLE_LEADING_JOINERS.has(words[0].toLowerCase())) words.shift();
    while (words.length && TITLE_FILLER.has(words[0].toLowerCase())) words.shift();
  }
  if (hadKindWord && !words.length) return "Checklist";
  // "make me a travel checklist" -> "Travel checklist" (one word alone reads oddly)
  if (hadKindWord && words.length === 1) words = [words[0], "checklist"];
  const core = (words.length ? words : clean.split(/\s+/)).join(" ");
  const title = core.charAt(0).toUpperCase() + core.slice(1);
  return title.length > 70 ? `${title.slice(0, 67).trimEnd()}…` : title;
}

export function checklistProgress(checklist) {
  const items = Array.isArray(checklist?.items) ? checklist.items : [];
  const done = items.filter((item) => item.done).length;
  return { done, total: items.length, percent: items.length ? Math.round((done / items.length) * 100) : 0 };
}

// ---- Starred chats ----------------------------------------------------------

// Keep saved conversations well under Firestore's 1 MB document limit.
const MAX_STORED_MESSAGES = 60;
const MAX_STORED_TEXT = 6000;

/** Recursively strips undefined values so Firestore setDoc never rejects nested fields. */
export function sanitizeFirestoreValue(value) {
  if (value === undefined) return undefined;
  if (value === null || typeof value !== "object") return value;
  if (Array.isArray(value)) {
    return value
      .map((entry) => sanitizeFirestoreValue(entry))
      .filter((entry) => entry !== undefined);
  }
  const clean = {};
  for (const [key, val] of Object.entries(value)) {
    const next = sanitizeFirestoreValue(val);
    if (next !== undefined) clean[key] = next;
  }
  return clean;
}

/** The parts of a conversation worth keeping: user/assistant turns, follow-ups and ticks. */
export function toStoredMessages(messages) {
  return (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.role === "user" || m.role === "assistant") && typeof m.text === "string" && m.text.trim())
    .slice(-MAX_STORED_MESSAGES)
    .map((m, idx) => {
      const stored = {
        id: typeof m.id === "string" && m.id ? m.id : `msg-${idx}`,
        role: m.role,
        text: m.text.slice(0, MAX_STORED_TEXT),
      };
      if (Array.isArray(m.followUps)) {
        const followUps = m.followUps.filter((q) => typeof q === "string" && q.trim()).slice(0, 3);
        if (followUps.length) stored.followUps = followUps;
      }
      if (m.checks && typeof m.checks === "object") {
        const checks = {};
        for (const [k, v] of Object.entries(m.checks)) {
          if (v !== undefined) checks[k] = Boolean(v);
        }
        if (Object.keys(checks).length) stored.checks = checks;
      }
      return stored;
    });
}
