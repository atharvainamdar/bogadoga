import Link from "next/link";
import { startMembership } from "@/actions/billing";
import { requireUser } from "@/lib/auth";
import { getLedger } from "@/lib/data";
import { formatCents } from "@bogadoga/core";

export default async function BillingPage() {
  const user = await requireUser();
  const events = getLedger(user.id);
  const chargesCents = events.reduce((sum, event) => sum + Math.abs(Math.min(event.amountCents ?? 0, 0)), 0);
  const balanceCents = events.reduce((sum, event) => sum + (event.amountCents ?? 0), 0);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Membership & ledger</h1>
      <p className="mt-2 max-w-2xl text-stone-600">
        $1/mo unlocks verification, uploads, and community. Orchestration fees appear here every time agents run a
        billable action.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Stat label="Membership" value={user.membershipStatus === "member" ? "Active ($1/mo)" : "Guest"} />
        <Stat label="Ledger balance" value={formatCents(balanceCents)} />
        <Stat label="Orchestration charged" value={formatCents(chargesCents)} />
      </div>
      {user.membershipStatus !== "member" ? (
        <form action={startMembership} className="mt-6">
          <button className="primary-cta" type="submit">
            Start $1 membership
          </button>
        </form>
      ) : (
        <p className="mt-6 text-sm text-stone-600">
          Membership is active. Manage verification from{" "}
          <Link className="font-semibold text-amber-900" href="/verify">
            Verify
          </Link>
          .
        </p>
      )}
      <div className="mt-8 rounded-2xl bg-white/65 p-4">
        <h2 className="text-2xl font-bold">Recent ledger events</h2>
        <ul className="mt-4 space-y-3 text-sm text-stone-700">
          {events.slice(0, 40).map((event) => (
            <li key={event.id} className="flex flex-col gap-1 border-b border-stone-900/5 pb-3 last:border-0">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold">{event.summary}</span>
                <span>{event.amountCents != null ? formatCents(event.amountCents) : "—"}</span>
              </div>
              <span className="text-xs uppercase tracking-wide text-stone-500">{event.type}</span>
            </li>
          ))}
          {events.length === 0 ? <li>No ledger events yet.</li> : null}
        </ul>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
    </div>
  );
}
