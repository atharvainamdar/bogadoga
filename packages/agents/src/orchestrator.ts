import { eq } from "drizzle-orm";
import {
  INSTRUCTIONAL_GENRES,
  PIPELINE_STAGES,
  UNIVERSE_GENRES,
  type OperatingMode,
  type PipelineStage,
} from "@bogadoga/core";
import { books, chatMessages, getDb, recordEvent } from "@bogadoga/db";
import { ID_PREFIXES, newId } from "@bogadoga/core";
import { getAgent } from "./agents/registry";

void PIPELINE_STAGES;

export interface OrchestratorStep {
  agent: string;
  input: Record<string, unknown>;
  reason: string;
}

/**
 * Build the Auto-mode launch pipeline for a sealed book.
 * Hybrid mode respects per-stage Manual overrides (those stages are skipped here
 * and left for the author to approve in Studio).
 */
export function planAutoLaunch(book: {
  id: string;
  userId: string;
  genre: string;
  mode: string;
  stageModes: Record<string, string>;
  latestGateVerdict: string | null;
}): OrchestratorStep[] {
  if (book.latestGateVerdict !== "pass") {
    throw new Error("Auto launch requires a Pass verdict.");
  }
  const mode = book.mode as OperatingMode;
  const stageMode = (stage: PipelineStage): "auto" | "manual" => {
    if (mode === "manual") return "manual";
    if (mode === "auto") return "auto";
    return (book.stageModes[stage] as "auto" | "manual") ?? "auto";
  };
  const steps: OrchestratorStep[] = [];
  const base = { bookId: book.id, userId: book.userId };

  if (stageMode("cover") === "auto") {
    steps.push({ agent: "publish.cover", input: { ...base, variant: 0 }, reason: "Generate a cover option." });
  }
  if (stageMode("metadata") === "auto") {
    steps.push({ agent: "publish.metadata", input: base, reason: "Write blurb, categories, keywords." });
  }
  if (stageMode("formatting") === "auto") {
    steps.push({
      agent: "publish.format",
      input: { ...base, kind: "epub" },
      reason: "Produce the ebook format for the Rights Vault.",
    });
  }
  if (stageMode("site") === "auto") {
    steps.push({ agent: "publish.site", input: base, reason: "Publish the book + pen sites with SEO/GEO." });
  }
  steps.push({ agent: "publish.go_live", input: base, reason: "Mark the sealed book published." });
  if (stageMode("email") === "auto") {
    steps.push({
      agent: "marketing.email_sequence",
      input: { ...base, kind: "launch" },
      reason: "Generate the launch email sequence.",
    });
  }
  if (stageMode("social") === "auto") {
    steps.push({ agent: "marketing.social_batch", input: base, reason: "Schedule the social launch batch." });
  }
  if (stageMode("ads") === "auto") {
    steps.push({
      agent: "marketing.ads_campaign",
      input: { ...base, platform: "meta" },
      reason: "Build a Meta ads campaign spec (author's ad account).",
    });
  }
  if (stageMode("launch_calendar") === "auto") {
    steps.push({ agent: "marketing.launch_calendar", input: base, reason: "Create the launch calendar." });
  }
  if (mode !== "manual") {
    steps.push({
      agent: "marketing.arc_batch",
      input: base,
      reason: "Send ARC copies to the street team (ethical review requests).",
    });
  }
  if (UNIVERSE_GENRES.has(book.genre as never) && mode !== "manual") {
    steps.push({
      agent: "studio.universe",
      input: base,
      reason: "World-rich genre — draft a Book Universe (author can skip).",
    });
  }
  if (INSTRUCTIONAL_GENRES.has(book.genre as never) && mode !== "manual") {
    steps.push({
      agent: "studio.course",
      input: base,
      reason: "Instructional genre — draft a course from the book.",
    });
  }
  return steps;
}

