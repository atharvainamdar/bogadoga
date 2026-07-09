import { integer, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const emailLists = sqliteTable("email_lists", {
  id: text("id").primaryKey(),
  penNameId: text("pen_name_id").notNull(),
  name: text("name").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const subscribers = sqliteTable(
  "subscribers",
  {
    id: text("id").primaryKey(),
    listId: text("list_id").notNull(),
    email: text("email").notNull(),
    name: text("name").notNull().default(""),
    source: text("source").notNull().default("site"), // site | magnet | arc | import
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("subscribers_list_email_idx").on(t.listId, t.email)],
);

export const emailSequences = sqliteTable("email_sequences", {
  id: text("id").primaryKey(),
  penNameId: text("pen_name_id").notNull(),
  bookId: text("book_id"),
  name: text("name").notNull(),
  kind: text("kind").notNull(), // welcome | launch | magnet | challenge
  emails: text("emails", { mode: "json" })
    .$type<Array<{ subject: string; body: string; dayOffset: number }>>()
    .notNull()
    .default([]),
  status: text("status").notNull().default("draft"), // draft | active | paused
  createdAt: integer("created_at").notNull(),
});

export const socialAccounts = sqliteTable("social_accounts", {
  id: text("id").primaryKey(),
  penNameId: text("pen_name_id").notNull(),
  platform: text("platform").notNull(), // instagram|facebook|x|tiktok|linkedin|youtube
  handle: text("handle").notNull(),
  status: text("status").notNull().default("connected"), // connected | mock | revoked
  createdAt: integer("created_at").notNull(),
});

export const socialPosts = sqliteTable(
  "social_posts",
  {
    id: text("id").primaryKey(),
    penNameId: text("pen_name_id").notNull(),
    bookId: text("book_id"),
    platform: text("platform").notNull(),
    content: text("content").notNull(),
    scheduledAt: integer("scheduled_at").notNull(),
    status: text("status").notNull().default("scheduled"), // scheduled | published | failed | canceled
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("social_posts_pen_idx").on(t.penNameId)],
);

export const arcTeams = sqliteTable("arc_teams", {
  id: text("id").primaryKey(),
  penNameId: text("pen_name_id").notNull(),
  imprintId: text("imprint_id"),
  name: text("name").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const arcMembers = sqliteTable("arc_members", {
  id: text("id").primaryKey(),
  teamId: text("team_id").notNull(),
  email: text("email").notNull(),
  name: text("name").notNull().default(""),
  status: text("status").notNull().default("invited"), // invited | copy_sent | reviewed
  createdAt: integer("created_at").notNull(),
});

export const adCampaigns = sqliteTable("ad_campaigns", {
  id: text("id").primaryKey(),
  penNameId: text("pen_name_id").notNull(),
  bookId: text("book_id").notNull(),
  platform: text("platform").notNull(), // amazon | meta | tiktok
  name: text("name").notNull(),
  /** Ready-to-push campaign spec: audiences, creatives, budgets. */
  spec: text("spec", { mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
  /** Always the author's ad account — platform spend is forbidden (core guard). */
  spendAccount: text("spend_account").notNull().default("author"),
  dailyBudgetCents: integer("daily_budget_cents").notNull().default(500),
  status: text("status").notNull().default("draft"), // draft | ready | pushed | live | paused
  createdAt: integer("created_at").notNull(),
});

export const launchPlans = sqliteTable("launch_plans", {
  id: text("id").primaryKey(),
  bookId: text("book_id").notNull(),
  items: text("items", { mode: "json" })
    .$type<Array<{ day: number; phase: string; title: string; detail: string; done: boolean }>>()
    .notNull()
    .default([]),
  status: text("status").notNull().default("active"), // active | completed | paused
  createdAt: integer("created_at").notNull(),
});

export const royaltyEntries = sqliteTable(
  "royalty_entries",
  {
    id: text("id").primaryKey(),
    penNameId: text("pen_name_id").notNull(),
    bookId: text("book_id"),
    kind: text("kind").notNull(), // income | expense
    source: text("source").notNull(), // kdp | d2d | apple | direct | ads | isbn | freelance | orchestration
    periodMonth: text("period_month").notNull(), // "2026-07"
    amountCents: integer("amount_cents").notNull(),
    units: integer("units").notNull().default(0),
    importedAt: integer("imported_at").notNull(),
  },
  (t) => [index("royalty_pen_idx").on(t.penNameId)],
);
