import { notFound } from "next/navigation";
import { generateFormat, generateMetadata } from "@/actions/studio";
import { requireUser } from "@/lib/auth";
import { getBookById, getBookVault } from "@/lib/data";

export default async function VaultPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const book = getBookById(id);
  if (!book || book.userId !== user.id) notFound();
  const vault = getBookVault(book);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Rights Vault</h1>
      <p className="mt-2 text-stone-600">Everything stored for {book.title} stays exportable.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <form action={generateMetadata}>
          <input type="hidden" name="bookId" value={book.id} />
          <button className="primary-cta" type="submit">
            Generate metadata
          </button>
        </form>
        {["epub", "print_pdf", "large_print", "dyslexia_friendly"].map((kind) => (
          <form key={kind} action={generateFormat}>
            <input type="hidden" name="bookId" value={book.id} />
            <input type="hidden" name="kind" value={kind} />
            <button className="secondary-cta bg-white/60" type="submit">
              {kind.replace(/_/g, " ")}
            </button>
          </form>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <VaultList title="Versions" rows={vault.versions.map((v) => `Version ${v.versionNumber} · ${v.wordCount} words`)} />
        <VaultList title="Formats" rows={vault.formats.map((f) => `${f.kind} · ${f.location.slice(0, 32)}...`)} />
        <VaultList title="Metadata" rows={vault.metadata.map((m) => `${m.tagline} · ${m.keywords.join(", ")}`)} />
        <VaultList title="Content exports" rows={vault.content.map((c) => `${c.kind} · ${c.title}`)} />
      </div>
    </section>
  );
}

function VaultList({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-stone-700">
        {rows.length === 0 ? <li>Nothing here yet.</li> : rows.map((row) => <li key={row}>{row}</li>)}
      </ul>
    </div>
  );
}
