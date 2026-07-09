"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getAgent, planAutoLaunch, runPipeline } from "@bogadoga/agents";
import { GENRES, newId, OPERATING_MODES, slugify } from "@bogadoga/core";
import { bookVersions, books, chapters, enqueueJob, getDb, penNames, recordEvent } from "@bogadoga/db";
import { requireUser } from "@/lib/auth";
import { wordCount } from "@/lib/data";

const genreSchema = z.enum(GENRES);
const modeSchema = z.enum(OPERATING_MODES);

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

function parseManuscript(text: string): Array<{ title: string; content: string }> {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];
  const heading = /^(?:#\s+(.+)|chapter\s+([0-9ivxlcdm]+)\b[:.\-\s]*(.*))$/gim;
  const matches = [...normalized.matchAll(heading)];
  if (matches.length === 0) return [{ title: "Chapter 1", content: normalized }];
  const result: Array<{ title: string; content: string }> = [];
  for (let i = 0; i < matches.length; i += 1) {
    const match = matches[i];
    if (!match || match.index === undefined) continue;
    const next = matches[i + 1];
    const start = match.index + match[0].length;
    const end = next?.index ?? normalized.length;
    const numberTitle = match[2] ? `Chapter ${match[2]}${match[3] ? `: ${match[3]}` : ""}` : "";
    const title = (match[1] ?? numberTitle).trim();
    const content = normalized.slice(start, end).trim();
    if (content) result.push({ title: title || `Chapter ${result.length + 1}`, content });
  }
  return result.length ? result : [{ title: "Chapter 1", content: normalized }];
}

export async function createPenName(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      name: z.string().min(2).max(80),
      bio: z.string().max(1000).optional(),
      genreFocus: z.string().max(80).optional(),
    })
    .parse(Object.fromEntries(formData));
  const id = newId("pen");
  getDb()
    .insert(penNames)
    .values({
      id,
      userId: user.id,
      name: input.name,
      slug: `${slugify(input.name)}-${id.slice(-5)}`,
      bio: input.bio ?? "",
      genreFocus: input.genreFocus || null,
      createdAt: Date.now(),
    })
    .run();
  revalidatePath("/studio");
}

export async function uploadManuscript(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      title: z.string().min(2).max(140),
      genre: genreSchema,
      penNameId: z.string().min(1),
      manuscript: z.string().min(20),
      description: z.string().max(3000).optional(),
    })
    .parse(Object.fromEntries(formData));
  const db = getDb();
  const pen = db.select().from(penNames).where(eq(penNames.id, input.penNameId)).all()[0];
  if (!pen || pen.userId !== user.id) throw new Error("Choose one of your pen names.");
  const parsedChapters = parseManuscript(input.manuscript);
  const bookId = newId("bk");
  const versionId = newId("bkv");
  const slug = `${slugify(input.title)}-${bookId.slice(-5)}`;
  db.insert(books)
    .values({
      id: bookId,
      penNameId: pen.id,
      userId: user.id,
      title: input.title,
      slug,
      genre: input.genre,
      description: input.description ?? "",
      currentVersionId: versionId,
      createdAt: Date.now(),
    })
    .run();
  db.insert(bookVersions)
    .values({
      id: versionId,
      bookId,
      versionNumber: 1,
      changelog: "Initial manuscript upload.",
      wordCount: wordCount(input.manuscript),
      createdAt: Date.now(),
    })
    .run();
  parsedChapters.forEach((chapter, index) => {
    db.insert(chapters)
      .values({
        id: newId("ch"),
        bookVersionId: versionId,
        indexNum: index,
        title: chapter.title,
        content: chapter.content,
        wordCount: wordCount(chapter.content),
      })
      .run();
  });
  recordEvent(db, {
    type: "book.uploaded",
    actor: user.id,
    userId: user.id,
    subjectId: bookId,
    summary: `"${input.title}" uploaded with ${parsedChapters.length} chapter${parsedChapters.length === 1 ? "" : "s"}.`,
    payload: { versionId, wordCount: wordCount(input.manuscript) },
  });
  revalidatePath("/studio");
  redirect(`/studio/books/${bookId}`);
}

export async function runGateAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      bookId: z.string().min(1),
      isRerun: z.coerce.boolean().optional(),
      async: z.coerce.boolean().optional(),
    })
    .parse(Object.fromEntries(formData));
  if (input.async) {
    enqueueJob(getDb(), "gate_run", {
      bookId: input.bookId,
      userId: user.id,
      isRerun: input.isRerun ?? false,
    });
  } else {
    await runAgent("gate.run", { bookId: input.bookId, userId: user.id, isRerun: input.isRerun });
  }
  revalidatePath(`/studio/books/${input.bookId}`);
  revalidatePath("/ops");
}

export async function setMode(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ bookId: z.string().min(1), mode: modeSchema }).parse(Object.fromEntries(formData));
  const db = getDb();
  const book = db.select().from(books).where(eq(books.id, input.bookId)).all()[0];
  if (!book || book.userId !== user.id) throw new Error("Book not found.");
  db.update(books).set({ mode: input.mode }).where(eq(books.id, input.bookId)).run();
  revalidatePath(`/studio/books/${input.bookId}`);
}

export async function publishBookAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ bookId: z.string().min(1) }).parse(Object.fromEntries(formData));
  await runAgent("publish.go_live", { bookId: input.bookId, userId: user.id });
  revalidatePath(`/studio/books/${input.bookId}`);
  revalidatePath("/discover");
}

export async function autoLaunchAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ bookId: z.string().min(1) }).parse(Object.fromEntries(formData));
  const book = getDb().select().from(books).where(eq(books.id, input.bookId)).all()[0];
  if (!book || book.userId !== user.id) throw new Error("Book not found.");
  const steps = planAutoLaunch({
    id: book.id,
    userId: user.id,
    genre: book.genre,
    mode: book.mode,
    stageModes: book.stageModes,
    latestGateVerdict: book.latestGateVerdict,
  });
  await runPipeline(steps, { userId: user.id, bookId: book.id });
  revalidatePath(`/studio/books/${book.id}`);
  revalidatePath("/discover");
}
