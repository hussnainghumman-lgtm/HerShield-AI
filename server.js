import "dotenv/config";
import express from "express";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  ROLE_INSTRUCTIONS,
  UNIFIED_ASSISTANT_INSTRUCTION,
  buildAssistantSystemInstruction,
  splitFollowUps,
  sanitizeHistory,
} from "./lib/aiChatUtils.js";
import { createRateLimiter } from "./lib/rateLimiter.js";
import {
  parseCoordinates,
  createNearbyCache,
  fetchNearbyPlacesFromOSM,
  createGeocodeCache,
  geocodePlaceQuery,
  reverseGeocode,
  lookupApproxLocationByIp,
} from "./lib/nearbyPlacesUtils.js";
import { createRouteCache, fetchWalkingRoute } from "./lib/routeUtils.js";
import { createLiveLocationStore } from "./lib/liveLocationStore.js";
import { computePcosAnalytics } from "./lib/pcosValidation.js";
import { requireAuth } from "./src/middleware/auth.ts";
import {
  listPcosLogsForUser,
  createPcosLogForUser,
  updatePcosLogForUser,
  deletePcosLogForUser,
  seedSamplePcosLogsForUser,
} from "./src/db/pcosLogs.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });
const placesRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });
const pcosRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 60 });
const liveShareRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 120 });
const nearbyCache = createNearbyCache({ ttlMs: 180_000, maxEntries: 200 });
const geocodeCache = createGeocodeCache({ ttlMs: 600_000, maxEntries: 200 });
const routeCache = createRouteCache({ ttlMs: 300_000, maxEntries: 250 });
const liveLocationStore = createLiveLocationStore({
  defaultTtlMs: 30 * 60_000,
  maxRooms: 500,
});

async function callWithRetry(fn, maxRetries = 1) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      const status = Number(error?.status ?? error?.code);
      const isRetryable = status === 429 || status === 503;
      if (!isRetryable || attempt >= maxRetries) {
        throw error;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "anonymous";
}

function mapGeminiError(error) {
  const status = Number(error?.status ?? error?.code);
  if (status === 400 || status === 403) {
    return {
      status,
      message:
        "Unable to authenticate with Gemini API. Please verify your API key in Settings > Secrets.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message:
        "Rate limit reached on the Gemini API. Please wait a moment and try again.",
    };
  }
  if (status === 503) {
    return {
      status: 503,
      message:
        "The Gemini AI service is temporarily experiencing high demand. Please wait a few seconds and try again.",
    };
  }
  return {
    status: 500,
    message: "Unable to reach the Gemini AI assistant right now. Please try again.",
  };
}

let cachedGeminiClient = null;
let cachedGeminiApiKey = "";

function createGeminiClient(apiKey) {
  if (cachedGeminiClient && cachedGeminiApiKey === apiKey) {
    return cachedGeminiClient;
  }
  cachedGeminiApiKey = apiKey;
  cachedGeminiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
  return cachedGeminiClient;
}

