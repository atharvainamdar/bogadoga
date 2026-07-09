/**
 * Event taxonomy for the append-only ledger.
 * Every billable or trust-relevant action becomes exactly one event.
 * Namespaced `domain.action`. Stored as strings — append new ones, never rename.
 */
export const EVENT_TYPES = [
  // identity & membership
  "user.registered",
  "user.verified.email",
  "user.verified.identity",
  "membership.started",
  "membership.payment",
  "membership.canceled",

  // trust core
  "book.uploaded",
  "gate.run.started",
  "gate.run.completed",
  "seal.granted",
  "seal.revoked",
  "book.published",
  "book.version.published",

  // orchestration (billable)
  "orchestration.charged",
  "orchestration.refunded",

  // publisher
  "cover.generated",
  "metadata.generated",
  "format.generated",
  "site.published",
  "site.updated",
  "store.pushed",
  "vault.exported",

  // agency
  "email.sequence.generated",
  "email.batch.sent",
  "social.batch.scheduled",
  "social.post.published",
  "arc.batch.sent",
  "ads.campaign.created",
  "ads.campaign.updated",
  "launch.calendar.created",

  // community
  "suggestion.created",
  "suggestion.resolved",
  "review.created",
  "reading.finished",
  "moderation.action",

  // content studio
  "universe.created",
  "universe.updated",
  "course.generated",
  "course.published",
  "workbook.generated",
  "challenge.generated",

  // money (non-orchestration)
  "sale.direct",
  "tip.received",
  "royalty.imported",

  // ops / self-heal
  "job.failed",
  "job.retried",
  "job.dead_lettered",
  "circuit.opened",
  "circuit.closed",
  "cogs.guard.triggered",
  "agent.action", // generic agent audit entry (plain-language summary in payload)
] as const;

export type EventType = (typeof EVENT_TYPES)[number];

export interface LedgerEventInput {
  type: EventType;
  /** Who caused it: user id, "agent:<name>", or "system". */
  actor: string;
  /** Primary subject entity id (book, pen name, campaign...). */
  subjectId?: string;
  /** Owning user for per-account queries and billing rollups. */
  userId?: string;
  /** Signed cents. Negative = platform charge to the user. */
  amountCents?: number;
  /** Plain-language, user-readable summary ("Generated 3 cover options for 'Emberfall'"). */
  summary: string;
  /** Structured details. Must be JSON-serializable. */
  payload?: Record<string, unknown>;
}
