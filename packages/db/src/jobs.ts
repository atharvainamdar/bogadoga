import { and, asc, eq, lte } from "drizzle-orm";
import { newId } from "@bogadoga/core";
import type { Db } from "./client";
import { circuits, jobs } from "./schema/index";

export function enqueueJob(
  db: Db,
  type: string,
  payload: Record<string, unknown>,
  opts?: { delayMs?: number; maxAttempts?: number },
): string {
  const id = newId("job");
  const now = Date.now();
  db.insert(jobs)
    .values({
      id,
      type,
      status: "queued",
      payload,
      attempts: 0,
      maxAttempts: opts?.maxAttempts ?? 3,
      runAfter: now + (opts?.delayMs ?? 0),
      createdAt: now,
      updatedAt: now,
    })
    .run();
  return id;
}

export function claimNextJob(db: Db): typeof jobs.$inferSelect | null {
  const now = Date.now();
  const candidate = db
    .select()
    .from(jobs)
    .where(and(eq(jobs.status, "queued"), lte(jobs.runAfter, now)))
    .orderBy(asc(jobs.runAfter))
    .limit(1)
    .all()[0];
  if (!candidate) return null;
  // Skip job types whose circuit is open.
  const circuit = db.select().from(circuits).where(eq(circuits.jobType, candidate.type)).all()[0];
  if (circuit && circuit.state === "open") {
    // Half-open probe after 60s.
    if (circuit.openedAt && Date.now() - circuit.openedAt > 60_000) {
      db.update(circuits)
        .set({ state: "half_open", updatedAt: Date.now() })
        .where(eq(circuits.jobType, candidate.type))
        .run();
    } else {
      return null;
    }
  }
  db.update(jobs)
    .set({ status: "running", attempts: candidate.attempts + 1, updatedAt: now })
    .where(eq(jobs.id, candidate.id))
    .run();
  return { ...candidate, status: "running", attempts: candidate.attempts + 1 };
}

export function completeJob(db: Db, id: string): void {
  db.update(jobs).set({ status: "succeeded", updatedAt: Date.now() }).where(eq(jobs.id, id)).run();
}

/** Retry with exponential backoff; dead-letter after maxAttempts. Returns final status. */
export function failJob(db: Db, job: typeof jobs.$inferSelect, error: string): "queued" | "dead" {
  const now = Date.now();
  if (job.attempts >= job.maxAttempts) {
    db.update(jobs)
      .set({ status: "dead", lastError: error, updatedAt: now })
      .where(eq(jobs.id, job.id))
      .run();
    return "dead";
  }
  const backoffMs = Math.min(60_000, 1000 * 2 ** job.attempts);
  db.update(jobs)
    .set({ status: "queued", lastError: error, runAfter: now + backoffMs, updatedAt: now })
    .where(eq(jobs.id, job.id))
    .run();
  return "queued";
}

/** Record a failure against the circuit; opens after 5 consecutive failures. */
export function tripCircuit(db: Db, jobType: string): "open" | "closed" {
  const now = Date.now();
  const existing = db.select().from(circuits).where(eq(circuits.jobType, jobType)).all()[0];
  if (!existing) {
    db.insert(circuits).values({ jobType, state: "closed", failureCount: 1, updatedAt: now }).run();
    return "closed";
  }
  const failureCount = existing.failureCount + 1;
  const open = failureCount >= 5;
  db.update(circuits)
    .set({
      failureCount,
      state: open ? "open" : existing.state,
      openedAt: open ? now : existing.openedAt,
      updatedAt: now,
    })
    .where(eq(circuits.jobType, jobType))
    .run();
  return open ? "open" : "closed";
}

export function resetCircuit(db: Db, jobType: string): void {
  const now = Date.now();
  const existing = db.select().from(circuits).where(eq(circuits.jobType, jobType)).all()[0];
  if (!existing) {
    db.insert(circuits).values({ jobType, state: "closed", failureCount: 0, updatedAt: now }).run();
    return;
  }
  db.update(circuits)
    .set({ state: "closed", failureCount: 0, openedAt: null, updatedAt: now })
    .where(eq(circuits.jobType, jobType))
    .run();
}
