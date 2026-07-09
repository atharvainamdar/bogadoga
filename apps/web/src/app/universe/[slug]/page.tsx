import Link from "next/link";
import { notFound } from "next/navigation";
import { getBookById, getUniverseBySlug, getUniverseEntries } from "@/lib/data";

export default async function UniversePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const universe = getUniverseBySlug(slug);
  if (!universe || universe.status === "draft") notFound();
  const book = getBookById(universe.bookId);
  const entries = getUniverseEntries(universe.id);
  const byKind = entries.reduce<Record<string, typeof entries>>((acc, entry) => {
    acc[entry.kind] = acc[entry.kind] ?? [];
    acc[entry.kind]!.push(entry);
    return acc;
  }, {});
  return (
    <section className="warm-card rounded-3xl p-6">
      <p className="text-sm font-bold uppercase tracking-wide text-amber-800">Book Universe</p>
      <h1 className="mt-2 text-5xl font-bold">{universe.title}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-stone-700">{universe.description}</p>
      {book ? (
        <Link className="secondary-cta mt-5 inline-flex bg-white/65" href={`/book/${book.slug}`}>
          Back to {book.title}
        </Link>
      ) : null}
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {Object.entries(byKind).map(([kind, rows]) => (
          <div key={kind} className="rounded-2xl bg-white/65 p-4">
            <h2 className="text-xl font-bold capitalize">{kind}</h2>
            <ul className="mt-3 space-y-3">
              {rows.map((entry) => (
                <li key={entry.id}>
                  <p className="font-semibold">{entry.title}</p>
                  <p className="mt-1 text-sm leading-6 text-stone-600">{entry.body}</p>
                  {!entry.canon ? <p className="mt-1 text-xs uppercase tracking-wide text-amber-800">Fanon / theory</p> : null}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {entries.length === 0 ? <p className="text-stone-600">Universe entries will appear after generation.</p> : null}
      </div>
    </section>
  );
}