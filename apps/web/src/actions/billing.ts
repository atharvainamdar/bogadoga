"use server";

import { revalidatePath } from "next/cache";
import { chargeOrchestration, getDb } from "@bogadoga/db";
import { requireUser } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import { subscribeUser } from "@/lib/stripe";

export async function startMembership(): Promise<void> {
  const user = await requireUser();
  await subscribeUser(user.id);
  chargeOrchestration(getDb(), {
    action: "site_update",
    userId: user.id,
    actor: "system",
    detail: "Membership setup orchestration",
  });
  revalidatePath("/home");
}

export async function getLedgerSummary(): Promise<{
  balanceCents: number;
  chargesCents: number;
  events: Array<{ id: string; type: string; summary: string; amountCents: number | null; createdAt: number }>;
}> {
  const user = await requireUser();
  const events = getLedger(user.id);
  const chargesCents = events.reduce((sum, event) => sum + Math.abs(Math.min(event.amountCents ?? 0, 0)), 0);
  const balanceCents = events.reduce((sum, event) => sum + (event.amountCents ?? 0), 0);
  return {
    balanceCents,
    chargesCents,
    events: events.slice(0, 30).map((event) => ({
      id: event.id,
      type: event.type,
      summary: event.summary,
      amountCents: event.amountCents,
      createdAt: event.createdAt,
    })),
  };
}
