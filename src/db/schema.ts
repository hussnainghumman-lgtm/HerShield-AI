import { relations, sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  pgTable,
  real,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  uid: text("uid").notNull().unique(),
  email: text("email").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pcosLogs = pgTable(
  "pcos_logs",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .references(() => users.id, { onDelete: "cascade" })
      .notNull(),
    logDate: date("log_date", { mode: "string" }).notNull(),
    cycleDay: integer("cycle_day"),
    painLevel: integer("pain_level"),
    fatigueLevel: integer("fatigue_level"),
    acneSeverity: integer("acne_severity"),
    sleepHours: real("sleep_hours"),
    mood: text("mood"),
    menstrualFlow: text("menstrual_flow"),
    focusMode: text("focus_mode"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    index("pcos_logs_user_date_idx").on(table.userId, table.logDate),
    index("pcos_logs_user_mode_date_idx").on(
      table.userId,
      table.focusMode,
      table.logDate
    ),
    check(
      "pcos_logs_cycle_day_check",
      sql`${table.cycleDay} IS NULL OR (${table.cycleDay} >= 1 AND ${table.cycleDay} <= 180)`
    ),
    check(
      "pcos_logs_pain_level_check",
      sql`${table.painLevel} IS NULL OR (${table.painLevel} >= 0 AND ${table.painLevel} <= 10)`
    ),
    check(
      "pcos_logs_fatigue_level_check",
      sql`${table.fatigueLevel} IS NULL OR (${table.fatigueLevel} >= 0 AND ${table.fatigueLevel} <= 10)`
    ),
    check(
      "pcos_logs_acne_severity_check",
      sql`${table.acneSeverity} IS NULL OR (${table.acneSeverity} >= 0 AND ${table.acneSeverity} <= 5)`
    ),
    check(
      "pcos_logs_sleep_hours_check",
      sql`${table.sleepHours} IS NULL OR (${table.sleepHours} >= 0 AND ${table.sleepHours} <= 24)`
    ),
    check(
      "pcos_logs_menstrual_flow_check",
      sql`${table.menstrualFlow} IS NULL OR ${table.menstrualFlow} IN ('None', 'Spotting', 'Light', 'Medium', 'Heavy')`
    ),
    check(
      "pcos_logs_focus_mode_v2_check",
      sql`${table.focusMode} IS NULL OR ${table.focusMode} IN ('Cycle', 'PCOS', 'Perimenopause', 'Postpartum')`
    ),
  ]
);

export const usersRelations = relations(users, ({ many }) => ({
  pcosLogs: many(pcosLogs),
}));

export const pcosLogsRelations = relations(pcosLogs, ({ one }) => ({
  user: one(users, {
    fields: [pcosLogs.userId],
    references: [users.id],
  }),
}));
