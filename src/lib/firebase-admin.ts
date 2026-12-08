import { initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import firebaseConfig from "../../firebase-applet-config.json" with { type: "json" };

const HERSHIELD_PRIMARY_PROJECT_ID =
  process.env.VITE_FIREBASE_PROJECT_ID || "hershield-ai-80fbc";

if (!getApps().length) {
  initializeApp({
    projectId: firebaseConfig.projectId,
  });
}

export const adminAuth = getAuth();

let hershieldAuth = adminAuth;
if (
  HERSHIELD_PRIMARY_PROJECT_ID &&
  HERSHIELD_PRIMARY_PROJECT_ID !== firebaseConfig.projectId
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
