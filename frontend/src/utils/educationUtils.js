// Education page helpers: topics, lesson steps and saved progress.
// Kept free of React so they can be unit tested.
import { EDUCATION_QUIZZES } from "../data/educationQuizzes.js";

export const EDU_PROGRESS_KEY = "hershield_edu_completed";
export const EDU_STEPS_KEY = "hershield_edu_steps";

export const EDU_TOPICS = ["everyday", "online", "support", "rights"];

// Which topic group (and so which colour) each lesson belongs to.
const TOPIC_BY_ID = {
  "edu-1": "everyday",
  "edu-7": "everyday",
  "edu-2": "online",
  "edu-6": "online",
  "edu-3": "support",
  "edu-5": "support",
  "edu-4": "rights",
  "edu-8": "rights",
};

export function topicForModule(id) {
  return TOPIC_BY_ID[id] || "everyday";
}

export function filterModulesByTopic(modules, topic) {
  if (!topic || topic === "all") return modules;
  return modules.filter((m) => topicForModule(m.id) === topic);
}

// A lesson's steps: one per key takeaway, then the practice tip.
export function lessonSteps(mod) {
  if (!mod) return [];
  const steps = (mod.keyTakeaways || []).map((text) => ({ kind: "point", text }));
  if (mod.scenarioTip) steps.push({ kind: "practice", text: mod.scenarioTip });
  return steps;
}

export function quizForModule(mod) {
  if (!mod) return null;
  return mod.quiz || EDUCATION_QUIZZES[mod.id] || null;
}

// Long titles such as "Self-Defence Basics: Awareness, De-escalation & Escape"
// read better on cards without the part after the colon.
export function shortLessonTitle(title = "") {
  const cut = String(title).split(/[:：]/)[0].trim();
  return cut || String(title);
}

// Percent through a lesson, from the furthest step reached.
// Only a finished lesson reaches 100.
export function lessonPercent({ completed, furthestStep, totalSteps }) {
  if (completed) return 100;
  if (furthestStep == null || furthestStep < 0 || !totalSteps) return 0;
  return Math.min(95, Math.round(((furthestStep + 1) / totalSteps) * 100));
}

export function lessonStatus(percent) {
  if (percent >= 100) return "done";
  if (percent > 0) return "progress";
  return "new";
}

// The lesson to suggest next: the first one started but not finished,
// otherwise the first one not finished yet.
export function nextLessonToContinue(modules, completedIds = [], steps = {}) {
  const started = modules.find(
    (m) => !completedIds.includes(m.id) && steps[m.id] != null
  );
  if (started) return started;
  return modules.find((m) => !completedIds.includes(m.id)) || null;
}

export function fillTemplate(template = "", values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    values[key] != null ? String(values[key]) : match
  );
}

export function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}
