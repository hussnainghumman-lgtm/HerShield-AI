import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ROLE_INSTRUCTIONS, sanitizeHistory } from "../lib/aiChatUtils.js";
import { createRateLimiter } from "../lib/rateLimiter.js";
import {
  parseCoordinates,
  haversineDistanceKm,
  sortPlacesByDistance,
  createNearbyCache,
} from "../lib/nearbyPlacesUtils.js";
import { createAnalyticsDb } from "../lib/analyticsDb.js";
import { fetchWalkingRoute } from "../lib/routeUtils.js";
import { createLiveLocationStore } from "../lib/liveLocationStore.js";
import { buildFictionalUsers } from "../scripts/seedFictionalUsers.js";
import {
  SAFETY_RESOURCES,
  EDUCATION_MODULES,
  WOMENS_HEALTH_TOPICS,
  EMERGENCY_REFERENCE_NUMBERS,
  EMERGENCY_REGIONS,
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

test("createRateLimiter enforces sliding window limits and resets cleanly", () => {
  const limiter = createRateLimiter({ windowMs: 10_000, maxRequests: 2 });
  const t0 = 1_000_000;

  assert.deepEqual(limiter("1.2.3.4", t0), {
    allowed: true,
    remaining: 1,
    retryAfterSec: 0,
  });
  assert.deepEqual(limiter("1.2.3.4", t0 + 1000), {
    allowed: true,
    remaining: 0,
    retryAfterSec: 0,
  });

  const blocked = limiter("1.2.3.4", t0 + 2000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.equal(blocked.retryAfterSec, 8);

  // Separate client IP remains allowed
  assert.equal(limiter("5.6.7.8", t0 + 2000).allowed, true);

  // Original client allowed again once oldest timestamp leaves windowMs
  assert.equal(limiter("1.2.3.4", t0 + 10_001).allowed, true);
});

test("parseCoordinates validates numeric latitude and longitude bounds", () => {
  assert.deepEqual(parseCoordinates("52.52", "13.405"), { lat: 52.52, lng: 13.405 });
  assert.equal(parseCoordinates("91", "13.4"), null);
  assert.equal(parseCoordinates("-95", "13.4"), null);
  assert.equal(parseCoordinates("52.5", "181"), null);
  assert.equal(parseCoordinates("abc", "13.4"), null);
  assert.equal(parseCoordinates(undefined, "13.4"), null);
});

test("haversineDistanceKm & sortPlacesByDistance sort closest places first", () => {
  const origin = { lat: 52.52, lng: 13.405 };
  const sorted = sortPlacesByDistance(origin.lat, origin.lng, [
    { id: "far", name: "Hamburg Hospital", lat: 53.5511, lng: 9.9937 },
    { id: "near", name: "Berlin Mitte Clinic", lat: 52.526, lng: 13.38 },
  ]);

  assert.equal(sorted[0].id, "near");
  assert.equal(sorted[1].id, "far");
  assert.ok(sorted[0].distanceKm < 5);
  assert.ok(sorted[1].distanceKm > 240);
  assert.equal(haversineDistanceKm(52.52, 13.405, 52.52, 13.405), 0);
});

test("createNearbyCache caches results within TTL and evicts oldest on overflow", () => {
  const cache = createNearbyCache({ ttlMs: 5_000, maxEntries: 2 });
  const t0 = 2_000_000;

  cache.set(52.5201, 13.4051, { source: "nominatim", places: ["A"] }, t0);
  assert.deepEqual(cache.get(52.5201, 13.4051, t0 + 1000), {
    source: "nominatim",
    places: ["A"],
  });
  assert.equal(cache.get(52.5201, 13.4051, t0 + 6000), null);

  cache.set(10.0, 20.0, { places: ["1"] }, t0);
  cache.set(11.0, 21.0, { places: ["2"] }, t0);
  cache.set(12.0, 22.0, { places: ["3"] }, t0);
  assert.equal(cache.get(10.0, 20.0, t0 + 100), null);
  assert.deepEqual(cache.get(12.0, 22.0, t0 + 100), { places: ["3"] });
});

test("EMERGENCY_REGIONS covers EU/DE, UK, US/CA, Pakistan, and International", () => {
  const ids = EMERGENCY_REGIONS.map((r) => r.id);
  assert.deepEqual(ids, ["eu-de", "uk", "us-ca", "pk", "intl"]);
  for (const region of EMERGENCY_REGIONS) {
    assert.ok(region.label && region.emergency && region.summary && region.note);
  }
});

test("createAnalyticsDb enforces 3NF schema, index plan, parameterized queries, and anonymous telemetry", () => {
  const db = createAnalyticsDb(":memory:");
  try {
    const insights = db.getInsights({ regionId: "eu-de", hourBand: "late_night" });
    assert.equal(insights.regionId, "eu-de");
    assert.equal(insights.hourBand, "late_night");
    assert.ok(insights.metrics.length >= 1);
    assert.ok(insights.coverage.length === 4);
    assert.ok(
      insights.queryPlan.some((step) => /idx_metrics_region_hour/i.test(step)),
      `Expected query plan to use composite index, got: ${insights.queryPlan.join("; ")}`
    );

    // SQL injection attempt safely falls back to allowlisted region without error
    const injected = db.getInsights({
      regionId: "eu-de' OR '1'='1",
      hourBand: "evening'; DROP TABLE regions;--",
    });
    assert.equal(injected.regionId, "eu-de");
    assert.equal(injected.hourBand, "all");

    // Record anonymous coarse coverage and verify lookup counts increment
    const beforePolice = insights.coverage.find((c) => c.category_id === "police").query_count;
    db.recordAnonymousCoverage({
      regionId: "eu-de",
      lat: 52.521234,
      lng: 13.405678,
      places: [{ type: "police" }, { type: "police" }, { type: "hospital" }],
      source: "overpass",
    });
    const after = db.getInsights({ regionId: "eu-de", hourBand: "late_night" });
    const afterPolice = after.coverage.find((c) => c.category_id === "police").query_count;
    assert.equal(afterPolice, beforePolice + 1);
  } finally {
    db.close();
  }
});

test("fetchWalkingRoute parses OSRM route, falls back gracefully, and rejects invalid coordinates", async () => {
  assert.equal(await fetchWalkingRoute("invalid", "13.4", "52.5", "13.4"), null);

  const mockOsrmFetch = async () => ({
    ok: true,
    json: async () => ({
      routes: [
        {
          distance: 420,
          duration: 310,
          geometry: {
            coordinates: [
              [13.405, 52.52],
              [13.41, 52.522],
            ],
          },
          legs: [
            {
              steps: [
                {
                  distance: 420,
                  name: "Alexanderplatz",
                  maneuver: { type: "turn_right" },
                },
              ],
            },
          ],
        },
      ],
    }),
  });

  const osrmRoute = await fetchWalkingRoute(52.52, 13.405, 52.522, 13.41, mockOsrmFetch);
  assert.equal(osrmRoute.source, "osrm");
  assert.equal(osrmRoute.distanceMeters, 420);
  assert.equal(osrmRoute.durationMinutes, 5);
  assert.deepEqual(osrmRoute.coordinates[0], [52.52, 13.405]);
  assert.match(osrmRoute.steps[0].instruction, /turn right onto Alexanderplatz/i);

  const fallbackRoute = await fetchWalkingRoute(52.52, 13.405, 52.525, 13.415, async () => {
    throw new Error("OSRM timeout");
  });
  assert.equal(fallbackRoute.source, "direct-fallback");
  assert.equal(fallbackRoute.coordinates.length, 2);
  assert.ok(fallbackRoute.distanceMeters > 0);
});

test("createLiveLocationStore isolates tokens, broadcasts SSE updates, and stops cleanly", () => {
  const store = createLiveLocationStore({ defaultTtlMs: 15 * 60_000 });
  const created = store.startSession({
    label: "Commute Check-In",
    ttlMinutes: 15,
    initialLat: 52.52,
    initialLng: 13.405,
  });

  assert.ok(created.sessionId && created.ownerToken && created.shareToken);
  assert.equal(store.getSnapshot(created.sessionId, "wrong-token"), null);

  const rejectedPush = store.updateLocation(created.sessionId, "wrong-owner-token", {
    lat: 52.53,
    lng: 13.41,
  });
  assert.equal(rejectedPush.status, 403);

  const sseWrites = [];
  const unsubscribe = store.subscribe(created.sessionId, created.shareToken, {
    write: (chunk) => sseWrites.push(chunk),
  });
  assert.equal(typeof unsubscribe, "function");
  assert.match(sseWrites[0], /event: location:init/);

  const pushOk = store.updateLocation(created.sessionId, created.ownerToken, {
    lat: 52.53,
    lng: 13.41,
    accuracy: 12.4,
  });
  assert.equal(pushOk.snapshot.location.accuracy, 12);
  assert.match(sseWrites[1], /event: location:update/);

  const stopped = store.stopSession(created.sessionId, created.ownerToken);
  assert.equal(stopped.snapshot.active, false);
  assert.match(sseWrites[2], /event: location:stopped/);

  const pushAfterStop = store.updateLocation(created.sessionId, created.ownerToken, {
    lat: 52.54,
    lng: 13.42,
  });
  assert.equal(pushAfterStop.status, 410);
  unsubscribe();
});


