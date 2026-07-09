import { integer, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const universes = sqliteTable(
  "universes",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    penNameId: text("pen_name_id").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull().default(""),
    status: text("status").notNull().default("draft"), // draft | live
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("universes_slug_idx").on(t.slug)],
);

export const universeEntries = sqliteTable(
  "universe_entries",
  {
    id: text("id").primaryKey(),
    universeId: text("universe_id").notNull(),
    kind: text("kind").notNull(), // character | place | timeline | glossary | lore | theory
    title: text("title").notNull(),
    body: text("body").notNull(),
    /** Chapter index a reader must pass before this entry unspoilers. */
    spoilerGateChapter: integer("spoiler_gate_chapter").notNull().default(0),
    canon: integer("canon", { mode: "boolean" }).notNull().default(true),
    contributorUserId: text("contributor_user_id"), // set for reader theories
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("universe_entries_uni_idx").on(t.universeId)],
);

export const courses = sqliteTable(
  "courses",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    penNameId: text("pen_name_id").notNull(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    description: text("description").notNull().default(""),
    priceCents: integer("price_cents").notNull().default(4900),
    status: text("status").notNull().default("draft"), // draft | live
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("courses_slug_idx").on(t.slug)],
);

export const courseLessons = sqliteTable(
  "course_lessons",
  {
    id: text("id").primaryKey(),
    courseId: text("course_id").notNull(),
    moduleIndex: integer("module_index").notNull(),
    moduleTitle: text("module_title").notNull(),
    lessonIndex: integer("lesson_index").notNull(),
    title: text("title").notNull(),
    content: text("content").notNull(),
    exercise: text("exercise").notNull().default(""),
    quiz: text("quiz", { mode: "json" })
      .$type<Array<{ question: string; options: string[]; answerIndex: number }>>()
      .notNull()
      .default([]),
  },
  (t) => [index("course_lessons_course_idx").on(t.courseId)],
);

export const contentArtifacts = sqliteTable("content_artifacts", {
  id: text("id").primaryKey(),
  bookId: text("book_id").notNull(),
  kind: text("kind").notNull(), // workbook | challenge | talk_outline | podcast_pack | serialization
  title: text("title").notNull(),
  body: text("body").notNull(), // markdown artifact
  createdAt: integer("created_at").notNull(),
});
