"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getAgent } from "@bogadoga/agents";
import { newId } from "@bogadoga/core";
import { books, getDb, socialAccounts } from "@bogadoga/db";
import { requireUser } from "@/lib/auth";

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

const bookSchema = z.object({ bookId: z.string().min(1) });

export async function generateEmails(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.extend({ kind: z.enum(["welcome", "launch"]).default("launch") }).parse(Object.fromEntries(formData));
  await runAgent("marketing.email_sequence", { bookId: input.bookId, userId: user.id, kind: input.kind });
  revalidatePath(`/studio/agency/${input.bookId}`);
}

export async function generateSocial(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("marketing.social_batch", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/agency/${input.bookId}`);
}

export async function generateAds(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.extend({ platform: z.enum(["amazon", "meta", "tiktok"]).default("meta") }).parse(Object.fromEntries(formData));
  await runAgent("marketing.ads_campaign", { bookId: input.bookId, userId: user.id, platform: input.platform });
  revalidatePath(`/studio/agency/${input.bookId}`);
}

export async function generateLaunchPlan(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("marketing.launch_calendar", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/agency/${input.bookId}`);
}

export async function sendArcBatch(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema
    .extend({
      teamName: z.string().max(80).optional(),
      memberEmails: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  const emails = (input.memberEmails ?? "")
    .split(/[\s,;]+/)
    .map((email) => email.trim())
    .filter(Boolean);
  await runAgent("marketing.arc_batch", {
    bookId: input.bookId,
    userId: user.id,
    teamName: input.teamName || undefined,
    memberEmails: emails.length ? emails : undefined,
  });
  revalidatePath(`/studio/agency/${input.bookId}`);
}

export async function connectSocialMock(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema
    .extend({
      platform: z.enum(["instagram", "facebook", "x", "tiktok", "linkedin", "youtube"]),
      handle: z.string().min(2).max(80),
    })
    .parse(Object.fromEntries(formData));
  const db = getDb();
  const book = db.select().from(books).where(eq(books.id, input.bookId)).all()[0];
  if (!book || book.userId !== user.id) throw new Error("Book not found.");
  db.insert(socialAccounts)
    .values({
      id: newId("soc"),
      penNameId: book.penNameId,
      platform: input.platform,
      handle: input.handle,
      status: "mock",
      createdAt: Date.now(),
    })
    .run();
  revalidatePath(`/studio/agency/${input.bookId}`);
}