/** Execute a planned pipeline sequentially; records agent.action events. */
export async function runPipeline(
  steps: OrchestratorStep[],
  opts?: { userId?: string; bookId?: string },
): Promise<Array<{ agent: string; ok: boolean; result?: unknown; error?: string }>> {
  const db = getDb();
  const results: Array<{ agent: string; ok: boolean; result?: unknown; error?: string }> = [];
  for (const step of steps) {
    const tool = getAgent(step.agent);
    if (!tool) {
      results.push({ agent: step.agent, ok: false, error: "Unknown agent" });
      continue;
    }
    try {
      const parsed = tool.inputSchema.parse(step.input);
      const result = await tool.run(parsed as never);
      results.push({ agent: step.agent, ok: true, result });
      recordEvent(db, {
        type: "agent.action",
        actor: `agent:${step.agent.split(".")[0]}`,
        userId: opts?.userId,
        subjectId: opts?.bookId,
        summary: step.reason,
        payload: { agent: step.agent, ok: true },
      });
    } catch (e) {
      const error = e instanceof Error ? e.message : String(e);
      results.push({ agent: step.agent, ok: false, error });
      recordEvent(db, {
        type: "agent.action",
        actor: `agent:${step.agent.split(".")[0]}`,
        userId: opts?.userId,
        subjectId: opts?.bookId,
        summary: `Failed: ${step.reason} — ${error}`,
        payload: { agent: step.agent, ok: false, error },
      });
    }
  }
  return results;
}

/** Warm conversational reply for Home — next-step oriented, not a chatbot dump. */
export function nextStepMessage(userId: string): {
  content: string;
  actions: Array<{ label: string; href: string }>;
} {
  const db = getDb();
  const userBooks = db.select().from(books).where(eq(books.userId, userId)).all();
  if (userBooks.length === 0) {
    return {
      content:
        "Welcome. Upload your manuscript and I'll run the quality gate — four scores, a clear Pass / Revise / Reject, and a checklist if anything needs work.",
      actions: [{ label: "Upload a book", href: "/studio/upload" }],
    };
  }
  const gating = userBooks.find((b) => b.status === "gating");
  if (gating) {
    return {
      content: `I'm still reviewing "${gating.title}". Hang tight — you'll see scores and a verdict shortly.`,
      actions: [{ label: "View book", href: `/studio/books/${gating.id}` }],
    };
  }
  const revise = userBooks.find((b) => b.status === "revise");
  if (revise) {
    return {
      content: `"${revise.title}" needs another pass. Open the checklist — every item is something concrete you can fix.`,
      actions: [{ label: "Open checklist", href: `/studio/books/${revise.id}` }],
    };
  }
  const passed = userBooks.find((b) => b.status === "passed");
  if (passed) {
    return {
      content: `"${passed.title}" passed and has the BogaDoga Seal. Want me to run Auto launch — cover, site, email, social, ads setup?`,
      actions: [
        { label: "Run Auto launch", href: `/studio/books/${passed.id}?action=auto-launch` },
        { label: "Open Studio", href: `/studio/books/${passed.id}` },
      ],
    };
  }
  const published = userBooks.find((b) => b.status === "published");
  if (published) {
    return {
      content: `"${published.title}" is live. Check suggestions from verified readers, or open the Version Trail when you're ready to ship an update.`,
      actions: [
        { label: "Suggestions", href: `/studio/books/${published.id}/suggestions` },
        { label: "Book page", href: `/book/${published.slug}` },
      ],
    };
  }
  return {
    content: "Your books are here. Pick one up, or upload something new.",
    actions: [
      { label: "Studio", href: "/studio" },
      { label: "Upload", href: "/studio/upload" },
    ],
  };
}

export function appendAgentChat(
  userId: string,
  content: string,
  actions: Array<{ label: string; href: string }> = [],
): void {
  const db = getDb();
  db.insert(chatMessages)
    .values({
      id: newId(ID_PREFIXES.chatMessage),
      userId,
      role: "agent",
      content,
      actions,
      createdAt: Date.now(),
    })
    .run();
}
