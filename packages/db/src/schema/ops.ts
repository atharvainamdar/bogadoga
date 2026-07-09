import { integer, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

/**
 * APPEND-ONLY LEDGER. Never UPDATE or DELETE rows in this table.
 * Billing, Version Trail context, agent audit log, and analytics all read from here.
 */
export const events = sqliteTable(
  "events",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(),
    actor: text("actor").notNull(), // userId | "agent:<name>" | "system"
    userId: text("user_id"),
    subjectId: text("subject_id"),
    amountCents: integer("amount_cents"), // signed; negative = charge to user
    summary: text("summary").notNull(),
    payload: text("payload", { mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    index("events_user_idx").on(t.userId),
    index("events_subject_idx").on(t.subjectId),
    index("events_type_idx").on(t.type),
  ],
);

export const jobs = sqliteTable(
  "jobs",
  {
    id: text("id").primaryKey(),
    type: text("type").notNull(), // gate_run | cover_generate | social_publish | email_send | ...
    status: text("status").notNull().default("queued"), // queued|running|succeeded|failed|dead
    payload: text("payload", { mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
    attempts: integer("attempts").notNull().default(0),
    maxAttempts: integer("max_attempts").notNull().default(3),
    runAfter: integer("run_after").notNull(), // epoch ms; backoff pushes this forward
    lastError: text("last_error"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("jobs_status_idx").on(t.status, t.runAfter)],
);

/** Circuit breaker state per job type (self-heal control plane). */
export const circuits = sqliteTable(
  "circuits",
  {
    jobType: text("job_type").primaryKey(),
    state: text("state").notNull().default("closed"), // closed | open | half_open
    failureCount: integer("failure_count").notNull().default(0),
    openedAt: integer("opened_at"),
    updatedAt: integer("updated_at").notNull(),
  },
);

export const incidents = sqliteTable("incidents", {
  id: text("id").primaryKey(),
  kind: text("kind").notNull(), // job_dead | circuit_open | cogs_guard | moderation_spike
  severity: text("severity").notNull().default("warning"), // info | warning | critical
  detail: text("detail").notNull(),
  status: text("status").notNull().default("open"), // open | resolved
  createdAt: integer("created_at").notNull(),
  resolvedAt: integer("resolved_at"),
});

/** Daily COGS guard counters: pause non-essential jobs when budget exceeded. */
export const cogsCounters = sqliteTable(
  "cogs_counters",
  {
    day: text("day").notNull(), // "2026-07-09"
    category: text("category").notNull(), // ai_text | ai_image | email | total
    spentCents: integer("spent_cents").notNull().default(0),
    budgetCents: integer("budget_cents").notNull(),
  },
  (t) => [uniqueIndex("cogs_day_cat_idx").on(t.day, t.category)],
);
