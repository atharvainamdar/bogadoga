import { eq } from "drizzle-orm";
import { getDb, recordEvent, users } from "@bogadoga/db";

export function mockSubscribe(userId: string): { status: "member"; renewsAt: number } {
  const db = getDb();
  const renewsAt = Date.now() + 30 * 24 * 60 * 60 * 1000;
  db.update(users)
    .set({ membershipStatus: "member", membershipRenewsAt: renewsAt })
    .where(eq(users.id, userId))
    .run();
  recordEvent(db, {
    type: "membership.started",
    actor: userId,
    userId,
    amountCents: -100,
    summary: "BogaDoga membership started at $1/mo",
    payload: { mock: true, renewsAt },
  });
  return { status: "member", renewsAt };
}

export async function subscribeUser(userId: string): Promise<{ status: "member"; renewsAt: number }> {
  if (!process.env.STRIPE_SECRET_KEY) return mockSubscribe(userId);
  // Stripe Checkout/Subscription creation slots in here. The local app remains
  // mock-first so seeds and tests never require network calls.
  return mockSubscribe(userId);
}
