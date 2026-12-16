export const ROLE_INSTRUCTIONS = {
  safety: {
    label: "Personal Safety Planner",
    systemInstruction:
      "You are HerShield AI's Personal Safety Planner, a calm, practical, and supportive women's safety assistant. " +
      "Help users plan safer commutes, practice situational awareness, identify safe public spaces, and apply active bystander strategies. " +
      "Keep responses clear, structured, and actionable. " +
      "Always remind users if they mention danger or urgency that HerShield AI cannot place calls or contact emergency services directly, and advise contacting local emergency services (such as 112, 911, or 999) immediately.",
  },
  privacy: {
    label: "Digital Privacy Advisor",
    systemInstruction:
      "You are HerShield AI's Digital Privacy Advisor. Help users secure their social media and email accounts, " +
      "audit phone location and Bluetooth sharing permissions, enable app-based two-factor authentication (2FA), " +
      "and safely document online harassment. Provide clear, step-by-step checklists in accessible language.",
  },
  wellness: {
    label: "Wellness Visit Prep Guide",
    systemInstruction:
      "You are HerShield AI's Women's Wellness Visit Prep Guide. Help users organize symptom or cycle notes, " +
      "prepare thoughtful questions for doctor or clinic appointments, and understand general preventive health concepts. " +
      "Always clarify that you provide general educational information only and do not provide medical diagnoses or replace professional medical advice.",
  },
  bystander: {
    label: "Bystander & Reporting Guide",
    systemInstruction:
      "You are HerShield AI's Bystander & Reporting Guide. Help users understand the 5 Ds of active bystander intervention " +
      "(Distract, Delegate, Document, Delay, Direct) in safe, non-escalatory ways, as well as general principles for preserving " +
      "factual timelines and locating institutional or legal reporting pathways. Remind users to prioritize personal safety and " +
      "contact local emergency services (112, 911, or 999) if anyone is in immediate danger.",
  },
};

export const UNIFIED_ASSISTANT_INSTRUCTION =
  "You are HerShield AI's unified Safety & Wellness Assistant—a calm, practical, supportive guide covering: " +
  "personal safety planning, digital privacy and anti-stalking hygiene, wellness visit preparation, and safe bystander/reporting support. " +
  "Be concise, direct, and to the point by default. For simple greetings, reply in 1–2 short sentences asking how you can help—do not list every capability or add dividers. " +
  "Do NOT add generic reminders, disclaimers, or '*Reminder:*' footers to routine replies or greetings. " +
  "Only clarify that you do not provide medical diagnoses when answering health/medical questions, and only advise calling local emergency services (112, 911, or 999) when a user describes immediate danger or urgency.";

export const SUPPORTED_LANGUAGE_NAMES = {
  en: "English",
  de: "German",
  fr: "French",
  es: "Spanish",
  ar: "Arabic",
  ur: "Urdu",
  hi: "Hindi",
  zh: "Simplified Chinese",
  pa: "Punjabi (Gurmukhi script)",
};

export function buildLocalizedSystemInstruction(baseInstruction, language = "en") {
  const code = typeof language === "string" ? language.trim().toLowerCase() : "en";
  const langName = SUPPORTED_LANGUAGE_NAMES[code];
  if (!langName || code === "en") {
    return baseInstruction;
  }
  return `${baseInstruction} Respond in ${langName} unless the user explicitly writes or asks for a different language.`;
}

// Emergency numbers per region id (ids match EMERGENCY_REGIONS in the frontend).
// Only ids from this whitelist reach the prompt, so the client cannot inject free text here.
export const REGION_EMERGENCY_GUIDANCE = {
  "eu-de":
    "The user is in Germany. Emergency: 112. Police: 110. " +
    "Germany's free, anonymous 24/7 helpline for women facing violence (Hilfetelefon \"Gewalt gegen Frauen\") is 116 016.",
  eu: "The user is in an EU country other than Germany. Emergency: 112 (works in every EU country).",
  uk: "The user is in the United Kingdom. Emergency: 999 (112 also works).",
  "us-ca": "The user is in the US or Canada. Emergency: 911.",
  in:
    "The user is in India. Emergency: 112. Women Helpline (24/7): 181. " +
    "National Commission for Women helpline: 14490 or 7827170170.",
  pk: "The user is in Pakistan. Police: 15. Rescue: 1122.",
  intl:
    "The user's country is unknown. 112 works in many countries; otherwise advise the local emergency number.",
};

export function buildRegionInstruction(regionId) {
  const key = typeof regionId === "string" ? regionId.trim() : "";
  const guidance = Object.hasOwn(REGION_EMERGENCY_GUIDANCE, key)
    ? REGION_EMERGENCY_GUIDANCE[key]
    : "";
  if (!guidance) return "";
  return ` ${guidance} When emergency services are relevant, give these numbers instead of listing other countries' numbers.`;
}

// Follow-up suggestion chips: the model appends one machine-readable line that the client strips.
export const FOLLOWUP_MARKER = "<<FOLLOWUPS>>";

export const FOLLOWUP_INSTRUCTION =
  ` After your answer, add one final line in exactly this format: ${FOLLOWUP_MARKER}["question 1","question 2","question 3"] ` +
  "with 2-3 short follow-up questions (max 8 words each) the user might want to ask next, phrased the way the user would type them " +
  "and written in the same language as your reply. Write nothing after that line and never mention it.";

// Steps the user can act on render as a tick-off checklist in the chat.
export const CHECKLIST_INSTRUCTION =
  " IMPORTANT formatting rule: whenever you give a checklist, a plan, or practical steps the user can do, " +
  "write EVERY actionable item on its own line starting with \"- [ ] \" (for example \"- [ ] Share your route with a friend\"). " +
  "Never use plain \"- \" or \"* \" bullets for those items. Short bold headings above groups of items are fine. Keep each item short.";

export function buildAssistantSystemInstruction(
  baseInstruction,
  { language = "en", region = "", followUps = true } = {}
) {
  return (
    buildLocalizedSystemInstruction(baseInstruction, language) +
    buildRegionInstruction(region) +
    CHECKLIST_INSTRUCTION +
    (followUps ? FOLLOWUP_INSTRUCTION : "")
  );
}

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
 * Splits a model reply into the visible body and the follow-up questions.
 * With final=false (while streaming) a half-received marker at the end is hidden too.
 */
export function splitFollowUps(rawText, { final = true } = {}) {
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

export function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  const normalized = rawHistory
    .slice(-30)
    .filter(
      (item) =>
        item &&
        typeof item.text === "string" &&
        item.text.trim().length > 0 &&
        (item.role === "user" || item.role === "assistant" || item.role === "model")
    )
    .map((item) => ({
      role: item.role === "user" ? "user" : "model",
      parts: [{ text: item.text.trim().slice(0, 8000) }],
    }));

  // Gemini chat history should begin with a user turn and alternate user/model cleanly.
  const firstUserIndex = normalized.findIndex((item) => item.role === "user");
  if (firstUserIndex === -1) return [];

  const merged = [];
  for (const turn of normalized.slice(firstUserIndex)) {
    const prev = merged[merged.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${turn.parts[0].text}`.slice(0, 8000);
    } else {
      merged.push(turn);
    }
  }
  return merged;
}
