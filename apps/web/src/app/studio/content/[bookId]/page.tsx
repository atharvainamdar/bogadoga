import { notFound } from "next/navigation";
import { generateCourse, generateUniverse, generateWorkbook } from "@/actions/studio";
import { requireUser } from "@/lib/auth";
import { getBookById, getGeneratedAssets } from "@/lib/data";

export default async function ContentStudioPage({ params }: { params: Promise<{ bookId: string }> }) {
  const user = await requireUser();
  const { bookId } = await params;
  const book = getBookById(bookId);
  if (!book || book.userId !== user.id) notFound();
  const assets = getGeneratedAssets(book.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Content Studio</h1>
      <p className="mt-2 text-stone-600">Turn {book.title} into useful reader and learning assets.</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {[
          ["Book Universe", generateUniverse],
          ["Course", generateCourse],
          ["Workbook", generateWorkbook],
        ].map(([label, action]) => (
          <form key={String(label)} action={action}>
            <input type="hidden" name="bookId" value={book.id} />
            <button className={label === "Book Universe" ? "primary-cta" : "secondary-cta bg-white/60"} type="submit">
              Generate {String(label).toLowerCase()}
            </button>
          </form>
        ))}
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl bg-white/65 p-4">
          <h2 className="font-bold">Universes</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-700">
            {assets.universes.length === 0 ? (
              <li>Nothing generated yet.</li>
            ) : (
              assets.universes.map((u) => (
                <li key={u.id}>
                  <a className="font-semibold text-amber-900" href={`/universe/${u.slug}`}>
                    {u.title}
                  </a>
                </li>
              ))
            )}
          </ul>
        </div>
        <Box title="Courses" rows={assets.courses.map((c) => c.title)} />
        <Box title="Artifacts" rows={assets.artifacts.map((a) => `${a.kind}: ${a.title}`)} />
        <Box title="Sites" rows={assets.sites.map((s) => `${s.kind}: /s/${s.slug}`)} />
      </div>
    </section>
  );
}

function Box({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-stone-700">
        {rows.length === 0 ? <li>Nothing generated yet.</li> : rows.map((row) => <li key={row}>{row}</li>)}
      </ul>
    </div>
  );
}
