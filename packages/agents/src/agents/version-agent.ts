import { z } from "zod";
import { eq } from "drizzle-orm";
import { ID_PREFIXES, newId } from "@bogadoga/core";
import {
  books,
  bookVersions,
  chapters,
  chargeOrchestration,
  getDb,
  recordEvent,
  suggestions,
} from "@bogadoga/db";
import type { AgentTool } from "./types";

/**
 * Version Trail: publish a new manuscript version, optionally linking accepted suggestions.
 * Does not auto-re-gate; author must run the gate again before the new version can re-seal.
 */
export const versionPublishAgent: AgentTool<
  {
    bookId: string;
    userId: string;
    changelog: string;
    manuscript: string;
    linkedSuggestionIds?: string[];
  },
  { versionId: string; versionNumber: number }
> = {
  name: "publish.version",
  description: "Publish a new book version with changelog and linked suggestions (Version Trail).",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    changelog: z.string().min(5).max(4000),
    manuscript: z.string().min(20),
    linkedSuggestionIds: z.array(z.string()).optional(),
  }),
  async run({ bookId, userId, changelog, manuscript, linkedSuggestionIds }) {
    const db = getDb();
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book) throw new Error("Book not found.");
    if (book.userId !== userId) throw new Error("Not your book.");

    const existing = db.select().from(bookVersions).where(eq(bookVersions.bookId, bookId)).all();
    const versionNumber = existing.length + 1;
    const versionId = newId(ID_PREFIXES.bookVersion);

    // Parse chapters (same heading rules as upload)
    const normalized = manuscript.replace(/\r\n/g, "\n").trim();
    const heading = /^(?:#\s+(.+)|chapter\s+([0-9ivxlcdm]+)\b[:.\-\s]*(.*))$/gim;
    const matches = [...normalized.matchAll(heading)];
    const parsed: Array<{ title: string; content: string }> = [];
    if (matches.length === 0) {
      parsed.push({ title: "Chapter 1", content: normalized });
    } else {
      for (let i = 0; i < matches.length; i++) {
        const match = matches[i]!;
        const next = matches[i + 1];
        const start = (match.index ?? 0) + match[0].length;
        const end = next?.index ?? normalized.length;
        const numberTitle = match[2] ? `Chapter ${match[2]}${match[3] ? `: ${match[3]}` : ""}` : "";
        const title = (match[1] ?? numberTitle).trim() || `Chapter ${parsed.length + 1}`;
        const content = normalized.slice(start, end).trim();
        if (content) parsed.push({ title, content });
      }
    }

    const wordCount = parsed.reduce((n, c) => n + c.content.split(/\s+/).filter(Boolean).length, 0);
    const linked = linkedSuggestionIds ?? [];
    const now = Date.now();

    db.insert(bookVersions)
      .values({
        id: versionId,
        bookId,
        versionNumber,
        changelog,
        linkedSuggestionIds: linked,
        wordCount,
        createdAt: now,
        publishedAt: book.status === "published" ? now : null,
      })
      .run();

    parsed.forEach((ch, indexNum) => {
      db.insert(chapters)
        .values({
          id: newId(ID_PREFIXES.chapter),
          bookVersionId: versionId,
          indexNum,
          title: ch.title,
          content: ch.content,
          wordCount: ch.content.split(/\s+/).filter(Boolean).length,
        })
        .run();
    });

    // New version invalidates prior seal until re-gated
    db.update(books)
      .set({
        currentVersionId: versionId,
        status: book.status === "published" ? "draft" : "draft",
        latestGateVerdict: null,
        sealGrantedAt: null,
      })
      .where(eq(books.id, bookId))
      .run();

    for (const sugId of linked) {
      db.update(suggestions)
        .set({ status: "accepted", resolvedInVersionId: versionId })
        .where(eq(suggestions.id, sugId))
        .run();
    }

    chargeOrchestration(db, {
      action: "version_republish",
      userId,
      subjectId: bookId,
      actor: "agent:publish",
      detail: `${book.title} v${versionNumber}`,
    });
    recordEvent(db, {
      type: "book.version.published",
      actor: userId,
      userId,
      subjectId: bookId,
      summary: `Version ${versionNumber} of "${book.title}" — ${changelog.slice(0, 120)}`,
      payload: { versionId, versionNumber, linkedSuggestionIds: linked },
    });

    return { versionId, versionNumber };
  },
};
