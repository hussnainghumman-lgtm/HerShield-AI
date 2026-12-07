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
