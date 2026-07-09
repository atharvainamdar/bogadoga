import { integer, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const books = sqliteTable(
  "books",
  {
    id: text("id").primaryKey(),
    penNameId: text("pen_name_id").notNull(),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    genre: text("genre").notNull(),
    seriesName: text("series_name"),
    seriesIndex: integer("series_index"),
    status: text("status").notNull().default("draft"), // draft|gating|revise|rejected|passed|published
    aiDisclosure: text("ai_disclosure").notNull().default("human_only"),
    description: text("description").notNull().default(""),
    contentWarnings: text("content_warnings", { mode: "json" }).$type<string[]>().notNull().default([]),
    heatLevel: integer("heat_level"), // 0-5, romance/SFF expectation
    mode: text("mode").notNull().default("auto"), // auto | manual | hybrid
    /** hybrid overrides per stage: { cover: "manual", ads: "auto", ... } */
    stageModes: text("stage_modes", { mode: "json" }).$type<Record<string, string>>().notNull().default({}),
    currentVersionId: text("current_version_id"),
    latestGateRunId: text("latest_gate_run_id"),
    latestGateVerdict: text("latest_gate_verdict"), // pass | revise | reject | null
    sealGrantedAt: integer("seal_granted_at"),
    publishedAt: integer("published_at"),
    priceCents: integer("price_cents").notNull().default(499),
    coverUrl: text("cover_url"),
    coverPrompt: text("cover_prompt"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [
    uniqueIndex("books_slug_idx").on(t.slug),
    index("books_pen_idx").on(t.penNameId),
    index("books_status_idx").on(t.status),
  ],
);

export const bookVersions = sqliteTable(
  "book_versions",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    versionNumber: integer("version_number").notNull(), // 1, 2, 3...
    changelog: text("changelog").notNull().default(""),
    /** Suggestion ids addressed by this version (Version Trail linkage). */
    linkedSuggestionIds: text("linked_suggestion_ids", { mode: "json" }).$type<string[]>().notNull().default([]),
    wordCount: integer("word_count").notNull().default(0),
    createdAt: integer("created_at").notNull(),
    publishedAt: integer("published_at"),
  },
  (t) => [index("book_versions_book_idx").on(t.bookId)],
);

export const chapters = sqliteTable(
  "chapters",
  {
    id: text("id").primaryKey(),
    bookVersionId: text("book_version_id").notNull(),
    indexNum: integer("index_num").notNull(), // 0-based
    title: text("title").notNull(),
    content: text("content").notNull(),
    wordCount: integer("word_count").notNull().default(0),
  },
  (t) => [index("chapters_version_idx").on(t.bookVersionId)],
);

export const gateRuns = sqliteTable(
  "gate_runs",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    bookVersionId: text("book_version_id").notNull(),
    verdict: text("verdict").notNull(), // pass | revise | reject
    aiLikelihood: integer("ai_likelihood").notNull(),
    predictedQuality: integer("predicted_quality").notNull(),
    liveReaderScore: integer("live_reader_score"),
    composite: integer("composite").notNull(),
    checklist: text("checklist", { mode: "json" })
      .$type<Array<{ code: string; title: string; detail: string; chapterIndex?: number; severity: string }>>()
      .notNull()
      .default([]),
    rubricVersion: text("rubric_version").notNull(),
    modelNotes: text("model_notes").notNull().default(""),
    provider: text("provider").notNull().default("mock"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("gate_runs_book_idx").on(t.bookId)],
);

export const metadataPacks = sqliteTable("metadata_packs", {
  id: text("id").primaryKey(),
  bookId: text("book_id").notNull(),
  blurb: text("blurb").notNull(),
  tagline: text("tagline").notNull(),
  categories: text("categories", { mode: "json" }).$type<string[]>().notNull().default([]),
  keywords: text("keywords", { mode: "json" }).$type<string[]>().notNull().default([]),
  backMatter: text("back_matter").notNull().default(""),
  createdAt: integer("created_at").notNull(),
});

export const formatArtifacts = sqliteTable("format_artifacts", {
  id: text("id").primaryKey(),
  bookId: text("book_id").notNull(),
  bookVersionId: text("book_version_id").notNull(),
  kind: text("kind").notNull(), // epub | print_pdf | large_print | dyslexia_friendly
  /** Local artifact path or URL; the Rights Vault serves these. */
  location: text("location").notNull(),
  createdAt: integer("created_at").notNull(),
});

export const storePushes = sqliteTable("store_pushes", {
  id: text("id").primaryKey(),
  bookId: text("book_id").notNull(),
  store: text("store").notNull(), // draft2digital | publishdrive | kdp_assisted | ingram
  mode: text("mode").notNull(), // api | assisted_export
  status: text("status").notNull().default("prepared"), // prepared | pushed | live | failed
  payload: text("payload", { mode: "json" }).$type<Record<string, unknown>>().notNull().default({}),
  createdAt: integer("created_at").notNull(),
});

export const sites = sqliteTable(
  "sites",
  {
    id: text("id").primaryKey(),
    kind: text("kind").notNull(), // book | pen
    subjectId: text("subject_id").notNull(), // bookId or penNameId
    slug: text("slug").notNull(),
    customDomain: text("custom_domain"),
    theme: text("theme").notNull().default("hearth"),
    status: text("status").notNull().default("draft"), // draft | live
    publishedAt: integer("published_at"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("sites_kind_subject_idx").on(t.kind, t.subjectId)],
);
