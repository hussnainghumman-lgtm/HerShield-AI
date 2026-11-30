import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_DIR = path.resolve(__dirname, "../data");
const DB_FILE = path.join(DB_DIR, "users-db.json");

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

const FIRST_NAMES = [
  "Aanya", "Elena", "Maya", "Sofia", "Nadia", "Hannah", "Priya", "Clara", "Zara", "Lina",
  "Amira", "Freya", "Kira", "Leila", "Nora", "Sana", "Mina", "Eva", "Tessa", "Rhea",
];

const LAST_NAMES = [
  "Sharma", "Muller", "Lin", "Weber", "Patel", "Schmidt", "Kowalski", "Hassan", "Fischer", "Rao",
];

const CITIES = [
  "Berlin", "Munich", "Hamburg", "Cologne", "Frankfurt",
  "Stuttgart", "Dusseldorf", "Leipzig", "Bremen", "Dresden",
];

const AGE_GROUPS = ["18-24", "25-34", "35-44", "45-54", "55+"];
const SAFETY_STATUSES = ["Safe", "Safe", "Safe", "Check-In Scheduled"];
const MODULES = [
  "AI Safety Assistant",
  "Trusted Contacts",
  "Location & Nearby Help",
  "Education Hub",
  "Women's Health Hub",
];

export function generateSeedUsers(count = 100) {
  const users = [];
  const baseDate = new Date("2026-01-05T00:00:00Z");

  for (let i = 0; i < count; i += 1) {
    const num = String(i + 1).padStart(3, "0");
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[Math.floor(i / FIRST_NAMES.length) % LAST_NAMES.length];
    const name = `${first} ${last}`;
    const email = `${first.toLowerCase()}.${last.toLowerCase()}.${num}@example.org`;
    const joinDate = new Date(baseDate.getTime() + i * 2 * 24 * 60 * 60 * 1000);

    users.push({
      id: `USR-${num}`,
      name,
      email,
      city: CITIES[i % CITIES.length],
      ageGroup: AGE_GROUPS[i % AGE_GROUPS.length],
      safetyStatus: SAFETY_STATUSES[i % SAFETY_STATUSES.length],
      trustedContactsCount: (i % 4) + 1,
      preferredModule: MODULES[i % MODULES.length],
      joinedAt: joinDate.toISOString().slice(0, 10),
    });
  }

  return users;
}

export function validateUserRecord(record) {
  const errors = [];
  if (!record || typeof record !== "object") {
    return ["Invalid user payload."];
  }

  for (const field of REQUIRED_FIELDS) {
    const val = record[field];
    if (field === "trustedContactsCount") {
      if (typeof val !== "number" || !Number.isInteger(val) || val < 1) {
        errors.push("trustedContactsCount must be an integer >= 1.");
      }
    } else if (typeof val !== "string" || val.trim().length === 0) {
      errors.push(`${field} is required and cannot be empty.`);
    }
  }

  if (typeof record.email === "string" && record.email.trim()) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(record.email.trim());
    if (!emailOk) {
      errors.push("email must be a valid email address.");
    }
  }

  return errors;
}

export function computeDataQuality(users) {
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
    requiredFieldsCount: REQUIRED_FIELDS.length,
    duplicateIds,
    duplicateEmails,
    missingValueCount,
    completenessPercent,
    isClean: duplicateIds === 0 && duplicateEmails === 0 && missingValueCount === 0,
  };
}

function writeUsersFile(users) {
  if (!fs.existsSync(DB_DIR)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2), "utf8");
}

export function loadUsersDb() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const seeded = generateSeedUsers(100);
      writeUsersFile(seeded);
      return seeded;
    }
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const seeded = generateSeedUsers(100);
      writeUsersFile(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = generateSeedUsers(100);
    writeUsersFile(seeded);
    return seeded;
  }
}

export function addUserToDb(input) {
  const users = loadUsersDb();

  const nextIndex =
    users.reduce((max, u) => {
      const match = /^USR-(\d+)$/.exec(String(u.id || ""));
      return match ? Math.max(max, Number(match[1])) : max;
    }, 0) + 1;

  const candidate = {
    id: `USR-${String(nextIndex).padStart(3, "0")}`,
    name: typeof input?.name === "string" ? input.name.trim() : "",
    email: typeof input?.email === "string" ? input.email.trim().toLowerCase() : "",
    city: typeof input?.city === "string" ? input.city.trim() : "",
    ageGroup: typeof input?.ageGroup === "string" ? input.ageGroup.trim() : "",
    safetyStatus: typeof input?.safetyStatus === "string" ? input.safetyStatus.trim() : "",
    trustedContactsCount: Number(input?.trustedContactsCount),
    preferredModule:
      typeof input?.preferredModule === "string" ? input.preferredModule.trim() : "",
    joinedAt:
      typeof input?.joinedAt === "string" && input.joinedAt.trim()
        ? input.joinedAt.trim()
        : new Date().toISOString().slice(0, 10),
  };

  const errors = validateUserRecord(candidate);
  if (errors.length > 0) {
    return { status: 400, error: errors[0], errors };
  }

  const emailExists = users.some(
    (u) => String(u.email).trim().toLowerCase() === candidate.email
  );
  if (emailExists) {
    return {
      status: 409,
      error: `Duplicate email rejected: "${candidate.email}" already exists in the database.`,
    };
  }

  const updated = [candidate, ...users];
  writeUsersFile(updated);
  return {
    status: 201,
    user: candidate,
    users: updated,
    quality: computeDataQuality(updated),
  };
}

export function removeUserFromDb(id) {
  const users = loadUsersDb();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length === users.length) {
    return { status: 404, error: "User record not found." };
  }
  writeUsersFile(filtered);
  return {
    status: 200,
    users: filtered,
    quality: computeDataQuality(filtered),
  };
}

export function resetUsersDb() {
  const seeded = generateSeedUsers(100);
  writeUsersFile(seeded);
  return {
    users: seeded,
    quality: computeDataQuality(seeded),
  };
}
