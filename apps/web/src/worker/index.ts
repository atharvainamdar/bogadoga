import { eq } from "drizzle-orm";
import { getAgent } from "@bogadoga/agents";
import { newId } from "@bogadoga/core";
import {
  cogsCounters,
  claimNextJob,
  completeJob,
  failJob,
  getDb,
  incidents,
  recordEvent,
  resetCircuit,
  socialPosts,
  tripCircuit,
} from "@bogadoga/db";

const ESSENTIAL_JOBS = new Set(["gate_run"]);

function cogsGuardAllows(jobType: string): boolean {
  if (ESSENTIAL_JOBS.has(jobType)) return true;
  const today = new Date().toISOString().slice(0, 10);
  const counters = getDb().select().from(cogsCounters).where(eq(cogsCounters.day, today)).all();
  const total = counters.find((counter) => counter.category === "total");
  return !total || total.spentCents < total.budgetCents;
}

function openIncident(kind: string, severity: "info" | "warning" | "critical", detail: string): void {
  getDb()
    .insert(incidents)
    .values({
      id: newId("inc"),
      kind,
      severity,
      detail,
      status: "open",
      createdAt: Date.now(),
    })
    .run();
}

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

async function handleJob(type: string, payload: Record<string, unknown>): Promise<void> {
  if (type === "gate_run") {
    await runAgent("gate.run", payload);
    return;
  }
  if (type === "social_publish") {
    const postId = typeof payload.postId === "string" ? payload.postId : "";
    if (!postId) throw new Error("social_publish requires postId");
    getDb().update(socialPosts).set({ status: "published" }).where(eq(socialPosts.id, postId)).run();
    recordEvent(getDb(), {
      type: "social.post.published",
      actor: "agent:marketing",
      subjectId: postId,
      summary: "Mock social post published.",
      payload: { postId },
    });
    return;
  }
  if (type === "arc_batch") {
    // Delivery already recorded by marketing.arc_batch; worker confirms the batch job.
    recordEvent(getDb(), {
      type: "agent.action",
      actor: "agent:marketing",
      subjectId: typeof payload.bookId === "string" ? payload.bookId : undefined,
      summary: "ARC batch delivery confirmed by worker.",
      payload,
    });
    return;
  }
  throw new Error(`Unknown job type: ${type}`);
}

export async function workerTick(): Promise<boolean> {
  const db = getDb();
  const job = claimNextJob(db);
  if (!job) return false;
  try {
    if (!cogsGuardAllows(job.type)) {
      throw new Error(`COGS guard paused non-essential job type ${job.type}`);
    }
    await handleJob(job.type, job.payload);
    completeJob(db, job.id);
    resetCircuit(db, job.type);
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const finalStatus = failJob(db, job, message);
    const circuit = tripCircuit(db, job.type);
    recordEvent(db, {
      type: finalStatus === "dead" ? "job.dead_lettered" : "job.retried",
      actor: "system",
      subjectId: job.id,
      summary: `${job.type} ${finalStatus === "dead" ? "dead-lettered" : "will retry"}: ${message}`,
      payload: { jobId: job.id, jobType: job.type, circuit },
    });
    if (finalStatus === "dead") {
      openIncident("job_dead", "warning", `${job.type} dead-lettered: ${message}`);
    }
    if (circuit === "open") {
      openIncident("circuit_open", "critical", `Circuit opened for ${job.type}`);
      recordEvent(db, {
        type: "circuit.opened",
        actor: "system",
        subjectId: job.type,
        summary: `Circuit opened for ${job.type}`,
      });
    }
    if (message.includes("COGS guard")) {
      openIncident("cogs_guard", "warning", message);
      recordEvent(db, {
        type: "cogs.guard.triggered",
        actor: "system",
        subjectId: job.id,
        summary: message,
      });
    }
    return true;
  }
}

async function main(): Promise<void> {
  const once = process.argv.includes("--once");
  do {
    const worked = await workerTick();
    if (once) break;
    if (!worked) await new Promise((resolve) => setTimeout(resolve, 1500));
  } while (true);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
