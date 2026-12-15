import { collection, doc, getDocs, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/config";

// Checklists saved from the AI assistant.
// - Logged in: stored per user in Firestore (users/{uid}/checklists), like trusted contacts,
//   with a local copy so they still show offline.
// - Logged out: kept on this device only.
export const CHECKLISTS_CHANGED_EVENT = "hershield:checklists-changed";

const storageKey = (userId) => `hershield_checklists_${userId || "guest"}`;

function newestFirst(list) {
  return [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

function readLocal(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey(userId)) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(userId, list, { notify = true } = {}) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(list));
  } catch {
    // Storage full or blocked: the in-memory copy still works for this visit
  }
  if (notify && typeof window !== "undefined") {
    window.dispatchEvent(new window.Event(CHECKLISTS_CHANGED_EVENT));
  }
}

const checklistDoc = (userId, id) => doc(db, "users", userId, "checklists", id);

function isOffline() {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

export const checklistService = {
  readCached(userId) {
    return newestFirst(readLocal(userId));
  },

  async getAll(userId) {
    const local = readLocal(userId);
    if (!userId || !db || isOffline()) return newestFirst(local);
    try {
      const snapshot = await getDocs(collection(db, "users", userId, "checklists"));
      const merged = new Map(local.map((c) => [c.id, c]));
      for (const document of snapshot.docs) {
        const remote = { id: document.id, ...document.data() };
        const mine = merged.get(remote.id);
        if (!mine || (remote.updatedAt || 0) >= (mine.updatedAt || 0)) merged.set(remote.id, remote);
      }
      const list = [...merged.values()];
      writeLocal(userId, list, { notify: false });
      return newestFirst(list);
    } catch (error) {
      console.warn("Could not load saved checklists from your account:", error?.code || error);
      return newestFirst(local);
    }
  },

  /** Saves (or updates) one checklist. Returns { synced } – false when only stored on this device. */
  async save(userId, checklist) {
    const list = readLocal(userId).filter((c) => c.id !== checklist.id);
    list.push(checklist);
    writeLocal(userId, list);
    if (!userId || !db || isOffline()) return { synced: false };
    try {
      await setDoc(checklistDoc(userId, checklist.id), checklist);
      return { synced: true };
    } catch (error) {
      console.warn("Checklist saved on this device only:", error?.code || error);
      return { synced: false };
    }
  },

  async remove(userId, id) {
    writeLocal(
      userId,
      readLocal(userId).filter((c) => c.id !== id)
    );
    if (!userId || !db || isOffline()) return;
    try {
      await deleteDoc(checklistDoc(userId, id));
    } catch (error) {
      console.warn("Could not delete the checklist from your account:", error?.code || error);
    }
  },
};
