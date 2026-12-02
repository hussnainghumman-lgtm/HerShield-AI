/**
 * Seed 100 fictional users into Firebase Authentication and Cloud Firestore
 * for HerShield AI (project: hershield-ai-80fbc).
 *
 * Why Admin SDK?
 *   - Enforces owner-only Firestore Security Rules (`request.auth.uid == userId`)
 *     without weakening database security.
 *   - Uses `auth.importUsers()` in one batch to avoid client-side signup rate limits.
 *
 * Usage:
 *   1. Preview generated data without writing to Firebase:
 *        node scripts/seedFictionalUsers.js --dry-run
 *
 *   2. Seed 100 fictional users + trusted contacts into Firebase:
 *        npm install --no-save firebase-admin
 *        GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/seedFictionalUsers.js
 *
 *   3. Remove the 100 seeded fictional users cleanly:
 *        GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json node scripts/seedFictionalUsers.js --cleanup
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { pathToFileURL } from "node:url";

const TOTAL_USERS = 100;
const UID_PREFIX = "hershield-demo-user-";

const FIRST_NAMES = [
  "Amina", "Clara", "Sofia", "Hannah", "Maya", "Nadia", "Elena", "Priya", "Zara", "Leila",
  "Emma", "Mia", "Lina", "Sara", "Nora", "Freya", "Iris", "Chloe", "Ananya", "Fatima",
  "Julia", "Laura", "Tessa", "Kira", "Rhea", "Sana", "Mila", "Rosa", "Vera", "Yara",
];

const LAST_NAMES = [
  "Keller", "Patel", "Weber", "Hassan", "Meyer", "Sharma", "Fischer", "Alvarez", "Bauer", "Khan",
  "Schmidt", "Nguyen", "Becker", "Richter", "Ali", "Wagner", "Hoffmann", "Klein", "Wolf", "Braun",
];

const RELATIONSHIPS = [
  "Sister", "Mother", "Best Friend", "Roommate", "Partner",
  "Colleague", "Cousin", "Neighbor", "Mentor", "Aunt",
];

const CONTACT_FIRST_NAMES = [
  "Daniel", "Rachel", "Lukas", "Farah", "Olivia", "Marcus", "Samira", "Jonas", "Helena", "David",
];

export function buildFictionalUsers(count = TOTAL_USERS) {
  const users = [];
  for (let i = 1; i <= count; i++) {
    const padded = String(i).padStart(3, "0");
    const first = FIRST_NAMES[(i - 1) % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor((i - 1) / FIRST_NAMES.length) % LAST_NAMES.length];
    const fullName = `${first} ${last}`;
    const uid = `${UID_PREFIX}${padded}`;
    const email = `demo.user.${padded}@example.test`;
    const safetyStatus = i % 5 === 0 ? "Needs Check-In (Demo)" : "Safe";

    const c1First = CONTACT_FIRST_NAMES[(i - 1) % CONTACT_FIRST_NAMES.length];
    const c2First = CONTACT_FIRST_NAMES[(i + 3) % CONTACT_FIRST_NAMES.length];

    const contacts = [
      {
        id: `contact-${padded}-1`,
        name: `${c1First} ${last}`,
        relationship: RELATIONSHIPS[(i - 1) % RELATIONSHIPS.length],
        phoneNote: `+49 30 0000 1${padded}`,
        email: `contact1.${padded}@example.test`,
        isPrimary: true,
      },
      {
        id: `contact-${padded}-2`,
        name: `${c2First} ${LAST_NAMES[(i + 5) % LAST_NAMES.length]}`,
        relationship: RELATIONSHIPS[(i + 2) % RELATIONSHIPS.length],
        phoneNote: `+49 30 0000 2${padded}`,
        email: `contact2.${padded}@example.test`,
        isPrimary: false,
      },
    ];

    users.push({ uid, name: fullName, email, safetyStatus, contacts });
  }
  return users;
}

async function run() {
  const args = new Set(process.argv.slice(2));
  const isDryRun = args.has("--dry-run");
  const isCleanup = args.has("--cleanup");
  const fictionalUsers = buildFictionalUsers(TOTAL_USERS);

  if (isDryRun) {
    console.log(`[DRY RUN] Generated ${fictionalUsers.length} fictional users and ${fictionalUsers.length * 2} contacts.`);
    console.log("Sample #001:", JSON.stringify(fictionalUsers[0], null, 2));
    console.log("Sample #100:", JSON.stringify(fictionalUsers[99], null, 2));
    return;
  }

  const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (!credPath || !fs.existsSync(path.resolve(credPath))) {
    console.error("Missing Firebase service account JSON.");
    console.error("Set GOOGLE_APPLICATION_CREDENTIALS=./serviceAccountKey.json (downloaded from Firebase Console -> Project Settings -> Service Accounts).");
    process.exit(1);
  }

  let initializeApp, cert, getAuth, getFirestore, Timestamp;
  try {
    ({ initializeApp, cert } = await import("firebase-admin/app"));
    ({ getAuth } = await import("firebase-admin/auth"));
    ({ getFirestore, Timestamp } = await import("firebase-admin/firestore"));
  } catch {
    console.error("firebase-admin is not installed. Run: npm install --no-save firebase-admin");
    process.exit(1);
  }

  const serviceAccount = JSON.parse(fs.readFileSync(path.resolve(credPath), "utf8"));
  initializeApp({ credential: cert(serviceAccount) });

  const auth = getAuth();
  const db = getFirestore();

  if (isCleanup) {
    console.log(`Removing up to ${TOTAL_USERS} seeded fictional users...`);
    const uids = fictionalUsers.map((u) => u.uid);
    const authResult = await auth.deleteUsers(uids);
    console.log(`Auth deleted: ${authResult.successCount}, errors: ${authResult.failureCount}`);

    for (const u of fictionalUsers) {
      const batch = db.batch();
      for (const c of u.contacts) {
        batch.delete(db.doc(`users/${u.uid}/contacts/${c.id}`));
      }
      batch.delete(db.doc(`users/${u.uid}`));
      await batch.commit();
    }
    console.log("Cleanup complete.");
    return;
  }

  // 1. Import 100 fictional Auth users cleanly in one batch using scrypt hashes
  const passwordSeed = process.env.SEED_DEMO_PASSWORD || crypto.randomBytes(16).toString("hex");
  const authImportRecords = fictionalUsers.map((u) => {
    const salt = crypto.randomBytes(16);
    const derived = crypto.scryptSync(passwordSeed, salt, 32, { N: 16384, r: 8, p: 1 });
    return {
      uid: u.uid,
      email: u.email,
      displayName: u.name,
      emailVerified: true,
      passwordHash: derived,
      passwordSalt: salt,
    };
  });

  const importRes = await auth.importUsers(authImportRecords, {
    hash: {
      algorithm: "STANDARD_SCRYPT",
      memoryCost: 16384,
      parallelization: 1,
      blockSize: 8,
      derivedKeyLength: 32,
    },
  });

  console.log(`Firebase Auth imported ${importRes.successCount}/${TOTAL_USERS} users (errors: ${importRes.failureCount}).`);
  if (importRes.errors?.length) {
    console.warn("First Auth import warning:", importRes.errors[0].error.message);
  }

  // 2. Write Firestore users/{uid} + users/{uid}/contacts/{contactId} in batches (<= 450 ops/batch)
  let batch = db.batch();
  let opCount = 0;

  for (const u of fictionalUsers) {
    const now = Timestamp.now();
    const userDoc = {
      name: u.name,
      email: u.email,
      safetyStatus: u.safetyStatus,
      createdAt: now,
    };
    if (u.safetyStatus !== "Safe") {
      userDoc.lastCheckIn = now;
    }

    batch.set(db.doc(`users/${u.uid}`), userDoc);
    opCount++;

    for (const c of u.contacts) {
      batch.set(db.doc(`users/${u.uid}/contacts/${c.id}`), {
        name: c.name,
        relationship: c.relationship,
        phoneNote: c.phoneNote,
        email: c.email,
        isPrimary: c.isPrimary,
        createdAt: now,
      });
      opCount++;
    }

    if (opCount >= 420) {
      await batch.commit();
      batch = db.batch();
      opCount = 0;
    }
  }

  if (opCount > 0) {
    await batch.commit();
  }

  console.log(`Seeded ${TOTAL_USERS} Firestore user profiles and ${TOTAL_USERS * 2} trusted contacts into project ${serviceAccount.project_id}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  run().catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
}
