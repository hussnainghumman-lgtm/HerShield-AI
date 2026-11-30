import {
  collection,
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { contactsService } from "./contactsService";

const REQUIRED_FIELDS = [
  "id",
  "name",
  "email",
  "city",
  "ageGroup",
  "safetyStatus",
  "trustedContactsCount",
  "preferredModule",
  "joinedAt",
];

function formatFirestoreDate(timestamp) {
  try {
    if (timestamp && typeof timestamp.toDate === "function") {
      return timestamp.toDate().toISOString().slice(0, 10);
    }
    if (timestamp instanceof Date) {
      return timestamp.toISOString().slice(0, 10);
    }
  } catch {
    // Fallback below
  }
  return new Date().toISOString().slice(0, 10);
}

export async function getLiveFirestoreUserRecord(authUser) {
  if (!db || !authUser?.uid) return null;

  let profileData = {};
  let contactsCount = 0;

  try {
    const [profileSnap, contacts] = await Promise.all([
      getDoc(doc(db, "users", authUser.uid)),
      contactsService.getAll(authUser.uid),
    ]);
    if (profileSnap.exists()) {
      profileData = profileSnap.data() || {};
    }
    contactsCount = Array.isArray(contacts) ? contacts.length : 0;
  } catch {
    // Use authUser fallback fields if Firestore read is unavailable
  }

  const name =
    String(profileData.name || authUser.name || "Member").trim() || "Member";
  const email = String(profileData.email || authUser.email || "")
    .trim()
    .toLowerCase();

  if (!email) return null;

  return {
    id: `FB-${authUser.uid.slice(0, 6).toUpperCase()}`,
    name,
    email,
    city: String(profileData.city || "Firebase Member").trim(),
    ageGroup: String(profileData.ageGroup || "25-34").trim(),
    safetyStatus: String(
      profileData.safetyStatus || authUser.safetyStatus || "Safe"
    ).trim(),
    trustedContactsCount: Math.max(0, Number(contactsCount) || 0),
    preferredModule: "Dashboard Workspace",
    joinedAt: formatFirestoreDate(profileData.createdAt),
    source: "Firebase Firestore",
  };
}

export async function loadFirestoreDataset(uid) {
  if (!db || !uid) {
    return { records: [], permissionDenied: false };
  }

  try {
    const q = query(
      collection(db, "users"),
      where("recordType", "==", "dataset")
    );
    const snap = await getDocs(q);
    const records = snap.docs.map((d) => ({
      ...d.data(),
      id: d.data()?.id || d.id,
      source: "Firebase Firestore",
    }));
    return { records, permissionDenied: false };
  } catch (err) {
    const isPerm =
      err?.code === "permission-denied" ||
      String(err?.message || "")
        .toLowerCase()
        .includes("permission");
    return { records: [], permissionDenied: isPerm, error: err?.message };
  }
}

export async function syncDatasetToFirestore(uid, records) {
  if (!db || !uid) {
    return {
      syncedCount: 0,
      permissionDenied: false,
      error: "Please sign in with Firebase to sync records to Firestore.",
    };
  }

  try {
    const chunkSize = 400;
    for (let i = 0; i < records.length; i += chunkSize) {
      const chunk = records.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const rec of chunk) {
        const ref = doc(db, "users", String(rec.id));
        batch.set(ref, {
          id: String(rec.id),
          name: String(rec.name),
          email: String(rec.email).toLowerCase(),
          city: String(rec.city),
          ageGroup: String(rec.ageGroup),
          safetyStatus: String(rec.safetyStatus),
          trustedContactsCount: Number(rec.trustedContactsCount),
          preferredModule: String(rec.preferredModule),
          joinedAt: String(rec.joinedAt),
          recordType: "dataset",
        });
      }
      await batch.commit();
    }

    return { syncedCount: records.length, permissionDenied: false };
  } catch (err) {
    const isPerm =
      err?.code === "permission-denied" ||
      String(err?.message || "")
        .toLowerCase()
        .includes("permission");
    return {
      syncedCount: 0,
      permissionDenied: isPerm,
      error: err?.message || "Could not sync dataset to Firestore.",
    };
  }
}

export async function deleteFirestoreDatasetRecord(uid, id) {
  if (!db || !uid) return;
  try {
    await deleteDoc(doc(db, "users", String(id)));
  } catch {
    // Ignore if Firestore rules restrict deletion
  }
}

export function mergeAndValidateDatasets({
  liveUserRecord,
  firestoreRecords = [],
  serverRecords = [],
}) {
  const byEmail = new Map();
  const byId = new Set();

  const insertIfValidAndUnique = (record, defaultSource) => {
    if (!record || typeof record !== "object") return;
    const id = String(record.id || "").trim();
    const email = String(record.email || "").trim().toLowerCase();
    if (!id || !email) return;

    // Ensure no missing values
    const normalized = {
      id,
      name: String(record.name || "").trim(),
      email,
      city: String(record.city || "").trim(),
      ageGroup: String(record.ageGroup || "").trim(),
      safetyStatus: String(record.safetyStatus || "").trim(),
      trustedContactsCount: Number(record.trustedContactsCount),
      preferredModule: String(record.preferredModule || "").trim(),
      joinedAt: String(record.joinedAt || "").trim(),
      source: record.source || defaultSource,
    };

    const hasMissing = REQUIRED_FIELDS.some((field) => {
      if (field === "trustedContactsCount") {
        return !Number.isFinite(normalized[field]);
      }
      return normalized[field] === "";
    });

    if (hasMissing) return;
    if (byEmail.has(email) || byId.has(id)) return;

    byEmail.set(email, normalized);
    byId.add(id);
  };

  // Priority order: Live Firebase Auth/Firestore user -> Firestore dataset -> Server 100-user dataset
  if (liveUserRecord) {
    insertIfValidAndUnique(liveUserRecord, "Firebase Firestore");
  }
  for (const rec of firestoreRecords) {
    insertIfValidAndUnique(rec, "Firebase Firestore");
  }
  for (const rec of serverRecords) {
    insertIfValidAndUnique(rec, "Local Seed DB");
  }

  const merged = Array.from(byEmail.values());
  const quality = computeClientQuality(merged);
  return { users: merged, quality };
}

export function computeClientQuality(users) {
  const seenIds = new Set();
  const seenEmails = new Set();
  let duplicateIds = 0;
  let duplicateEmails = 0;
  let missingValueCount = 0;

  for (const user of users) {
    const idKey = String(user?.id ?? "").trim();
    const emailKey = String(user?.email ?? "").trim().toLowerCase();

    if (idKey) {
      if (seenIds.has(idKey)) duplicateIds += 1;
      seenIds.add(idKey);
    }
    if (emailKey) {
      if (seenEmails.has(emailKey)) duplicateEmails += 1;
      seenEmails.add(emailKey);
    }

    for (const field of REQUIRED_FIELDS) {
      const val = user?.[field];
      if (field === "trustedContactsCount") {
        if (typeof val !== "number" || !Number.isFinite(val)) {
          missingValueCount += 1;
        }
      } else if (val === null || val === undefined || String(val).trim() === "") {
        missingValueCount += 1;
      }
    }
  }

  const totalCells = users.length * REQUIRED_FIELDS.length;
  const completenessPercent =
    totalCells === 0
      ? 100
      : Number((((totalCells - missingValueCount) / totalCells) * 100).toFixed(2));

  return {
    totalUsers: users.length,
    duplicateIds,
    duplicateEmails,
    missingValueCount,
    completenessPercent,
    isClean: duplicateIds === 0 && duplicateEmails === 0 && missingValueCount === 0,
  };
}
