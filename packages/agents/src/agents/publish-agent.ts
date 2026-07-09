import { z } from "zod";
import { eq } from "drizzle-orm";
import { assertPublishable, ID_PREFIXES, newId, slugify } from "@bogadoga/core";
import {
  books,
  bookVersions,
  chapters,
  chargeOrchestration,
  formatArtifacts,
  getDb,
  metadataPacks,
  penNames,
  recordEvent,
  sites,
} from "@bogadoga/db";
import { getImageProvider } from "../providers/registry";
import { generateMetadataPack } from "../generation/metadata";
import { formatBook } from "../generation/formatting";
import type { BookContext } from "../generation/context";
import type { AgentTool } from "./types";

async function loadBookContext(bookId: string): Promise<{ ctx: BookContext; book: typeof books.$inferSelect }> {
  const db = getDb();
  const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
  if (!book) throw new Error(`Book not found: ${bookId}`);
  const pen = db.select().from(penNames).where(eq(penNames.id, book.penNameId)).all()[0];
  if (!pen) throw new Error("Pen name missing.");
  const versionId = book.currentVersionId;
  const chs = versionId
    ? db.select().from(chapters).where(eq(chapters.bookVersionId, versionId)).all().sort((a, b) => a.indexNum - b.indexNum)
    : [];
  const openingSample = chs
    .slice(0, 2)
    .map((c) => c.content)
    .join("\n\n")
    .split(/\s+/)
    .slice(0, 1200)
    .join(" ");
  return {
    book,
    ctx: {
      bookId: book.id,
      title: book.title,
      genre: book.genre as BookContext["genre"],
      penName: pen.name,
      penSlug: pen.slug,
      bookSlug: book.slug,
      description: book.description,
      seriesName: book.seriesName,
      chapterTitles: chs.map((c) => c.title),
      openingSample,
      brandVoice: pen.brandVoice,
    },
  };
}

export const coverAgent: AgentTool<
  { bookId: string; userId: string; variant?: number },
  { coverUrl: string; prompt: string }
> = {
  name: "publish.cover",
  description: "Generate a cover for a book (mock SVG or image provider).",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    variant: z.number().int().min(0).max(9).optional(),
  }),
  async run({ bookId, userId, variant = 0 }) {
    const db = getDb();
    const { book, ctx } = await loadBookContext(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });
    const image = getImageProvider();
    const result = await image.generateCover({
      title: ctx.title,
      penName: ctx.penName,
      genre: ctx.genre,
      prompt: book.coverPrompt ?? `${ctx.genre} cover for ${ctx.title}`,
      variant,
    });
    db.update(books)
      .set({ coverUrl: result.url, coverPrompt: result.prompt })
      .where(eq(books.id, bookId))
      .run();
    chargeOrchestration(db, {
      action: variant > 0 ? "cover_regenerate" : "cover_generate",
      userId,
      subjectId: bookId,
      actor: "agent:publish",
      detail: book.title,
    });
    recordEvent(db, {
      type: "cover.generated",
      actor: "agent:publish",
      userId,
      subjectId: bookId,
      summary: `Cover generated for "${book.title}" (variant ${variant})`,
      payload: { prompt: result.prompt, variant },
    });
    return { coverUrl: result.url, prompt: result.prompt };
  },
};

export const metadataAgent: AgentTool<{ bookId: string; userId: string }, { packId: string }> = {
  name: "publish.metadata",
  description: "Generate blurb, categories, keywords, and back matter.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadBookContext(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });
    const pack = await generateMetadataPack(ctx);
    const packId = newId("mdp");
    db.insert(metadataPacks)
      .values({
        id: packId,
        bookId,
        blurb: pack.blurb,
        tagline: pack.tagline,
        categories: pack.categories,
        keywords: pack.keywords,
        backMatter: pack.backMatter,
        createdAt: Date.now(),
      })
      .run();
    if (!book.description) {
      db.update(books).set({ description: pack.blurb }).where(eq(books.id, bookId)).run();
    }
    chargeOrchestration(db, {
      action: "metadata_pack",
      userId,
      subjectId: bookId,
      actor: "agent:publish",
      detail: book.title,
    });
    recordEvent(db, {
      type: "metadata.generated",
      actor: "agent:publish",
      userId,
      subjectId: bookId,
      summary: `Metadata pack generated for "${book.title}"`,
      payload: { packId, tagline: pack.tagline },
    });
    return { packId };
  },
};

export const formatAgent: AgentTool<
  { bookId: string; userId: string; kind: "epub" | "print_pdf" | "large_print" | "dyslexia_friendly" },
  { artifactId: string; location: string }
