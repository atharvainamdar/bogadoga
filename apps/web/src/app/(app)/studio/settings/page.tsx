import { eq } from "drizzle-orm";
import { byokKeys, getDb, imprints, penNames, royaltyEntries } from "@bogadoga/db";
import { createImprint, importRoyalties, saveByokKey } from "@/actions/ops";
import { requireUser } from "@/lib/auth";

export default async function StudioSettingsPage() {
  const user = await requireUser();
  const db = getDb();
  const pens = db.select().from(penNames).where(eq(penNames.userId, user.id)).all();
  const keys = db.select().from(byokKeys).where(eq(byokKeys.userId, user.id)).all();
  const orgs = db.select().from(imprints).where(eq(imprints.ownerUserId, user.id)).all();
  const royalties = pens.flatMap((pen) =>
    db.select().from(royaltyEntries).where(eq(royaltyEntries.penNameId, pen.id)).all(),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section className="warm-card rounded-3xl p-6">
        <h1 className="text-3xl font-bold">Studio settings</h1>
        <p className="mt-2 text-stone-600">BYOK keys, imprint workspace, and a simple royalty ledger.</p>

        <h2 className="mt-8 text-xl font-bold">BYOK partner keys</h2>
        <form action={saveByokKey} className="mt-4 grid gap-3">
          <select name="partner" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required>
            <option value="elevenlabs">ElevenLabs (audio)</option>
            <option value="openai">OpenAI</option>
            <option value="anthropic">Anthropic</option>
            <option value="image">Image partner</option>
            <option value="video">Video / trailer</option>
          </select>
          <input name="label" placeholder="Label" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required />
          <input
            name="apiKey"
            type="password"
            placeholder="API key"
            className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3"
            required
          />
          <button className="primary-cta" type="submit">
            Save key
          </button>
        </form>
        <ul className="mt-4 space-y-2 text-sm text-stone-700">
          {keys.length === 0 ? (
            <li>No keys yet — expensive media stays BYOK.</li>
          ) : (
            keys.map((k) => (
              <li key={k.id}>
                {k.partner} · {k.label}
              </li>
            ))
          )}
        </ul>
      </section>

      <section className="warm-card rounded-3xl p-6">
        <h2 className="text-xl font-bold">Imprint workspace</h2>
        <form action={createImprint} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            name="name"
            placeholder="Imprint name"
            className="flex-1 rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3"
            required
          />
          <button className="secondary-cta bg-white/60" type="submit">
            Create imprint
          </button>
        </form>
        <ul className="mt-4 space-y-2 text-sm text-stone-700">
          {orgs.length === 0 ? <li>No imprint yet.</li> : orgs.map((o) => <li key={o.id}>{o.name}</li>)}
        </ul>

        <h2 className="mt-10 text-xl font-bold">Royalty / expense import</h2>
        <form action={importRoyalties} className="mt-4 grid gap-3">
          <select name="penNameId" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required>
            {pens.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <select name="kind" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3">
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
          <input name="source" placeholder="Source (kdp, ads, isbn…)" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required />
          <input name="periodMonth" placeholder="2026-07" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required />
          <input name="amountCents" type="number" placeholder="Amount in cents" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" required />
          <button className="secondary-cta bg-white/60" type="submit">
            Import row
          </button>
        </form>
        <ul className="mt-4 max-h-48 space-y-2 overflow-auto text-sm text-stone-700">
          {royalties.length === 0 ? (
            <li>No royalty rows yet.</li>
          ) : (
            royalties.map((r) => (
              <li key={r.id}>
                {r.periodMonth} · {r.kind} · {r.source} · ${(r.amountCents / 100).toFixed(2)}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
