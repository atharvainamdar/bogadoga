import { newId, type LedgerEventInput, type OrchestrationAction, feeFor, formatCents } from "@bogadoga/core";
import type { Db } from "./client";
import { events } from "./schema/index";

/**
 * NON-NEGOTIABLE #2: every billable or trust-relevant action records exactly one
 * ledger event. The events table is append-only — this module is the only writer.
 */
export function recordEvent(db: Db, input: LedgerEventInput): string {
  const id = newId("evt");
  db.insert(events)
    .values({
      id,
      type: input.type,
      actor: input.actor,
      userId: input.userId ?? null,
      subjectId: input.subjectId ?? null,
      amountCents: input.amountCents ?? null,
      summary: input.summary,
      payload: input.payload ?? {},
      createdAt: Date.now(),
    })
    .run();
  return id;
}

/** Charge an orchestration fee and record it in one call. Returns the event id. */
export function chargeOrchestration(
  db: Db,
  opts: {
    action: OrchestrationAction;
    userId: string;
    subjectId?: string;
    actor?: string;
    detail?: string;
  },
): { eventId: string; amountCents: number } {
  const fee = feeFor(opts.action);
  const eventId = recordEvent(db, {
    type: "orchestration.charged",
    actor: opts.actor ?? opts.userId,
    userId: opts.userId,
    subjectId: opts.subjectId,
    amountCents: -fee,
    summary: `Orchestration: ${opts.action.replace(/_/g, " ")} (${formatCents(fee)})${opts.detail ? ` — ${opts.detail}` : ""}`,
    payload: { action: opts.action },
  });
  return { eventId, amountCents: fee };
}
