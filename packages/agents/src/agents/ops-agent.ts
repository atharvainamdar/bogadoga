import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { ID_PREFIXES, newId } from "@bogadoga/core";
import {
  byokKeys,
  cogsCounters,
  getDb,
  imprints,
  imprintMembers,
  recordEvent,
  royaltyEntries,
} from "@bogadoga/db";
import type { AgentTool } from "./types";

/** Simple XOR obfuscation for local BYOK keys — swap for KMS in production. */
function obfuscate(key: string): string {
  const secret = process.env.SESSION_SECRET ?? "bogadoga-dev";
  return Buffer.from(
    [...key].map((ch, i) => ch.charCodeAt(0) ^ secret.charCodeAt(i % secret.length)),
  ).toString("base64");
}

export const byokSaveAgent: AgentTool<
  { userId: string; partner: string; label: string; apiKey: string },
  { keyId: string }
> = {
  name: "ops.byok_save",
  description: "Save a BYOK partner API key (obfuscated at rest).",
  inputSchema: z.object({
    userId: z.string(),
    partner: z.enum(["elevenlabs", "openai", "anthropic", "image", "video"]),
    label: z.string().min(1).max(80),
    apiKey: z.string().min(8).max(500),
  }),
  async run({ userId, partner, label, apiKey }) {
    const db = getDb();
    const keyId = newId(ID_PREFIXES.byokKey);
    db.insert(byokKeys)
      .values({
        id: keyId,
        userId,
        partner,
        label,
        encryptedKey: obfuscate(apiKey),
        createdAt: Date.now(),
      })
      .run();
    recordEvent(db, {
      type: "agent.action",
      actor: userId,
      userId,
      summary: `BYOK key saved for ${partner}`,
      payload: { keyId, partner, label },
    });
    return { keyId };
  },
};

export const imprintCreateAgent: AgentTool<
  { ownerUserId: string; name: string },
  { imprintId: string; slug: string }
> = {
  name: "ops.imprint_create",
  description: "Create an imprint workspace for a small press / multi-author org.",
  inputSchema: z.object({
    ownerUserId: z.string(),
    name: z.string().min(2).max(80),
  }),
  async run({ ownerUserId, name }) {
    const db = getDb();
    const imprintId = newId(ID_PREFIXES.imprint);
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48);
    const now = Date.now();
    db.insert(imprints)
      .values({ id: imprintId, ownerUserId, name, slug, createdAt: now })
      .run();
    db.insert(imprintMembers)
      .values({
        id: newId(ID_PREFIXES.imprintMember),
        imprintId,
        userId: ownerUserId,
        role: "owner",
        createdAt: now,
      })
      .run();
    recordEvent(db, {
      type: "agent.action",
      actor: ownerUserId,
      userId: ownerUserId,
      subjectId: imprintId,
      summary: `Imprint "${name}" created`,
      payload: { imprintId, slug },
    });
    return { imprintId, slug };
  },
};

export const royaltyImportAgent: AgentTool<
  {
    penNameId: string;
    userId: string;
    entries: Array<{
      kind: "income" | "expense";
      source: string;
      periodMonth: string;
      amountCents: number;
      units?: number;
      bookId?: string;
    }>;
  },
  { imported: number }
> = {
  name: "ops.royalty_import",
  description: "Import royalty / expense rows into the per-pen ledger (P&L).",
  inputSchema: z.object({
    penNameId: z.string(),
    userId: z.string(),
    entries: z
      .array(
        z.object({
          kind: z.enum(["income", "expense"]),
          source: z.string(),
          periodMonth: z.string(),
          amountCents: z.number().int(),
          units: z.number().int().optional(),
          bookId: z.string().optional(),
        }),
      )
      .min(1),
  }),
  async run({ penNameId, userId, entries }) {
    const db = getDb();
    const now = Date.now();
    for (const e of entries) {
      db.insert(royaltyEntries)
        .values({
          id: newId(ID_PREFIXES.royaltyEntry),
          penNameId,
          bookId: e.bookId ?? null,
          kind: e.kind,
          source: e.source,
          periodMonth: e.periodMonth,
          amountCents: e.amountCents,
          units: e.units ?? 0,
          importedAt: now,
        })
        .run();
    }
    recordEvent(db, {
      type: "royalty.imported",
      actor: userId,
      userId,
      subjectId: penNameId,
      summary: `Imported ${entries.length} royalty/expense rows`,
      payload: { count: entries.length },
    });
    return { imported: entries.length };
  },
};

export const cogsBudgetAgent: AgentTool<
  { day: string; category: string; budgetCents: number },
  { ok: true }
> = {
  name: "ops.cogs_budget",
  description: "Set a daily COGS budget for a category (ai_text, ai_image, email, total).",
  inputSchema: z.object({
    day: z.string(),
    category: z.enum(["ai_text", "ai_image", "email", "total"]),
    budgetCents: z.number().int().positive(),
  }),
  async run({ day, category, budgetCents }) {
    const db = getDb();
    const existing = db
      .select()
      .from(cogsCounters)
      .where(and(eq(cogsCounters.day, day), eq(cogsCounters.category, category)))
      .all()[0];
    if (existing) {
      db.update(cogsCounters)
        .set({ budgetCents })
        .where(and(eq(cogsCounters.day, day), eq(cogsCounters.category, category)))
        .run();
    } else {
      db.insert(cogsCounters)
        .values({ day, category, spentCents: 0, budgetCents })
        .run();
    }
    return { ok: true };
  },
};
