"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAgent } from "@bogadoga/agents";
import { requireUser } from "@/lib/auth";

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

const bookSchema = z.object({ bookId: z.string().min(1) });

export async function generateCover(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.extend({ variant: z.coerce.number().int().min(0).max(9).optional() }).parse(Object.fromEntries(formData));
  await runAgent("publish.cover", { bookId: input.bookId, userId: user.id, variant: input.variant });
  revalidatePath(`/studio/books/${input.bookId}`);
}

export async function generateMetadata(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("publish.metadata", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/books/${input.bookId}/vault`);
}

export async function generateFormat(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema
    .extend({ kind: z.enum(["epub", "print_pdf", "large_print", "dyslexia_friendly"]) })
    .parse(Object.fromEntries(formData));
  await runAgent("publish.format", { bookId: input.bookId, userId: user.id, kind: input.kind });
  revalidatePath(`/studio/books/${input.bookId}/vault`);
}

export async function publishSite(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("publish.site", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/books/${input.bookId}`);
}

export async function generateUniverse(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("studio.universe", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/content/${input.bookId}`);
}

export async function generateCourse(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("studio.course", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/content/${input.bookId}`);
}

export async function generateWorkbook(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema.parse(Object.fromEntries(formData));
  await runAgent("studio.workbook", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/content/${input.bookId}`);
}

export async function prepareStorePush(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema
    .extend({ store: z.enum(["draft2digital", "publishdrive", "kdp_assisted", "ingram"]) })
    .parse(Object.fromEntries(formData));
  await runAgent("publish.store_push", {
    bookId: input.bookId,
    userId: user.id,
    store: input.store,
  });
  revalidatePath(`/studio/books/${input.bookId}/vault`);
}

export async function publishNewVersion(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = bookSchema
    .extend({
      changelog: z.string().min(5).max(4000),
      manuscript: z.string().min(20),
      linkedSuggestionIds: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  const linked = input.linkedSuggestionIds
    ? input.linkedSuggestionIds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  await runAgent("publish.version", {
    bookId: input.bookId,
    userId: user.id,
    changelog: input.changelog,
    manuscript: input.manuscript,
    linkedSuggestionIds: linked,
  });
  revalidatePath(`/studio/books/${input.bookId}`);
  revalidatePath(`/book/${input.bookId}`);
}