function buildModelConfig(model, systemInstruction) {
  if (model === "gemini-4-hydrogen") {
    return {
      systemInstruction,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    };
  }
  return { systemInstruction };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health & Nearby Places Proxy (Overpass + Nominatim fallback, cached & sorted by distance)
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/nearby-places", async (req, res) => {
    const limit = placesRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many location lookups. Please wait a few seconds and try again.",
      });
    }

    const coords = parseCoordinates(req.query?.lat, req.query?.lng);
    if (!coords) {
      return res.status(400).json({
        error: "Valid latitude and longitude query parameters are required.",
      });
    }

    const cached = nearbyCache.get(coords.lat, coords.lng);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const result = await fetchNearbyPlacesFromOSM(coords.lat, coords.lng);
      nearbyCache.set(coords.lat, coords.lng, result);
      return res.json({ ...result, cached: false });
    } catch {
      return res.status(503).json({
        error: "Could not load nearby places. Please try again later.",
      });
    }
  });

  // City / Postcode Lookup Proxy (OSM Nominatim fallback when browser GPS is unavailable)
  app.get("/api/geocode", async (req, res) => {
    const limit = placesRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many location searches. Please wait a few seconds and try again.",
      });
    }

    const rawQuery = typeof req.query?.q === "string" ? req.query.q.trim() : "";
    if (rawQuery.length < 2 || rawQuery.length > 120) {
      return res.status(400).json({
        error: "Please enter a city, street, or postcode (at least 2 characters).",
      });
    }

    const cached = geocodeCache.get(rawQuery);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    try {
      const match = await geocodePlaceQuery(rawQuery);
      if (!match) {
        return res.status(404).json({
          error: "No matching city, area, or postcode was found. Try another search.",
        });
      }
      geocodeCache.set(rawQuery, match);
      return res.json({ ...match, cached: false });
    } catch {
      return res.status(503).json({
        error: "Location search is temporarily unavailable. Please try again.",
      });
    }
  });

  // Short street + city for a GPS position (used in the SOS panel).
  app.get("/api/reverse-geocode", async (req, res) => {
    const limit = placesRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({ error: "Too many requests. Please wait a few seconds." });
    }
    const coords = parseCoordinates(req.query?.lat, req.query?.lng);
    if (!coords) {
      return res.status(400).json({ error: "Valid lat and lng are required." });
    }
    const lang = /^[a-z]{2}$/.test(String(req.query?.lang || "")) ? String(req.query.lang) : "en";
    // Round to about 10 m so nearby requests share the cache.
    const key = `rev:${lang}:${coords.lat.toFixed(4)},${coords.lng.toFixed(4)}`;
    const cached = geocodeCache.get(key);
    if (cached) return res.json({ ...cached, cached: true });
    try {
      const result = await reverseGeocode(coords.lat, coords.lng, fetch, lang);
      if (!result) return res.status(404).json({ error: "No address found here." });
      geocodeCache.set(key, result);
      return res.json({ ...result, cached: false });
    } catch {
      return res.status(503).json({ error: "Address lookup is temporarily unavailable." });
    }
  });

  // Approximate city/area fallback by client IP when browser GPS is unavailable
  app.get("/api/approx-location", async (req, res) => {
    const limit = placesRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({ error: "Too many requests. Please wait a few seconds." });
    }

    const clientIp = getClientIp(req);
    const key = `ip:${clientIp}`;
    const cached = geocodeCache.get(key);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    const approx = await lookupApproxLocationByIp(clientIp);
    if (!approx) {
      return res.status(404).json({
        error: "Could not determine approximate area automatically.",
      });
    }
    geocodeCache.set(key, approx);
    return res.json({ ...approx, cached: false });
  });

  // Walking Route Proxy (OSRM foot router with geodesic fallback & 5m cache)
  app.get("/api/route", async (req, res) => {
    const limit = placesRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many route requests. Please wait a moment and try again.",
      });
    }

    const from = parseCoordinates(req.query?.fromLat, req.query?.fromLng);
    const to = parseCoordinates(req.query?.toLat, req.query?.toLng);
    if (!from || !to) {
      return res.status(400).json({
        error: "Valid origin and destination coordinates are required.",
      });
    }

    const cached = routeCache.get(from.lat, from.lng, to.lat, to.lng);
    if (cached) {
      return res.json({ ...cached, cached: true });
    }

    const route = await fetchWalkingRoute({
      fromLat: from.lat,
      fromLng: from.lng,
      toLat: to.lat,
      toLng: to.lng,
    });
    routeCache.set(from.lat, from.lng, to.lat, to.lng, route);
    return res.json({ ...route, cached: false });
  });

  // Ephemeral In-Memory Live Location Sharing Rooms (never stored in Firestore or PostgreSQL)
  app.post("/api/live-share", (req, res) => {
    const limit = liveShareRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many live share requests. Please wait a moment.",
      });
    }

    const coords = parseCoordinates(req.body?.lat, req.body?.lng);
    if (!coords) {
      return res.status(400).json({
        error: "Valid latitude and longitude are required to start live sharing.",
      });
    }

    const session = liveLocationStore.createSession({
      lat: coords.lat,
      lng: coords.lng,
      label: req.body?.label,
      durationMinutes: req.body?.durationMinutes,
    });

    return res.status(201).json({
      ...session,
      sharePath: `/track/${session.sessionId}`,
    });
  });

  app.get("/api/live-share/:sessionId", (req, res) => {
    const snapshot = liveLocationStore.getSessionSnapshot(req.params.sessionId);
    if (!snapshot) {
      return res.status(404).json({
        error: "This live location session has expired or does not exist.",
      });
    }
    return res.json(snapshot);
  });

  app.get("/api/live-share/:sessionId/stream", (req, res) => {
    const { sessionId } = req.params;
    const snapshot = liveLocationStore.getSessionSnapshot(sessionId);
    if (!snapshot) {
      return res.status(404).json({
        error: "This live location session has expired or does not exist.",
      });
    }

    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.flushHeaders?.();

    res.write(`data: ${JSON.stringify({ type: "snapshot", snapshot })}\n\n`);

    if (!snapshot.active) {
      res.write(`data: ${JSON.stringify({ type: "ended", reason: "stopped", snapshot })}\n\n`);
      return res.end();
    }

    let closed = false;
    let heartbeatTimer = null;

    const scheduleHeartbeat = () => {
      if (closed) return;
      heartbeatTimer = setTimeout(() => {
        if (!closed) {
          res.write(": heartbeat\n\n");
          scheduleHeartbeat();
        }
      }, 25_000);
    };
    scheduleHeartbeat();

    const unsubscribe = liveLocationStore.subscribe(sessionId, (event) => {
      if (closed) return;
      res.write(`data: ${JSON.stringify(event)}\n\n`);
      if (event.type === "ended") {
        cleanup();
        res.end();
      }
    });

    const cleanup = () => {
      if (closed) return;
      closed = true;
      if (heartbeatTimer) clearTimeout(heartbeatTimer);
      if (typeof unsubscribe === "function") unsubscribe();
    };

    req.on("close", cleanup);
    return undefined;
  });

  app.post("/api/live-share/:sessionId/update", (req, res) => {
    const limit = liveShareRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({ error: "Too many location updates." });
    }

    const hostToken = req.headers["x-host-token"] || req.body?.hostToken;
    const coords = parseCoordinates(req.body?.lat, req.body?.lng);
    if (!coords) {
      return res.status(400).json({ error: "Valid coordinates are required." });
    }

    const result = liveLocationStore.updateSessionLocation(
      req.params.sessionId,
      typeof hostToken === "string" ? hostToken : "",
      coords
    );
    if (!result.ok) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.json(result.snapshot);
  });

  // Keep the same live link running for 30 more minutes.
  app.post("/api/live-share/:sessionId/extend", (req, res) => {
    const limit = liveShareRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({ error: "Too many requests." });
    }
    const hostToken = req.headers["x-host-token"] || req.body?.hostToken;
    const result = liveLocationStore.extendSession(
      req.params.sessionId,
      typeof hostToken === "string" ? hostToken : "",
      { minutes: 30 }
    );
    if (!result.ok) return res.status(result.status).json({ error: result.error });
    return res.json(result.snapshot);
  });

  app.post("/api/live-share/:sessionId/stop", (req, res) => {
    const hostToken = req.headers["x-host-token"] || req.body?.hostToken;
    const result = liveLocationStore.stopSession(
      req.params.sessionId,
      typeof hostToken === "string" ? hostToken : ""
    );
    if (!result.ok) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.json(result.snapshot);
  });

  // PCOS & Endometriosis Symptom Tracker API (PostgreSQL + Firebase UID isolation)
  app.get("/api/pcos-logs", requireAuth, async (req, res) => {
    const limit = pcosRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    try {
      const startDate =
        typeof req.query?.startDate === "string" ? req.query.startDate.trim() : "";
      const endDate =
        typeof req.query?.endDate === "string" ? req.query.endDate.trim() : "";
      const focusMode =
        typeof req.query?.focusMode === "string" ? req.query.focusMode.trim() : "";
      const logs = await listPcosLogsForUser(
        req.user.uid,
        req.user.email || "",
        { startDate, endDate, focusMode }
      );
      return res.json({
        logs,
        analytics: computePcosAnalytics(logs),
      });
    } catch (error) {
      return res.status(error?.status || 500).json({
        error: error?.message || "Unable to load symptom logs right now.",
      });
    }
  });

  app.post("/api/pcos-logs", requireAuth, async (req, res) => {
    const limit = pcosRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    try {
      const log = await createPcosLogForUser(
        req.user.uid,
        req.user.email || "",
        req.body ?? {}
      );
      return res.status(201).json({ log });
    } catch (error) {
      return res.status(error?.status || 500).json({
        error: error?.message || "Unable to save symptom entry right now.",
      });
    }
  });

  app.post("/api/pcos-logs/sample", requireAuth, async (req, res) => {
    const limit = pcosRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    try {
      const seeded = await seedSamplePcosLogsForUser(
        req.user.uid,
        req.user.email || ""
      );
      return res.status(seeded.length ? 201 : 200).json({ seeded });
    } catch (error) {
      return res.status(error?.status || 500).json({
        error: error?.message || "Unable to load sample symptom entries right now.",
      });
    }
  });

  const handleUpdatePcosLog = async (req, res) => {
    const limit = pcosRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    const logId = Number(req.params.id);
    try {
      const updated = await updatePcosLogForUser(
        req.user.uid,
        req.user.email || "",
        logId,
        req.body ?? {}
      );
      if (!updated) {
        return res.status(404).json({ error: "Symptom entry not found." });
      }
      return res.json({ log: updated });
    } catch (error) {
      return res.status(error?.status || 500).json({
        error: error?.message || "Unable to update symptom entry right now.",
      });
    }
  };

  app.patch("/api/pcos-logs/:id", requireAuth, handleUpdatePcosLog);
  app.put("/api/pcos-logs/:id", requireAuth, handleUpdatePcosLog);

  app.delete("/api/pcos-logs/:id", requireAuth, async (req, res) => {
    const limit = pcosRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: "Too many requests. Please wait a moment and try again.",
      });
    }

    const logId = Number(req.params.id);
    try {
      const deleted = await deletePcosLogForUser(
        req.user.uid,
        req.user.email || "",
        logId
      );
      if (!deleted) {
        return res.status(404).json({ error: "Symptom entry not found." });
      }
      return res.json({ deleted: true, id: logId });
    } catch (error) {
      return res.status(error?.status || 500).json({
        error: error?.message || "Unable to remove symptom entry right now.",
      });
    }
  });

  // Standard JSON AI Chat endpoint
  app.post("/api/ai/chat", async (req, res) => {
    const limit = aiRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: `Too many requests. Please wait ${limit.retryAfterSec}s before sending another message.`,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured on the server. Please check GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    const { message, history, role, language, region } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a valid message." });
    }

    const trimmedMessage = message.trim().slice(0, 4000);
    const hasSpecificRole = typeof role === "string" && Boolean(ROLE_INSTRUCTIONS[role]);
    const selectedRole = hasSpecificRole ? role : "general";
    const baseInstruction = hasSpecificRole
      ? ROLE_INSTRUCTIONS[selectedRole].systemInstruction
      : UNIFIED_ASSISTANT_INSTRUCTION;
    const systemInstruction = buildAssistantSystemInstruction(baseInstruction, {
      language,
      region,
    });
    const sanitizedHistory = sanitizeHistory(history);

    const runChatWithModelFailover = async (useStream) => {
      const models = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"];
      let lastError = null;
      for (const model of models) {
        try {
          const ai = createGeminiClient(apiKey);
          const chat = ai.chats.create({
            model,
            config: buildModelConfig(model, systemInstruction),
            history: sanitizedHistory,
          });
          return await callWithRetry(async () => {
            if (!useStream) {
              return await chat.sendMessage({ message: trimmedMessage });
            }
            const stream = await chat.sendMessageStream({
              message: trimmedMessage,
            });
            const iterator = stream[Symbol.asyncIterator]();
            const first = await iterator.next();
            return { first, iterator };
          });
        } catch (err) {
          lastError = err;
          const status = Number(err?.status ?? err?.code);
          if (status !== 503 && status !== 429 && status !== 404) {
            throw err;
          }
        }
      }
      throw lastError;
    };

    try {
      const response = await runChatWithModelFailover(false);

      const { body: reply, followUps } = splitFollowUps(response.text?.trim() || "");
      if (!reply) {
        return res.status(502).json({
          error: "The AI assistant returned an empty response. Please try again.",
        });
      }

      return res.json({ reply, followUps, role: selectedRole });
    } catch (error) {
      const mapped = mapGeminiError(error);
      return res.status(mapped.status).json({ error: mapped.message });
    }
  });

  // SSE Streaming AI Chat endpoint
  app.post("/api/ai/chat/stream", async (req, res) => {
    const limit = aiRateLimiter(getClientIp(req));
    if (!limit.allowed) {
      res.setHeader("Retry-After", String(limit.retryAfterSec));
      return res.status(429).json({
        error: `Too many requests. Please wait ${limit.retryAfterSec}s before sending another message.`,
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({
        error:
          "Gemini API key is not configured on the server. Please check GEMINI_API_KEY in Settings > Secrets.",
      });
    }

    const { message, history, role, language, region } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a valid message." });
    }

    const trimmedMessage = message.trim().slice(0, 4000);
    const hasSpecificRole = typeof role === "string" && Boolean(ROLE_INSTRUCTIONS[role]);
    const selectedRole = hasSpecificRole ? role : "general";
    const baseInstruction = hasSpecificRole
      ? ROLE_INSTRUCTIONS[selectedRole].systemInstruction
      : UNIFIED_ASSISTANT_INSTRUCTION;
    const systemInstruction = buildAssistantSystemInstruction(baseInstruction, {
      language,
      region,
    });
    const sanitizedHistory = sanitizeHistory(history);

    const streamWithFailover = async () => {
      const models = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"];
      let lastError = null;
      for (const model of models) {
        try {
          const ai = createGeminiClient(apiKey);
          const chat = ai.chats.create({
            model,
            config: buildModelConfig(model, systemInstruction),
            history: sanitizedHistory,
          });
          return await callWithRetry(async () => {
            const stream = await chat.sendMessageStream({
              message: trimmedMessage,
            });
            const iterator = stream[Symbol.asyncIterator]();
            const first = await iterator.next();
            return { first, iterator };
          });
        } catch (err) {
          lastError = err;
          const status = Number(err?.status ?? err?.code);
          if (status !== 503 && status !== 429 && status !== 404) {
            throw err;
          }
        }
      }
      throw lastError;
    };

    try {
      const { first, iterator } = await streamWithFailover();

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      let accumulated = "";
      const emitChunk = (chunk) => {
        const delta = chunk?.text || "";
        if (delta) {
          accumulated += delta;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
        }
      };

      if (!first.done) {
        emitChunk(first.value);
        while (true) {
          const { value, done } = await iterator.next();
          if (done) break;
          emitChunk(value);
        }
      }

      if (!accumulated.trim()) {
        res.write(
          `data: ${JSON.stringify({
            error: "The AI assistant returned an empty response. Please try again.",
          })}\n\n`
        );
      } else {
        res.write(`data: ${JSON.stringify({ done: true, role: selectedRole })}\n\n`);
      }
      return res.end();
    } catch (error) {
      const mapped = mapGeminiError(error);
      if (!res.headersSent) {
        return res.status(mapped.status).json({ error: mapped.message });
      }
      res.write(`data: ${JSON.stringify({ error: mapped.message })}\n\n`);
      return res.end();
    }
  });

  if (process.env.NODE_ENV === "production") {
    const distDir = path.resolve(__dirname, "frontend/dist");
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const frontendRequire = createRequire(
      path.resolve(__dirname, "frontend/package.json")
    );
    const vitePkgDir = path.dirname(frontendRequire.resolve("vite/package.json"));
    const viteEntry = pathToFileURL(
      path.join(vitePkgDir, "dist/node/index.js")
    ).href;

    let viteInstance = null;
    let viteInitError = null;
    const viteReady = import(viteEntry)
      .then(({ createServer: createViteServer }) =>
        createViteServer({
          configFile: path.resolve(__dirname, "frontend/vite.config.js"),
          root: path.resolve(__dirname, "frontend"),
          server: { middlewareMode: true, hmr: false, ws: false },
          appType: "spa",
        })
      )
      .then((vite) => {
        viteInstance = vite;
        return vite;
      })
      .catch((err) => {
        viteInitError = err;
        console.error("Failed to initialize Vite dev middleware:", err);
      });

    app.use(async (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        return res.status(404).json({ error: "API route not found." });
      }
      if (!viteInstance && !viteInitError) {
        await viteReady;
      }
      if (viteInitError || !viteInstance) {
        return res.status(503).send("Frontend dev server failed to initialize.");
      }
      return viteInstance.middlewares(req, res, next);
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`HerShield AI server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start HerShield AI server:", err);
  process.exit(1);
});
