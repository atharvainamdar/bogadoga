import { formatCents } from "@bogadoga/core";
import { requireUser } from "@/lib/auth";
import { getAnalytics } from "@/lib/data";

export default async function AnalyticsPage() {
  const user = await requireUser();
  const stats = getAnalytics(user.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Performance home</h1>
      <p className="mt-2 text-stone-600">One calm view of seals, orchestration, suggestions, and reviews.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Stat label="Books" value={String(stats.books)} />
        <Stat label="Published" value={String(stats.published)} />
        <Stat label="Seals" value={String(stats.seals)} />
        <Stat label="Orchestration charges" value={String(stats.orchestrationCharges)} />
        <Stat label="Open suggestions" value={String(stats.openSuggestions)} />
        <Stat label="Verified reviews" value={String(stats.reviews)} />
      </div>
      <div className="mt-8 rounded-2xl bg-white/65 p-4">
        <h2 className="text-2xl font-bold">Recent activity</h2>
        <ul className="mt-4 space-y-3 text-sm text-stone-700">
          {stats.recentEvents.map((event) => (
            <li key={event.id} className="flex items-center justify-between gap-3 border-b border-stone-900/5 pb-3">
              <span>{event.summary}</span>
              <span className="shrink-0 text-xs text-stone-500">
                {event.amountCents != null ? formatCents(event.amountCents) : event.type}
              </span>
            </li>
          ))}
          {stats.recentEvents.length === 0 ? <li>No activity yet.</li> : null}
        </ul>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
