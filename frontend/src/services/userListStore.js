import { collection, doc, getDocs, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "../firebase/config";
import { sanitizeFirestoreValue } from "../utils/chatUtils";

/**
 * A small per-user list of documents (saved checklists, starred chats...).
 * - Logged in: stored in Firestore at users/{uid}/{collectionName}, with a local copy so the
 *   list still shows offline.
 * - Logged out: kept on this device only.
 * Every change fires `changeEvent` on window so all screens showing the list stay in sync.
 */
export function createUserListStore(collectionName) {
  const changeEvent = `hershield:${collectionName}-changed`;
  const storageKey = (userId) => `hershield_${collectionName}_${userId || "guest"}`;

  const newestFirst = (list) => [...list].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const isOffline = () => typeof navigator !== "undefined" && navigator.onLine === false;
  const docRef = (userId, id) => doc(db, "users", userId, collectionName, id);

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
      window.dispatchEvent(new window.Event(changeEvent));
    }
  }

  return {
    changeEvent,

    readCached(userId) {
      return newestFirst(readLocal(userId));
    },

    async getAll(userId) {
      const local = readLocal(userId);
      if (!userId || !db || isOffline()) return newestFirst(local);
      try {
        const snapshot = await getDocs(collection(db, "users", userId, collectionName));
        const merged = new Map(local.map((item) => [item.id, item]));
        const remoteById = new Map();
        for (const document of snapshot.docs) {
          const remote = { id: document.id, ...document.data() };
          remoteById.set(remote.id, remote);
          const mine = merged.get(remote.id);
          if (!mine || (remote.updatedAt || 0) >= (mine.updatedAt || 0)) merged.set(remote.id, remote);
        }
        const pendingUploads = local.filter((item) => {
          if (!item?.id) return false;
          const remote = remoteById.get(item.id);
          return !remote || (item.updatedAt || 0) > (remote.updatedAt || 0);
        });
        if (pendingUploads.length > 0) {
          const results = await Promise.allSettled(
            pendingUploads.map((item) =>
              setDoc(docRef(userId, item.id), sanitizeFirestoreValue(item))
            )
          );
          for (const res of results) {
            if (res.status === "rejected") {
              console.warn(
                `Could not sync pending ${collectionName} item:`,
                res.reason?.code || res.reason
              );
            }
          }
        }
        const list = [...merged.values()];
        writeLocal(userId, list, { notify: false });
        return newestFirst(list);
      } catch (error) {
        console.warn(`Could not load ${collectionName} from your account:`, error?.code || error);
        return newestFirst(local);
      }
    },

    /** Saves (or replaces) one item. Returns { synced, errorCode } – false when only stored on this device. */
    async save(userId, item) {
      const cleanItem = sanitizeFirestoreValue(item);
      const list = readLocal(userId).filter((existing) => existing.id !== cleanItem.id);
      list.push(cleanItem);
      writeLocal(userId, list);
      if (!userId) return { synced: false, errorCode: "signed-out" };
      if (!db) return { synced: false, errorCode: "unconfigured" };
      if (isOffline()) return { synced: false, errorCode: "offline" };
      try {
        await setDoc(docRef(userId, cleanItem.id), cleanItem);
        return { synced: true, errorCode: null };
      } catch (error) {
        const errorCode = error?.code || "unknown";
        console.warn(`Saved to ${collectionName} on this device only:`, errorCode);
        return { synced: false, errorCode };
      }
    },

    async remove(userId, id) {
      writeLocal(
        userId,
        readLocal(userId).filter((item) => item.id !== id)
      );
      if (!userId || !db || isOffline()) return;
      try {
        await deleteDoc(docRef(userId, id));
      } catch (error) {
        console.warn(`Could not delete from ${collectionName} in your account:`, error?.code || error);
      }
    },
  };
}
