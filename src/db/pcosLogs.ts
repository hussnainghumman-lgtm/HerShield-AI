import { and, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "./index.ts";
import { pcosLogs, users } from "./schema.ts";
import { validatePcosLogInput, PCOS_FOCUS_MODES } from "../../lib/pcosValidation.js";

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({
        uid,
        email: email || `${uid}@users.hershield.local`,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email: email || `${uid}@users.hershield.local`,
        },
      })
      .returning();

    return result[0];
  } catch (error) {
    console.error("Failed to sync user profile in PostgreSQL:", error);
    throw new Error("Unable to access your account record right now.", {
      cause: error,
    });
  }
}

export async function listPcosLogsForUser(
  uid: string,
  email: string,
  filters: { startDate?: string; endDate?: string; focusMode?: string } = {}
) {
  try {
    const userRow = await getOrCreateUser(uid, email);
    const conditions = [eq(pcosLogs.userId, userRow.id)];

    if (filters.startDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.startDate)) {
      conditions.push(gte(pcosLogs.logDate, filters.startDate));
    }
    if (filters.endDate && /^\d{4}-\d{2}-\d{2}$/.test(filters.endDate)) {
      conditions.push(lte(pcosLogs.logDate, filters.endDate));
    }
    if (filters.focusMode && PCOS_FOCUS_MODES.includes(filters.focusMode)) {
      conditions.push(eq(pcosLogs.focusMode, filters.focusMode));
    }

    return await db
      .select({
        id: pcosLogs.id,
        logDate: pcosLogs.logDate,
        cycleDay: pcosLogs.cycleDay,
        painLevel: pcosLogs.painLevel,
        fatigueLevel: pcosLogs.fatigueLevel,
        acneSeverity: pcosLogs.acneSeverity,
        sleepHours: pcosLogs.sleepHours,
        mood: pcosLogs.mood,
        menstrualFlow: pcosLogs.menstrualFlow,
        focusMode: pcosLogs.focusMode,
        createdAt: pcosLogs.createdAt,
      })
      .from(pcosLogs)
      .where(and(...conditions))
      .orderBy(desc(pcosLogs.logDate), desc(pcosLogs.id));
  } catch (error) {
    console.error("Failed to list PCOS symptom logs:", error);
    throw new Error("Unable to load PCOS symptom logs right now.", {
      cause: error,
    });
  }
}

