import Link from "next/link";
import { createPenName } from "@/actions/books";
import { BookCard } from "@/components/book-card";
import { requireUser } from "@/lib/auth";
import { getPenById, getUserBooks, getUserPenNames } from "@/lib/data";

export default async function StudioPage() {
  const user = await requireUser();
  const pens = getUserPenNames(user.id);
  const userBooks = getUserBooks(user.id);
  return (
    <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
      <section className="warm-card rounded-3xl p-5">
        <h1 className="text-3xl font-bold">Studio</h1>
        <p className="mt-2 text-stone-600">Pen names, drafts, gate runs, and launch controls.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/studio/upload" className="primary-cta inline-flex">
            Upload manuscript
          </Link>
          <Link href="/studio/settings" className="secondary-cta inline-flex bg-white/60">
            Settings
          </Link>
        </div>
        <div className="mt-6">
          <h2 className="font-sans text-sm font-bold uppercase tracking-wide text-stone-500">Pen names</h2>
          <div className="mt-3 space-y-2">
            {pens.map((pen) => (
              <div key={pen.id} className="rounded-2xl bg-white/60 p-4">
                <strong>{pen.name}</strong>
                <p className="text-sm text-stone-600">/{pen.slug}</p>
              </div>
            ))}
          </div>
          <form action={createPenName} className="mt-4 grid gap-2">
            <input name="name" placeholder="New pen name" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
            <input name="genreFocus" placeholder="Genre focus" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
            <button className="secondary-cta bg-white/60" type="submit">
              Add pen name
            </button>
          </form>
        </div>
      </section>
      <section>
        <h2 className="mb-4 text-2xl font-bold">Books</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {userBooks.length === 0 ? (
            <div className="warm-card rounded-3xl p-6 text-stone-600">No books yet. Upload a manuscript to begin.</div>
          ) : (
            userBooks.map((book) => <BookCard key={book.id} book={book} pen={getPenById(book.penNameId)} />)
          )}
        </div>
      </section>
    </div>
  );
}