> = {
  name: "publish.format",
  description: "Produce a Rights Vault format artifact (HTML stand-in for EPUB/print).",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    kind: z.enum(["epub", "print_pdf", "large_print", "dyslexia_friendly"]),
  }),
  async run({ bookId, userId, kind }) {
    const db = getDb();
    const { book, ctx } = await loadBookContext(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });
    if (!book.currentVersionId) throw new Error("No manuscript version.");
    const chs = db
      .select()
      .from(chapters)
      .where(eq(chapters.bookVersionId, book.currentVersionId))
      .all()
      .sort((a, b) => a.indexNum - b.indexNum);
    const formatted = formatBook(
      ctx,
      chs.map((c) => ({ title: c.title, content: c.content })),
      kind,
    );
    const artifactId = newId("fmt");
    const location = `vault://${bookId}/${kind}/${artifactId}.html`;
    // Store HTML inline in location for local demo (prefixed data URI style)
    const stored = `data:text/html;base64,${Buffer.from(formatted.html).toString("base64")}`;
    db.insert(formatArtifacts)
      .values({
        id: artifactId,
        bookId,
        bookVersionId: book.currentVersionId,
        kind,
        location: stored,
        createdAt: Date.now(),
      })
      .run();
    chargeOrchestration(db, {
      action: kind === "print_pdf" ? "format_print" : "format_ebook",
      userId,
      subjectId: bookId,
      actor: "agent:publish",
      detail: `${book.title} (${kind})`,
    });
    recordEvent(db, {
      type: "format.generated",
      actor: "agent:publish",
      userId,
      subjectId: bookId,
      summary: `Format ${kind} generated for "${book.title}"`,
      payload: { artifactId, kind, location },
    });
    return { artifactId, location };
  },
};

export const sitePublishAgent: AgentTool<
  { bookId: string; userId: string },
  { siteId: string; slug: string }
> = {
  name: "publish.site",
  description: "Publish the book site with SEO/GEO packs.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadBookContext(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });
    const existing = db
      .select()
      .from(sites)
      .where(eq(sites.subjectId, bookId))
      .all()
      .find((s) => s.kind === "book");
    const now = Date.now();
    let siteId: string;
    if (existing) {
      siteId = existing.id;
      db.update(sites)
        .set({ status: "live", publishedAt: now })
        .where(eq(sites.id, siteId))
        .run();
      chargeOrchestration(db, {
        action: "site_update",
        userId,
        subjectId: bookId,
        actor: "agent:publish",
        detail: book.title,
      });
      recordEvent(db, {
        type: "site.updated",
        actor: "agent:publish",
        userId,
        subjectId: bookId,
        summary: `Book site updated for "${book.title}"`,
        payload: { siteId },
      });
    } else {
      siteId = newId(ID_PREFIXES.site);
      db.insert(sites)
        .values({
          id: siteId,
          kind: "book",
          subjectId: bookId,
          slug: slugify(ctx.bookSlug),
          status: "live",
          publishedAt: now,
          createdAt: now,
        })
        .run();
      chargeOrchestration(db, {
        action: "site_publish",
        userId,
        subjectId: bookId,
        actor: "agent:publish",
        detail: book.title,
      });
      recordEvent(db, {
        type: "site.published",
        actor: "agent:publish",
        userId,
        subjectId: bookId,
        summary: `Book site published for "${book.title}"`,
        payload: { siteId, slug: ctx.bookSlug },
      });
    }
    // Also ensure pen site exists
    const penSite = db
      .select()
      .from(sites)
      .where(eq(sites.subjectId, book.penNameId))
      .all()
      .find((s) => s.kind === "pen");
    if (!penSite) {
      db.insert(sites)
        .values({
          id: newId(ID_PREFIXES.site),
          kind: "pen",
          subjectId: book.penNameId,
          slug: ctx.penSlug,
          status: "live",
          publishedAt: now,
          createdAt: now,
        })
        .run();
    }
    return { siteId, slug: ctx.bookSlug };
  },
};

export const publishBookAgent: AgentTool<{ bookId: string; userId: string }, { publishedAt: number }> = {
  name: "publish.go_live",
  description: "Mark a sealed book as published on BogaDoga. Requires Pass.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book) throw new Error("Book not found.");
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });
    const publishedAt = Date.now();
    db.update(books)
      .set({ status: "published", publishedAt })
      .where(eq(books.id, bookId))
      .run();
    if (book.currentVersionId) {
      db.update(bookVersions)
        .set({ publishedAt })
        .where(eq(bookVersions.id, book.currentVersionId))
        .run();
    }
    recordEvent(db, {
      type: "book.published",
      actor: userId,
      userId,
      subjectId: bookId,
      summary: `"${book.title}" published on BogaDoga`,
      payload: { publishedAt },
    });
    return { publishedAt };
  },
};