export async function createPcosLogForUser(
  uid: string,
  email: string,
  rawInput: Record<string, unknown>
) {
  const validated = validatePcosLogInput(rawInput);
  if (!validated.ok) {
    const err = new Error(validated.error);
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  try {
    const userRow = await getOrCreateUser(uid, email);
    const inserted = await db
      .insert(pcosLogs)
      .values({
        userId: userRow.id,
        ...validated.data,
      })
      .returning({
        id: pcosLogs.id,
        logDate: pcosLogs.logDate,
        cycleDay: pcosLogs.cycleDay,
        painLevel: pcosLogs.painLevel,
        fatigueLevel: pcosLogs.fatigueLevel,
        acneSeverity: pcosLogs.acneSeverity,
        sleepHours: pcosLogs.sleepHours,
        mood: pcosLogs.mood,
        menstrualFlow: pcosLogs.menstrualFlow,
        focusMode: pcosLogs.focusMode,
        createdAt: pcosLogs.createdAt,
      });

    return inserted[0];
  } catch (error) {
    console.error("Failed to insert PCOS symptom log:", error);
    throw new Error("Unable to save PCOS symptom entry right now.", {
      cause: error,
    });
  }
}

export async function updatePcosLogForUser(
  uid: string,
  email: string,
  logId: number,
  rawInput: Record<string, unknown>
) {
  if (!Number.isInteger(logId) || logId <= 0) {
    const err = new Error("Invalid symptom log ID.");
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  const validated = validatePcosLogInput(rawInput);
  if (!validated.ok) {
    const err = new Error(validated.error);
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  try {
    const userRow = await getOrCreateUser(uid, email);
    const updated = await db
      .update(pcosLogs)
      .set({
        ...validated.data,
      })
      .where(and(eq(pcosLogs.id, logId), eq(pcosLogs.userId, userRow.id)))
      .returning({
        id: pcosLogs.id,
        logDate: pcosLogs.logDate,
        cycleDay: pcosLogs.cycleDay,
        painLevel: pcosLogs.painLevel,
        fatigueLevel: pcosLogs.fatigueLevel,
        acneSeverity: pcosLogs.acneSeverity,
        sleepHours: pcosLogs.sleepHours,
        mood: pcosLogs.mood,
        menstrualFlow: pcosLogs.menstrualFlow,
        focusMode: pcosLogs.focusMode,
        createdAt: pcosLogs.createdAt,
      });

    return updated[0] || null;
  } catch (error) {
    console.error("Failed to update symptom log:", error);
    throw new Error("Unable to update symptom entry right now.", {
      cause: error,
    });
  }
}

export async function deletePcosLogForUser(
  uid: string,
  email: string,
  logId: number
) {
  if (!Number.isInteger(logId) || logId <= 0) {
    const err = new Error("Invalid symptom log ID.");
    (err as Error & { status?: number }).status = 400;
    throw err;
  }

  try {
    const userRow = await getOrCreateUser(uid, email);
    const deleted = await db
      .delete(pcosLogs)
      .where(and(eq(pcosLogs.id, logId), eq(pcosLogs.userId, userRow.id)))
      .returning({ id: pcosLogs.id });

    return deleted.length > 0;
  } catch (error) {
    console.error("Failed to delete PCOS symptom log:", error);
    throw new Error("Unable to remove symptom entry right now.", {
      cause: error,
    });
  }
}

export async function seedSamplePcosLogsForUser(uid: string, email: string) {
  try {
    const userRow = await getOrCreateUser(uid, email);
    const existing = await db
      .select({ id: pcosLogs.id })
      .from(pcosLogs)
      .where(eq(pcosLogs.userId, userRow.id))
      .limit(1);

    if (existing.length > 0) {
      return [];
    }

    const today = new Date();
    const isoDaysAgo = (days: number) => {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - days);
      return d.toISOString().slice(0, 10);
    };

    const samples = [
      {
        userId: userRow.id,
        logDate: isoDaysAgo(14),
        cycleDay: 12,
        painLevel: 0,
        fatigueLevel: 4,
        acneSeverity: 1,
        sleepHours: 7.5,
        mood: "Steady",
        menstrualFlow: "None",
        focusMode: "Cycle",
      },
      {
        userId: userRow.id,
        logDate: isoDaysAgo(10),
        cycleDay: 14,
        painLevel: 3,
        fatigueLevel: null,
        acneSeverity: null,
        sleepHours: 6.5,
        mood: "Tired",
        menstrualFlow: "Spotting",
        focusMode: "Cycle",
      },
      {
        userId: userRow.id,
        logDate: isoDaysAgo(3),
        cycleDay: 15,
        painLevel: 7,
        fatigueLevel: 7,
        acneSeverity: 3,
        sleepHours: 8.0,
        mood: "Steady",
        menstrualFlow: "Medium",
        focusMode: "PCOS",
      },
      {
        userId: userRow.id,
        logDate: isoDaysAgo(1),
        cycleDay: 16,
        painLevel: 1,
        fatigueLevel: 4,
        acneSeverity: 2,
        sleepHours: 7.5,
        mood: "Steady",
        menstrualFlow: "Light",
        focusMode: "PCOS",
      },
    ];

    return await db.insert(pcosLogs).values(samples).returning({
      id: pcosLogs.id,
      logDate: pcosLogs.logDate,
      cycleDay: pcosLogs.cycleDay,
      painLevel: pcosLogs.painLevel,
      fatigueLevel: pcosLogs.fatigueLevel,
      acneSeverity: pcosLogs.acneSeverity,
      sleepHours: pcosLogs.sleepHours,
      mood: pcosLogs.mood,
      menstrualFlow: pcosLogs.menstrualFlow,
      focusMode: pcosLogs.focusMode,
      createdAt: pcosLogs.createdAt,
    });
  } catch (error) {
    console.error("Failed to seed sample PCOS logs:", error);
    throw new Error("Unable to load sample symptom entries right now.", {
      cause: error,
    });
  }
}
