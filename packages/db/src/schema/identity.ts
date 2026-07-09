import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const users = sqliteTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull(),
    displayName: text("display_name").notNull(),
    role: text("role").notNull().default("both"), // author | reader | both
    verificationTier: text("verification_tier").notNull().default("none"), // none | email | identity
    membershipStatus: text("membership_status").notNull().default("guest"), // guest | member | past_due | canceled
    membershipRenewsAt: integer("membership_renews_at"), // epoch ms
    stripeCustomerId: text("stripe_customer_id"),
    /** Pen-name privacy: legal name never shown publicly when true. */
    penPrivacyMode: integer("pen_privacy_mode", { mode: "boolean" }).notNull().default(true),
    trustedReaderScore: integer("trusted_reader_score").notNull().default(0),
    onboardingStage: integer("onboarding_stage").notNull().default(0), // 0 arrive .. 4 serious
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("users_email_idx").on(t.email)],
);

export const sessions = sqliteTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  expiresAt: integer("expires_at").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const penNames = sqliteTable(
  "pen_names",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    imprintId: text("imprint_id"),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    bio: text("bio").notNull().default(""),
    avatarColor: text("avatar_color").notNull().default("#b45309"),
    brandVoice: text("brand_voice").notNull().default(""),
    genreFocus: text("genre_focus"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("pen_names_slug_idx").on(t.slug)],
);

export const imprints = sqliteTable(
  "imprints",
  {
    id: text("id").primaryKey(),
    ownerUserId: text("owner_user_id").notNull(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("imprints_slug_idx").on(t.slug)],
);

export const imprintMembers = sqliteTable("imprint_members", {
  id: text("id").primaryKey(),
  imprintId: text("imprint_id").notNull(),
  userId: text("user_id").notNull(),
  role: text("role").notNull().default("author"), // owner | marketer | designer | author
  createdAt: integer("created_at").notNull(),
});

export const byokKeys = sqliteTable("byok_keys", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  partner: text("partner").notNull(), // elevenlabs | openai | anthropic | image | video
  label: text("label").notNull(),
  /** XOR-obfuscated at rest locally; swap for KMS in production. */
  encryptedKey: text("encrypted_key").notNull(),
  createdAt: integer("created_at").notNull(),
});
