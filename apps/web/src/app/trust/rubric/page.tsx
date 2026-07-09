import { COMPOSITE_WEIGHTS, METHODOLOGY_CAVEAT, QUALITY_DIMENSIONS, RUBRIC_VERSION, SLOP_SIGNALS, VERDICT_THRESHOLDS } from "@bogadoga/gate";

export default function RubricPage() {
  return (
    <section className="warm-card rounded-3xl p-6">
      <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">Methodology v{RUBRIC_VERSION}</p>
      <h1 className="mt-2 text-4xl font-bold">How the BogaDoga gate works</h1>
      <p className="mt-4 max-w-3xl leading-8 text-stone-700">{METHODOLOGY_CAVEAT}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Card title="Composite weights" rows={Object.entries(COMPOSITE_WEIGHTS).map(([key, value]) => `${key}: ${Math.round(value * 100)}%`)} />
        <Card title="Verdict thresholds" rows={Object.entries(VERDICT_THRESHOLDS).map(([key, value]) => `${key}: ${value}`)} />
        <Card title="Quality dimensions" rows={QUALITY_DIMENSIONS.map((dimension) => `${dimension.title}: ${dimension.detail}`)} />
        <Card title="Slop signals" rows={SLOP_SIGNALS.map((signal) => `${signal.title}: ${signal.detail}`)} />
      </div>
    </section>
  );
}

function Card({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm leading-6 text-stone-700">
        {rows.map((row) => (
          <li key={row}>{row}</li>
        ))}
      </ul>
    </div>
  );
}
