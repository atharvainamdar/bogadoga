import { z } from "zod";
import { eq } from "drizzle-orm";
import { ID_PREFIXES, INSTRUCTIONAL_GENRES, newId, slugify, UNIVERSE_GENRES } from "@bogadoga/core";
import {
  books,
  chapters,
  chargeOrchestration,
  contentArtifacts,
  courseLessons,
  courses,
  getDb,
  penNames,
  recordEvent,
  universeEntries,
  universes,
} from "@bogadoga/db";
import { generateUniverse } from "../generation/universe";
import { generateCourse } from "../generation/course";
import type { BookContext } from "../generation/context";
import type { AgentTool } from "./types";

async function loadCtx(bookId: string) {
  const db = getDb();
  const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
  if (!book) throw new Error("Book not found.");
  const pen = db.select().from(penNames).where(eq(penNames.id, book.penNameId)).all()[0]!;
  const chs = book.currentVersionId
    ? db.select().from(chapters).where(eq(chapters.bookVersionId, book.currentVersionId)).all()
    : [];
  const ctx: BookContext = {
    bookId: book.id,
    title: book.title,
    genre: book.genre as BookContext["genre"],
    penName: pen.name,
    penSlug: pen.slug,
    bookSlug: book.slug,
    description: book.description,
    seriesName: book.seriesName,
    chapterTitles: chs.map((c) => c.title),
    openingSample: chs
      .slice(0, 2)
      .map((c) => c.content)
      .join("\n\n")
      .slice(0, 4000),
    brandVoice: pen.brandVoice,
  };
  return { book, ctx };
}

export const universeAgent: AgentTool<{ bookId: string; userId: string }, { universeId: string }> = {
  name: "studio.universe",
  description: "Create a Book Universe hub from a world-rich manuscript.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    if (!UNIVERSE_GENRES.has(book.genre as never) && book.mode === "auto") {
      // Still allow explicit Manual request; Auto would have skipped.
    }
    const drafts = await generateUniverse(ctx);
    const universeId = newId(ID_PREFIXES.universe);
    const slug = slugify(`${book.slug}-universe`);
    db.insert(universes)
      .values({
        id: universeId,
        bookId,
        penNameId: book.penNameId,
        title: `The World of ${book.title}`,
        slug,
        description: `World hub for ${book.title} — characters, places, timeline, lore.`,
        status: "live",
        createdAt: Date.now(),
      })
      .run();
    for (const d of drafts) {
      db.insert(universeEntries)
        .values({
          id: newId(ID_PREFIXES.universeEntry),
          universeId,
          kind: d.kind,
          title: d.title,
          body: d.body,
          spoilerGateChapter: d.spoilerGateChapter,
          canon: true,
          createdAt: Date.now(),
        })
        .run();
    }
    chargeOrchestration(db, {
      action: "universe_create",
      userId,
      subjectId: bookId,
      actor: "agent:studio",
      detail: book.title,
    });
    recordEvent(db, {
      type: "universe.created",
      actor: "agent:studio",
      userId,
      subjectId: bookId,
      summary: `Book Universe created for "${book.title}"`,
      payload: { universeId, entryCount: drafts.length },
    });
    return { universeId };
  },
};

export const courseAgent: AgentTool<{ bookId: string; userId: string }, { courseId: string }> = {
  name: "studio.course",
  description: "Generate a course curriculum from an instructional book.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    void INSTRUCTIONAL_GENRES; // genre-smart Auto suggestions use this set in the OS
    const draft = await generateCourse(ctx);
    const courseId = newId(ID_PREFIXES.course);
    const slug = slugify(`${book.slug}-course`);
    db.insert(courses)
      .values({
        id: courseId,
        bookId,
        penNameId: book.penNameId,
        title: draft.title,
        slug,
        description: draft.description,
        priceCents: 4900,
        status: "draft",
        createdAt: Date.now(),
      })
      .run();
    draft.modules.forEach((mod, mi) => {
      mod.lessons.forEach((lesson, li) => {
        db.insert(courseLessons)
          .values({
            id: newId(ID_PREFIXES.courseLesson),
            courseId,
            moduleIndex: mi,
            moduleTitle: mod.title,
            lessonIndex: li,
            title: lesson.title,
            content: lesson.content,
            exercise: lesson.exercise,
            quiz: lesson.quiz,
          })
          .run();
      });
    });
    chargeOrchestration(db, {
      action: "course_generate",
      userId,
      subjectId: bookId,
      actor: "agent:studio",
      detail: book.title,
    });
    recordEvent(db, {
      type: "course.generated",
      actor: "agent:studio",
      userId,
      subjectId: bookId,
      summary: `Course generated from "${book.title}"`,
      payload: { courseId, modules: draft.modules.length },
    });
    return { courseId };
  },
};

export const workbookAgent: AgentTool<{ bookId: string; userId: string }, { artifactId: string }> = {
  name: "studio.workbook",
  description: "Generate a PDF-companion workbook markdown from a nonfiction book.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    const body = [
      `# ${ctx.title} — Workbook`,
      ``,
      `Companion exercises for *${ctx.title}* by ${ctx.penName}.`,
      ``,
      ...ctx.chapterTitles.map(
        (t, i) =>
          `## ${i + 1}. ${t}\n\n1. What is the one idea from this chapter you will use this week?\n2. What will you stop doing?\n3. How will you know it worked?\n`,
      ),
    ].join("\n");
    const artifactId = newId("art");
    db.insert(contentArtifacts)
      .values({
        id: artifactId,
        bookId,
        kind: "workbook",
        title: `${book.title} Workbook`,
        body,
        createdAt: Date.now(),
      })
      .run();
    chargeOrchestration(db, {
      action: "workbook_generate",
      userId,
      subjectId: bookId,
      actor: "agent:studio",
      detail: book.title,
    });
    recordEvent(db, {
      type: "workbook.generated",
      actor: "agent:studio",
      userId,
      subjectId: bookId,
      summary: `Workbook generated for "${book.title}"`,
      payload: { artifactId },
    });
    return { artifactId };
  },
};
