import express from "express";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import { GoogleGenAI } from "@google/genai";
import {
  loadUsersDb,
  computeDataQuality,
  addUserToDb,
  removeUserFromDb,
  resetUsersDb,
} from "./server/usersDb.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const ROLE_INSTRUCTIONS = {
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

function sanitizeHistory(rawHistory) {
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

  // Gemini chat history should begin with a user turn.
  const firstUserIndex = normalized.findIndex((item) => item.role === "user");
  return firstUserIndex === -1 ? [] : normalized.slice(firstUserIndex);
}

async function callWithRetry(fn, maxRetries = 2) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      const status = error?.status ?? error?.code;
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

async function startServer() {
  loadUsersDb();
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/users-db", (_req, res) => {
    const users = loadUsersDb();
    return res.json({
      users,
      quality: computeDataQuality(users),
    });
  });

  app.post("/api/users-db", (req, res) => {
    const result = addUserToDb(req.body);
    if (result.status !== 201) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.status(201).json({
      user: result.user,
      users: result.users,
      quality: result.quality,
    });
  });

  app.post("/api/users-db/reset", (_req, res) => {
    const result = resetUsersDb();
    return res.json(result);
  });

  app.delete("/api/users-db/:id", (req, res) => {
    const result = removeUserFromDb(req.params.id);
    if (result.status !== 200) {
      return res.status(result.status).json({ error: result.error });
    }
    return res.json({
      users: result.users,
      quality: result.quality,
    });
  });

  app.post("/api/ai/chat", async (req, res) => {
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

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const chat = ai.chats.create({
        model: "gemini-4-hydrogen",
        config: {
          systemInstruction,
        },
        history: sanitizedHistory,
      });

      const response = await callWithRetry(() =>
        chat.sendMessage({ message: trimmedMessage })
      );

      const reply = response.text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: "The AI assistant returned an empty response. Please try again.",
        });
      }

      return res.json({ reply, role: selectedRole });
    } catch (error) {
      const status = Number(error?.status);
      if (status === 400 || status === 403) {
        return res.status(status).json({
          error:
            "Unable to authenticate with Gemini API. Please verify your API key in Settings > Secrets.",
        });
      }
      if (status === 429) {
        return res.status(429).json({
          error:
            "Rate limit reached on the Gemini API. Please wait a moment and try again.",
        });
      }
      return res.status(500).json({
        error: "Unable to reach the Gemini AI assistant right now. Please try again.",
      });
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
