import fs from "node:fs";
import path from "node:path";
import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

function readFallbackProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, "utf8"));
      if (typeof parsed?.projectId === "string" && parsed.projectId.trim()) {
        return parsed.projectId.trim();
      }
    }
  } catch {
    // Ignore missing or unreadable local config file (e.g. clean GitHub checkout)
  }
  return process.env.FIREBASE_PROJECT_ID || "virtual-synthesis-7f900";
}

const DEFAULT_PROJECT_ID = readFallbackProjectId();
const HERSHIELD_PRIMARY_PROJECT_ID =
  process.env.VITE_FIREBASE_PROJECT_ID || "hershield-ai-80fbc";

if (!getApps().length) {
  initializeApp({
    projectId: DEFAULT_PROJECT_ID,
  });
}

export const adminAuth = getAuth();

let hershieldAuth = adminAuth;
if (
  HERSHIELD_PRIMARY_PROJECT_ID &&
  HERSHIELD_PRIMARY_PROJECT_ID !== DEFAULT_PROJECT_ID
) {
  const appName = "hershield-primary-auth";
  const existing = getApps().find((app) => app.name === appName);
  const secondaryApp =
    existing ||
    initializeApp({ projectId: HERSHIELD_PRIMARY_PROJECT_ID }, appName);
  hershieldAuth = getAuth(secondaryApp);
}

export async function verifyFirebaseIdToken(token: string) {
  try {
    return await hershieldAuth.verifyIdToken(token);
  } catch (primaryErr) {
    if (hershieldAuth !== adminAuth) {
      return await adminAuth.verifyIdToken(token);
    }
    throw primaryErr;
  }
}
