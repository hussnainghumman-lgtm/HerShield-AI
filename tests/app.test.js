import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ROLE_INSTRUCTIONS, sanitizeHistory } from "../lib/aiChatUtils.js";
import { buildFictionalUsers } from "../scripts/seedFictionalUsers.js";
import {
  SAFETY_RESOURCES,
  EDUCATION_MODULES,
  WOMENS_HEALTH_TOPICS,
  EMERGENCY_REFERENCE_NUMBERS,
} from "../frontend/src/data/mockData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function collectFiles(dir, exts) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === "dist") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(full, exts));
    } else if (exts.some((ext) => entry.name.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

test("Safety Resources data includes 9 complete guides including self-defence", () => {
  assert.equal(SAFETY_RESOURCES.length, 9);
  const ids = new Set(SAFETY_RESOURCES.map((item) => item.id));
  assert.equal(ids.size, SAFETY_RESOURCES.length);

  for (const item of SAFETY_RESOURCES) {
    assert.ok(item.title && item.title.trim().length > 0);
    assert.ok(item.summary && item.summary.trim().length > 0);
    assert.ok(Array.isArray(item.checklist) && item.checklist.length >= 4);
  }

  assert.ok(
    SAFETY_RESOURCES.some((r) => r.id === "res-9" && /self-defence/i.test(r.title))
  );
});

test("Education Modules data includes 8 complete modules including self-defence and women's rights", () => {
  assert.equal(EDUCATION_MODULES.length, 8);
  const ids = new Set(EDUCATION_MODULES.map((m) => m.id));
  assert.equal(ids.size, EDUCATION_MODULES.length);

  for (const mod of EDUCATION_MODULES) {
    assert.ok(mod.title && mod.duration && mod.level);
    assert.ok(Array.isArray(mod.keyTakeaways) && mod.keyTakeaways.length >= 3);
    assert.ok(mod.scenarioTip && mod.scenarioTip.trim().length > 0);
  }

  assert.ok(
    EDUCATION_MODULES.some((m) => m.id === "edu-7" && /self-defence/i.test(m.title))
  );
  assert.ok(
    EDUCATION_MODULES.some((m) => m.id === "edu-8" && /women's rights/i.test(m.title))
  );
});

test("Women's Health Hub & Emergency Reference Numbers are complete", () => {
  assert.equal(WOMENS_HEALTH_TOPICS.length, 6);
  for (const topic of WOMENS_HEALTH_TOPICS) {
    assert.ok(topic.title && topic.summary);
    assert.ok(Array.isArray(topic.questionsForDoctor) && topic.questionsForDoctor.length >= 3);
  }

  const numbersText = EMERGENCY_REFERENCE_NUMBERS.map((n) => n.emergency).join(" ");
  assert.match(numbersText, /112/);
  assert.match(numbersText, /999/);
  assert.match(numbersText, /911/);
});

test("AI Chat ROLE_INSTRUCTIONS exposes all 4 roles with safety boundaries", () => {
  assert.deepEqual(Object.keys(ROLE_INSTRUCTIONS), [
    "safety",
    "privacy",
    "wellness",
    "bystander",
  ]);
  assert.match(ROLE_INSTRUCTIONS.safety.systemInstruction, /112.*911.*999/);
  assert.match(ROLE_INSTRUCTIONS.wellness.systemInstruction, /do not provide medical diagnoses/i);
});

test("sanitizeHistory filters invalid turns, normalizes roles, and starts with user", () => {
  assert.deepEqual(sanitizeHistory(null), []);
  assert.deepEqual(sanitizeHistory([{ role: "assistant", text: "Hello" }]), []);

  const cleaned = sanitizeHistory([
    { role: "assistant", text: "Leading model message should drop" },
    { role: "user", text: "   How do I plan a safe commute?  " },
    { role: "assistant", text: "Share your route with a trusted contact." },
    { role: "system", text: "Should be ignored" },
    { role: "user", text: "   " },
  ]);

  assert.equal(cleaned.length, 2);
  assert.equal(cleaned[0].role, "user");
  assert.equal(cleaned[0].parts[0].text, "How do I plan a safe commute?");
  assert.equal(cleaned[1].role, "model");
});

test("Security & Data-Leakage Guard: no GEMINI_API_KEY or unsafe DOM sinks in client code", () => {
  const clientFiles = collectFiles(path.join(ROOT, "frontend/src"), [".js", ".jsx", ".ts", ".tsx"]);
  assert.ok(clientFiles.length > 0);

  for (const file of clientFiles) {
    const content = fs.readFileSync(file, "utf8");
    assert.equal(
      /GEMINI_API_KEY/.test(content),
      false,
      `Secret reference GEMINI_API_KEY must not appear in ${file}`
    );
    assert.equal(
      /dangerouslySetInnerHTML|\.innerHTML\s*=|\beval\s*\(|new Function\s*\(/.test(content),
      false,
      `Unsafe DOM/code evaluation pattern found in ${file}`
    );
  }
});

test("Repository hygiene: .gitignore excludes secrets and .env is not committed", () => {
  const gitignore = fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8");
  assert.match(gitignore, /^\.env$/m);
  assert.match(gitignore, /^\.env\.\*$/m);
  assert.equal(fs.existsSync(path.join(ROOT, ".env")), false);
});

test("Fictional user seed builder produces 100 unique schema-valid users & contacts", () => {
  const users = buildFictionalUsers(100);
  assert.equal(users.length, 100);
  const uids = new Set(users.map((u) => u.uid));
  const emails = new Set(users.map((u) => u.email));
  assert.equal(uids.size, 100);
  assert.equal(emails.size, 100);

  for (const u of users) {
    assert.ok(u.name.length >= 3 && u.email.endsWith("@example.test"));
    assert.ok(["Safe", "Needs Check-In (Demo)"].includes(u.safetyStatus));
    assert.equal(u.contacts.length, 2);
    assert.equal(u.contacts.filter((c) => c.isPrimary).length, 1);
    for (const c of u.contacts) {
      assert.ok(c.name.length >= 1 && c.name.length <= 100);
      assert.ok(c.relationship.length >= 1 && c.relationship.length <= 100);
      assert.ok(c.phoneNote.length <= 50 && c.email.length <= 150);
    }
  }
});
