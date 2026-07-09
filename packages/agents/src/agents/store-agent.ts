import { z } from "zod";
import { eq } from "drizzle-orm";
import { assertPublishable, ID_PREFIXES, newId } from "@bogadoga/core";
import { books, chargeOrchestration, getDb, recordEvent, storePushes } from "@bogadoga/db";
import type { AgentTool } from "./types";

/**
 * Store plugins: Draft2Digital / PublishDrive can be API-pushed later.
 * KDP has no public publishing API — we produce an assisted export package.
 */
export const storePushAgent: AgentTool<
  {
    bookId: string;
    userId: string;
    store: "draft2digital" | "publishdrive" | "kdp_assisted" | "ingram";
  },
  { pushId: string; mode: "api" | "assisted_export"; status: string }
> = {
  name: "publish.store_push",
  description:
    "Prepare a store push for a sealed book. KDP is assisted export (no public API); D2D/PublishDrive are API-ready adapters.",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    store: z.enum(["draft2digital", "publishdrive", "kdp_assisted", "ingram"]),
  }),
  async run({ bookId, userId, store }) {
    const db = getDb();
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book) throw new Error("Book not found.");
    if (book.userId !== userId) throw new Error("Not your book.");
    assertPublishable({
      status: book.status as "passed" | "published",
      latestGateVerdict: book.latestGateVerdict as "pass" | null,
    });

    const mode = store === "kdp_assisted" ? "assisted_export" : "api";
    const pushId = newId(ID_PREFIXES.storePush);
    const payload = {
      title: book.title,
      slug: book.slug,
      genre: book.genre,
      priceCents: book.priceCents,
      instructions:
        mode === "assisted_export"
          ? "Download the Rights Vault EPUB and upload via KDP. BogaDoga cannot auto-publish to KDP (no public API)."
          : `Ready for ${store} API push when credentials are connected.`,
    };
    db.insert(storePushes)
      .values({
        id: pushId,
        bookId,
        store,
        mode,
        status: mode === "assisted_export" ? "prepared" : "prepared",
        payload,
        createdAt: Date.now(),
      })
      .run();

    chargeOrchestration(db, {
      action: "store_push",
      userId,
      subjectId: bookId,
      actor: "agent:publish",
      detail: `${store} for ${book.title}`,
    });
    recordEvent(db, {
      type: "store.pushed",
      actor: "agent:publish",
      userId,
      subjectId: bookId,
      summary: `Store package prepared for ${store}: "${book.title}"`,
      payload: { pushId, store, mode },
    });
    return { pushId, mode, status: "prepared" };
  },
};
