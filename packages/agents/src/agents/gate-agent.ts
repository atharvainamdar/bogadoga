import { z } from "zod";
import { eq } from "drizzle-orm";
import {
  GENRES,
  ID_PREFIXES,
  newId,
  type Genre,
} from "@bogadoga/core";
import { runGate } from "@bogadoga/gate";
import {
  books,
  bookVersions,
  chapters,
  chargeOrchestration,
  gateRuns,
  getDb,
  recordEvent,
} from "@bogadoga/db";
import { getQualityReviewer } from "../providers/registry";
import type { AgentTool } from "./types";

const inputSchema = z.object({
  bookId: z.string(),
  userId: z.string(),
  /** Charge gate_rerun fee when true. */
  isRerun: z.boolean().optional(),
});

export type GateAgentInput = z.infer<typeof inputSchema>;
export type GateAgentOutput = {
  gateRunId: string;
  verdict: "pass" | "revise" | "reject";
  scores: {
    aiLikelihood: number;
    predictedQuality: number;
    liveReaderScore: number | null;
    composite: number;
  };
  checklist: Array<{
    code: string;
    title: string;
    detail: string;
    chapterIndex?: number;
    severity: string;
  }>;
};

export const gateAgent: AgentTool<GateAgentInput, GateAgentOutput> = {
  name: "gate.run",
  description: "Run the BogaDoga quality gate on a book's current version. Charges an orchestration fee.",
  inputSchema,
  async run({ bookId, userId, isRerun }) {
    const db = getDb();
    const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
    if (!book) throw new Error(`Book not found: ${bookId}`);
    if (book.userId !== userId) throw new Error("Not your book.");
    if (!book.currentVersionId) throw new Error("Book has no manuscript version yet.");

    const version = db
      .select()
      .from(bookVersions)
      .where(eq(bookVersions.id, book.currentVersionId))
      .all()[0];
    if (!version) throw new Error("Current version missing.");

    const chs = db
      .select()
      .from(chapters)
      .where(eq(chapters.bookVersionId, version.id))
      .all()
      .sort((a, b) => a.indexNum - b.indexNum);

    if (chs.length === 0) throw new Error("Manuscript has no chapters.");

    db.update(books).set({ status: "gating" }).where(eq(books.id, bookId)).run();
    recordEvent(db, {
      type: "gate.run.started",
      actor: `agent:gate`,
      userId,
      subjectId: bookId,
      summary: `Gate run started for "${book.title}"`,
    });

    const reviewer = getQualityReviewer();
    const result = await runGate(
      {
        title: book.title,
        genre: book.genre as Genre,
        chapters: chs.map((c) => ({ title: c.title, content: c.content })),
        liveReaderScore: null,
      },
      reviewer,
    );

    const gateRunId = newId(ID_PREFIXES.gateRun);
    db.insert(gateRuns)
      .values({
        id: gateRunId,
        bookId,
        bookVersionId: version.id,
        verdict: result.verdict,
        aiLikelihood: result.scores.aiLikelihood,
        predictedQuality: result.scores.predictedQuality,
        liveReaderScore: result.scores.liveReaderScore,
        composite: result.scores.composite,
        checklist: result.checklist,
        rubricVersion: result.rubricVersion,
        modelNotes: result.modelNotes,
        provider: reviewer.name,
        createdAt: Date.now(),
      })
      .run();

    const nextStatus =
      result.verdict === "pass" ? "passed" : result.verdict === "revise" ? "revise" : "rejected";
    const sealGrantedAt = result.verdict === "pass" ? Date.now() : null;

    db.update(books)
      .set({
        status: nextStatus,
        latestGateRunId: gateRunId,
        latestGateVerdict: result.verdict,
        sealGrantedAt,
      })
      .where(eq(books.id, bookId))
      .run();

    chargeOrchestration(db, {
      action: isRerun ? "gate_rerun" : "gate_run",
      userId,
      subjectId: bookId,
      actor: "agent:gate",
      detail: book.title,
    });

    recordEvent(db, {
      type: "gate.run.completed",
      actor: "agent:gate",
      userId,
      subjectId: bookId,
      summary: `Gate ${result.verdict.toUpperCase()} for "${book.title}" — composite ${result.scores.composite}`,
      payload: {
        verdict: result.verdict,
        scores: result.scores,
        gateRunId,
        rubricVersion: result.rubricVersion,
      },
    });

    if (result.verdict === "pass") {
      recordEvent(db, {
        type: "seal.granted",
        actor: "agent:gate",
        userId,
        subjectId: bookId,
        summary: `BogaDoga Seal granted to "${book.title}"`,
        payload: { gateRunId, composite: result.scores.composite },
      });
    }

    // Silence unused import warning for GENRES (kept for schema validation elsewhere)
    void GENRES;

    return {
      gateRunId,
      verdict: result.verdict,
      scores: result.scores,
      checklist: result.checklist,
    };
  },
};
