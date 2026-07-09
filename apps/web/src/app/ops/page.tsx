import { formatCents } from "@bogadoga/core";
import { requireUser } from "@/lib/auth";
import { getOpsSnapshot } from "@/lib/data";

export default async function OpsPage() {
  const user = await requireUser();
  if (user.role === "reader") {
    return (
      <section className="warm-card rounded-3xl p-6">
        <h1 className="text-4xl font-bold">Ops</h1>
        <p className="mt-2 text-stone-600">Operator view is available to authors and platform operators.</p>
      </section>
    );
  }
  const ops = getOpsSnapshot();
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Self-heal control plane</h1>
      <p className="mt-2 text-stone-600">Jobs, circuits, incidents, and daily COGS budgets — the living company dashboard.</p>
      <div className="mt-8 grid gap-4 lg:grid-cols-2">
        <Panel title="Recent jobs">
          {ops.jobs.length === 0 ? (
            <p className="text-sm text-stone-600">No jobs queued yet.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {ops.jobs.map((job) => (
                <li key={job.id} className="rounded-xl bg-white/70 px-3 py-2">
                  <div className="flex justify-between gap-3 font-semibold">
                    <span>{job.type}</span>
                    <span>{job.status}</span>
                  </div>
                  <p className="text-xs text-stone-500">
                    attempts {job.attempts}/{job.maxAttempts}
                    {job.lastError ? ` · ${job.lastError}` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Circuits">
          {ops.circuits.length === 0 ? (
            <p className="text-sm text-stone-600">All circuits closed.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {ops.circuits.map((circuit) => (
                <li key={circuit.jobType} className="rounded-xl bg-white/70 px-3 py-2">
                  <div className="flex justify-between gap-3 font-semibold">
                    <span>{circuit.jobType}</span>
                    <span>{circuit.state}</span>
                  </div>
                  <p className="text-xs text-stone-500">failures {circuit.failureCount}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Incidents">
          {ops.incidents.length === 0 ? (
            <p className="text-sm text-stone-600">No open incidents.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {ops.incidents.map((incident) => (
                <li key={incident.id} className="rounded-xl bg-white/70 px-3 py-2">
                  <div className="flex justify-between gap-3 font-semibold">
                    <span>{incident.kind}</span>
                    <span>
                      {incident.severity} · {incident.status}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">{incident.detail}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="COGS today">
          {ops.cogs.length === 0 ? (
            <p className="text-sm text-stone-600">No spend recorded today.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {ops.cogs.map((row) => (
                <li key={`${row.day}-${row.category}`} className="rounded-xl bg-white/70 px-3 py-2">
                  <div className="flex justify-between gap-3 font-semibold">
                    <span>{row.category}</span>
                    <span>
                      {formatCents(row.spentCents)} / {formatCents(row.budgetCents)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </section>
  );
}

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <div className="mt-3">{children}</div>
    </div>
  );
}
