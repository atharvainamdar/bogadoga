import { integer, index, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const suggestions = sqliteTable(
  "suggestions",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    readerUserId: text("reader_user_id").notNull(),
    chapterIndex: integer("chapter_index").notNull(),
    quote: text("quote").notNull().default(""),
    body: text("body").notNull(),
    status: text("status").notNull().default("open"), // open|accepted|declined|discussing
    authorResponse: text("author_response"),
    resolvedInVersionId: text("resolved_in_version_id"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("suggestions_book_idx").on(t.bookId)],
);

export const reviews = sqliteTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    readerUserId: text("reader_user_id").notNull(),
    rating: integer("rating").notNull(), // 1-5
    body: text("body").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("reviews_book_reader_idx").on(t.bookId, t.readerUserId)],
);

export const readingProgress = sqliteTable(
  "reading_progress",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    bookId: text("book_id").notNull(),
    chapterIndex: integer("chapter_index").notNull().default(0),
    percent: integer("percent").notNull().default(0), // 0-100
    finishedAt: integer("finished_at"),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [uniqueIndex("progress_user_book_idx").on(t.userId, t.bookId)],
);

export const shelfItems = sqliteTable(
  "shelf_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    bookId: text("book_id").notNull(),
    shelf: text("shelf").notNull(), // currently_reading | want_to_read | finished
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("shelf_user_book_idx").on(t.userId, t.bookId)],
);

export const follows = sqliteTable(
  "follows",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    penNameId: text("pen_name_id").notNull(),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("follows_user_pen_idx").on(t.userId, t.penNameId)],
);

export const clubs = sqliteTable(
  "clubs",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    genre: text("genre"),
    description: text("description").notNull().default(""),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [uniqueIndex("clubs_slug_idx").on(t.slug)],
);

export const clubPosts = sqliteTable(
  "club_posts",
  {
    id: text("id").primaryKey(),
    clubId: text("club_id").notNull(),
    userId: text("user_id").notNull(),
    bookId: text("book_id"),
    body: text("body").notNull(),
    spoiler: integer("spoiler", { mode: "boolean" }).notNull().default(false),
    moderationStatus: text("moderation_status").notNull().default("visible"), // visible|quarantined|removed
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("club_posts_club_idx").on(t.clubId)],
);

export const qaThreads = sqliteTable(
  "qa_threads",
  {
    id: text("id").primaryKey(),
    bookId: text("book_id").notNull(),
    askerUserId: text("asker_user_id").notNull(),
    question: text("question").notNull(),
    answer: text("answer"),
    answeredAt: integer("answered_at"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("qa_book_idx").on(t.bookId)],
);

export const chatMessages = sqliteTable(
  "chat_messages",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    role: text("role").notNull(), // user | agent
    content: text("content").notNull(),
    /** Optional action chips rendered under agent messages. */
    actions: text("actions", { mode: "json" })
      .$type<Array<{ label: string; href: string }>>()
      .notNull()
      .default([]),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("chat_user_idx").on(t.userId)],
);
