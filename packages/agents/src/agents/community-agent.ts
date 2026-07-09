import { z } from "zod";
import { eq } from "drizzle-orm";
import { assertVerifiedForCommunity, ID_PREFIXES, newId } from "@bogadoga/core";
import {
  books,
  clubPosts,
  getDb,
  recordEvent,
  reviews,
  suggestions,
  users,
} from "@bogadoga/db";
import type { AgentTool } from "./types";

function requireCommunityUser(userId: string) {
  const db = getDb();
  const user = db.select().from(users).where(eq(users.id, userId)).all()[0];
  if (!user) throw new Error("User not found.");
  assertVerifiedForCommunity({
    verificationTier: user.verificationTier as "none" | "email" | "identity",
    membershipActive: user.membershipStatus === "member",
  });
  return user;
}

export const suggestionAgent: AgentTool<
  {
    bookId: string;
    readerUserId: string;
    chapterIndex: number;
    body: string;
    quote?: string;
  },
  { suggestionId: string }
> = {
  name: "community.suggest",
  description: "Leave a chapter-linked suggestion on a sealed book (verified readers only).",
  inputSchema: z.object({
    bookId: z.string(),
    readerUserId: z.string(),
    chapterIndex: z.number().int().min(0),
    body: z.string().min(10).max(4000),
    quote: z.string().max(500).optional(),
  }),
  async run({ bookId, readerUserId, chapterIndex, body, quote }) {
    const db = getDb();
    requireCommunityUser(readerUserId);
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book || book.status !== "published") throw new Error("Suggestions only on published books.");
    const suggestionId = newId(ID_PREFIXES.suggestion);
    db.insert(suggestions)
      .values({
        id: suggestionId,
        bookId,
        readerUserId,
        chapterIndex,
        quote: quote ?? "",
        body,
        status: "open",
        createdAt: Date.now(),
      })
      .run();
    recordEvent(db, {
      type: "suggestion.created",
      actor: readerUserId,
      userId: readerUserId,
      subjectId: bookId,
      summary: `Suggestion on chapter ${chapterIndex + 1} of "${book.title}"`,
      payload: { suggestionId, chapterIndex },
    });
    return { suggestionId };
  },
};

export const resolveSuggestionAgent: AgentTool<
  {
    suggestionId: string;
    authorUserId: string;
    status: "accepted" | "declined" | "discussing";
    response?: string;
    versionId?: string;
  },
  { ok: true }
> = {
  name: "community.resolve_suggestion",
  description: "Author accepts, declines, or discusses a reader suggestion.",
  inputSchema: z.object({
    suggestionId: z.string(),
    authorUserId: z.string(),
    status: z.enum(["accepted", "declined", "discussing"]),
    response: z.string().max(2000).optional(),
    versionId: z.string().optional(),
  }),
  async run({ suggestionId, authorUserId, status, response, versionId }) {
    const db = getDb();
    const sug = db.select().from(suggestions).where(eq(suggestions.id, suggestionId)).all()[0];
    if (!sug) throw new Error("Suggestion not found.");
    const book = db.select().from(books).where(eq(books.id, sug.bookId)).all()[0];
    if (!book || book.userId !== authorUserId) throw new Error("Not your book.");
    db.update(suggestions)
      .set({
        status,
        authorResponse: response ?? null,
        resolvedInVersionId: status === "accepted" ? (versionId ?? null) : null,
      })
      .where(eq(suggestions.id, suggestionId))
      .run();
    recordEvent(db, {
      type: "suggestion.resolved",
      actor: authorUserId,
      userId: authorUserId,
      subjectId: sug.bookId,
      summary: `Suggestion ${status} on "${book.title}"`,
      payload: { suggestionId, status, versionId },
    });
    return { ok: true };
  },
};

export const reviewAgent: AgentTool<
  { bookId: string; readerUserId: string; rating: number; body?: string },
  { reviewId: string }
> = {
  name: "community.review",
  description: "Leave a verified review (1–5) on a published book.",
  inputSchema: z.object({
    bookId: z.string(),
    readerUserId: z.string(),
    rating: z.number().int().min(1).max(5),
    body: z.string().max(4000).optional(),
  }),
  async run({ bookId, readerUserId, rating, body }) {
    const db = getDb();
    requireCommunityUser(readerUserId);
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book || book.status !== "published") throw new Error("Reviews only on published books.");
    const existing = db
      .select()
      .from(reviews)
      .where(eq(reviews.bookId, bookId))
      .all()
      .find((r) => r.readerUserId === readerUserId);
    if (existing) throw new Error("You already reviewed this book.");
    const reviewId = newId(ID_PREFIXES.review);
    db.insert(reviews)
      .values({
        id: reviewId,
        bookId,
        readerUserId,
        rating,
        body: body ?? "",
        createdAt: Date.now(),
      })
      .run();
    recordEvent(db, {
      type: "review.created",
      actor: readerUserId,
      userId: readerUserId,
      subjectId: bookId,
      summary: `Verified review (${rating}/5) on "${book.title}"`,
      payload: { reviewId, rating },
    });
    return { reviewId };
  },
};

/** Lightweight moderation: quarantine posts with obvious toxicity markers. */
export const moderatePostAgent: AgentTool<{ postId: string }, { status: string }> = {
  name: "community.moderate",
  description: "Run moderation on a club post; quarantine severe content.",
  inputSchema: z.object({ postId: z.string() }),
  async run({ postId }) {
    const db = getDb();
    const post = db.select().from(clubPosts).where(eq(clubPosts.id, postId)).all()[0];
    if (!post) throw new Error("Post not found.");
    const toxic = /\b(kill yourself|kys|doxx|doxxing|nazi)\b/i.test(post.body);
    const status = toxic ? "quarantined" : "visible";
    if (toxic) {
      db.update(clubPosts).set({ moderationStatus: status }).where(eq(clubPosts.id, postId)).run();
      recordEvent(db, {
        type: "moderation.action",
        actor: "agent:mod",
        subjectId: postId,
        summary: `Club post quarantined`,
        payload: { postId, reason: "toxicity_heuristic" },
      });
    }
    return { status };
  },
};
