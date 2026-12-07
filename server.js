import express from "express";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GoogleGenAI } from "@google/genai";
import { ROLE_INSTRUCTIONS, sanitizeHistory } from "./lib/aiChatUtils.js";
import { createRateLimiter } from "./lib/rateLimiter.js";
import {
  parseCoordinates,
  createNearbyCache,
  fetchNearbyPlacesFromOSM,
} from "./lib/nearbyPlacesUtils.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const aiRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });
const placesRateLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });
const nearbyCache = createNearbyCache({ ttlMs: 180_000, maxEntries: 200 });

async function callWithRetry(fn, maxRetries = 2) {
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
      const delayMs = 600 * Math.pow(2, attempt);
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

function createGeminiClient(apiKey) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  // Health & Nearby Places Proxy (Overpass + Nominatim fallback, cached & sorted by distance)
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

    const { message, history, role } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a valid message." });
    }

    const trimmedMessage = message.trim().slice(0, 4000);
    const selectedRole = ROLE_INSTRUCTIONS[role] ? role : "safety";
    const { systemInstruction } = ROLE_INSTRUCTIONS[selectedRole];
    const sanitizedHistory = sanitizeHistory(history);

    const runChatWithModelFailover = async (useStream) => {
      const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
      let lastError = null;
      for (const model of models) {
        try {
          const ai = createGeminiClient(apiKey);
          const chat = ai.chats.create({
            model,
            config: { systemInstruction },
            history: sanitizedHistory,
          });
          return await callWithRetry(() =>
            useStream
              ? chat.sendMessageStream({ message: trimmedMessage })
              : chat.sendMessage({ message: trimmedMessage })
          );
        } catch (err) {
          lastError = err;
          const status = Number(err?.status ?? err?.code);
          if (status !== 503 && status !== 429) {
            throw err;
          }
        }
      }
      throw lastError;
    };

    try {
      const response = await runChatWithModelFailover(false);

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: "The AI assistant returned an empty response. Please try again.",
        });
      }

      return res.json({ reply, role: selectedRole });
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

    const { message, history, role } = req.body ?? {};
    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Please enter a valid message." });
    }

    const trimmedMessage = message.trim().slice(0, 4000);
    const selectedRole = ROLE_INSTRUCTIONS[role] ? role : "safety";
    const { systemInstruction } = ROLE_INSTRUCTIONS[selectedRole];
    const sanitizedHistory = sanitizeHistory(history);

    const streamWithFailover = async () => {
      const models = ["gemini-4-hydrogen", "gemini-3.1-flash-lite"];
      let lastError = null;
      for (const model of models) {
        try {
          const ai = createGeminiClient(apiKey);
          const chat = ai.chats.create({
            model,
            config: { systemInstruction },
            history: sanitizedHistory,
          });
          return await callWithRetry(() =>
            chat.sendMessageStream({ message: trimmedMessage })
          );
        } catch (err) {
          lastError = err;
          const status = Number(err?.status ?? err?.code);
          if (status !== 503 && status !== 429) {
            throw err;
          }
        }
      }
      throw lastError;
    };

    try {
      const streamResponse = await streamWithFailover();

      res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
      res.setHeader("Cache-Control", "no-cache, no-transform");
      res.setHeader("Connection", "keep-alive");
      res.flushHeaders?.();

      let accumulated = "";
      for await (const chunk of streamResponse) {
        const delta = chunk.text || "";
        if (delta) {
          accumulated += delta;
          res.write(`data: ${JSON.stringify({ delta })}\n\n`);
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
    const { createServer: createViteServer } = await import(viteEntry);
    const vite = await createViteServer({
      configFile: path.resolve(__dirname, "frontend/vite.config.js"),
      root: path.resolve(__dirname, "frontend"),
      server: { middlewareMode: true, hmr: false },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`HerShield AI server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start HerShield AI server:", err);
  process.exit(1);
});
