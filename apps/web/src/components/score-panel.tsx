import { METHODOLOGY_CAVEAT } from "@bogadoga/gate";
import type { GateRun } from "@/lib/data";

export function ScorePanel({ gateRun }: { gateRun: GateRun | null }) {
  const scores = gateRun
    ? [
        ["AI likelihood", gateRun.aiLikelihood],
        ["Predicted quality", gateRun.predictedQuality],
        ["Live reader", gateRun.liveReaderScore ?? 0],
        ["Composite", gateRun.composite],
      ]
    : [];
  return (
    <section className="warm-card rounded-3xl p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Trust scores</h2>
          <p className="mt-1 text-sm text-stone-600">
            Four signals, shown in public when a book is live.
          </p>
        </div>
        <span className="rounded-full bg-amber-700 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
          {gateRun?.verdict ?? "Not run"}
        </span>
      </div>
      {scores.length ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {scores.map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-stone-900/10 bg-white/55 p-4">
              <p className="text-sm text-stone-600">{label}</p>
              <p className="mt-1 text-3xl font-bold">{value}</p>
              <div className="mt-3 h-2 rounded-full bg-stone-200">
                <div className="h-2 rounded-full bg-amber-700" style={{ width: `${Number(value)}%` }} />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-5 rounded-2xl bg-white/60 p-4 text-stone-700">
          Run the gate when your manuscript is ready. The result will appear here with a concrete checklist.
        </p>
      )}
      <p className="mt-4 text-xs leading-5 text-stone-500">{METHODOLOGY_CAVEAT}</p>
    </section>
  );
}
