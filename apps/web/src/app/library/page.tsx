import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getBookById, getLibrary } from "@/lib/data";

export default async function LibraryPage() {
  const user = await requireUser();
  const items = getLibrary(user.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Library</h1>
      <p className="mt-2 text-stone-600">Your shelves across sealed books.</p>
      <div className="mt-6 grid gap-3">
        {items.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-stone-600">Your shelves are empty. Discover a sealed book to begin.</p>
        ) : (
          items.map((item) => {
            const book = getBookById(item.bookId);
            return (
              <Link key={item.id} href={book ? `/read/${book.slug}` : "/discover"} className="rounded-2xl bg-white/65 p-4">
                <strong>{book?.title ?? "Missing book"}</strong>
                <p className="text-sm text-stone-600">{item.shelf.replace(/_/g, " ")}</p>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
