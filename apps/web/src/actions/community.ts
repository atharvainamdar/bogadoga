"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getAgent } from "@bogadoga/agents";
import { newId } from "@bogadoga/core";
import { clubPosts, follows, getDb, qaThreads, readingProgress, shelfItems } from "@bogadoga/db";
import { requireUser } from "@/lib/auth";

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

export async function addSuggestion(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      chapterIndex: z.coerce.number().int().min(0),
      quote: z.string().max(500).optional(),
      body: z.string().min(10).max(4000),
      slug: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  await runAgent("community.suggest", {
    bookId: input.bookId,
    readerUserId: user.id,
    chapterIndex: input.chapterIndex,
    quote: input.quote,
    body: input.body,
  });
  revalidatePath(input.slug ? `/book/${input.slug}` : "/discover");
}

export async function resolveSuggestion(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      suggestionId: z.string().min(1),
      bookId: z.string().min(1),
      status: z.enum(["accepted", "declined", "discussing"]),
      response: z.string().max(2000).optional(),
      versionId: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  await runAgent("community.resolve_suggestion", {
    suggestionId: input.suggestionId,
    authorUserId: user.id,
    status: input.status,
    response: input.response,
    versionId: input.versionId,
  });
  revalidatePath(`/studio/books/${input.bookId}/suggestions`);
}

export async function addReview(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      rating: z.coerce.number().int().min(1).max(5),
      body: z.string().max(4000).optional(),
      slug: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  await runAgent("community.review", {
    bookId: input.bookId,
    readerUserId: user.id,
    rating: input.rating,
    body: input.body,
  });
  revalidatePath(input.slug ? `/book/${input.slug}` : "/discover");
}

export async function updateProgress(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      chapterIndex: z.coerce.number().int().min(0),
      percent: z.coerce.number().int().min(0).max(100),
      slug: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  const db = getDb();
  const existing = db
    .select()
    .from(readingProgress)
    .where(eq(readingProgress.userId, user.id))
    .all()
    .find((row) => row.bookId === input.bookId);
  const now = Date.now();
  if (existing) {
    db.update(readingProgress)
      .set({
        chapterIndex: input.chapterIndex,
        percent: input.percent,
        finishedAt: input.percent >= 100 ? now : existing.finishedAt,
        updatedAt: now,
      })
      .where(eq(readingProgress.id, existing.id))
      .run();
  } else {
    db.insert(readingProgress)
      .values({
        id: newId("rp"),
        userId: user.id,
        bookId: input.bookId,
        chapterIndex: input.chapterIndex,
        percent: input.percent,
        finishedAt: input.percent >= 100 ? now : null,
        updatedAt: now,
      })
      .run();
  }
  revalidatePath(input.slug ? `/read/${input.slug}` : "/library");
}

export async function addToShelf(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      shelf: z.enum(["currently_reading", "want_to_read", "finished"]),
    })
    .parse(Object.fromEntries(formData));
  const db = getDb();
  const existing = db
    .select()
    .from(shelfItems)
    .where(eq(shelfItems.userId, user.id))
    .all()
    .find((row) => row.bookId === input.bookId);
  if (existing) {
    db.update(shelfItems).set({ shelf: input.shelf }).where(eq(shelfItems.id, existing.id)).run();
  } else {
    db.insert(shelfItems)
      .values({ id: newId("shf"), userId: user.id, bookId: input.bookId, shelf: input.shelf, createdAt: Date.now() })
      .run();
  }
  revalidatePath("/library");
}

export async function followPen(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ penNameId: z.string().min(1), slug: z.string().optional() }).parse(Object.fromEntries(formData));
  const db = getDb();
  const existing = db
    .select()
    .from(follows)
    .where(eq(follows.userId, user.id))
    .all()
    .find((row) => row.penNameId === input.penNameId);
  if (!existing) {
    db.insert(follows).values({ id: newId("fol"), userId: user.id, penNameId: input.penNameId, createdAt: Date.now() }).run();
  }
  revalidatePath(input.slug ? `/pen/${input.slug}` : "/discover");
}

export async function createClubPost(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      clubId: z.string().min(1),
      slug: z.string().min(1),
      body: z.string().min(8).max(4000),
      spoiler: z.string().optional(),
      bookId: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  const postId = newId("cp");
  getDb()
    .insert(clubPosts)
    .values({
      id: postId,
      clubId: input.clubId,
      userId: user.id,
      bookId: input.bookId || null,
      body: input.body,
      spoiler: input.spoiler === "true",
      moderationStatus: "visible",
      createdAt: Date.now(),
    })
    .run();
  await runAgent("community.moderate", { postId });
  revalidatePath(`/clubs/${input.slug}`);
}

export async function askQuestion(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      slug: z.string().optional(),
      question: z.string().min(8).max(2000),
    })
    .parse(Object.fromEntries(formData));
  getDb()
    .insert(qaThreads)
    .values({
      id: newId("qa"),
      bookId: input.bookId,
      askerUserId: user.id,
      question: input.question,
      createdAt: Date.now(),
    })
    .run();
  revalidatePath(input.slug ? `/book/${input.slug}` : "/discover");
}
