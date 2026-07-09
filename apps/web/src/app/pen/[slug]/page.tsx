import { notFound } from "next/navigation";
import { followPen } from "@/actions/community";
import { BookCard } from "@/components/book-card";
import { getBooksForPen, getPenBySlug } from "@/lib/data";

export default async function PenPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const pen = getPenBySlug(slug);
  if (!pen) notFound();
  const books = getBooksForPen(pen.id).filter((book) => book.status === "published" && book.latestGateVerdict === "pass");
  return (
    <section>
      <div className="warm-card rounded-3xl p-6">
        <h1 className="text-4xl font-bold">{pen.name}</h1>
        <p className="mt-2 max-w-2xl text-stone-700">{pen.bio || "A BogaDoga pen name with sealed books."}</p>
        <form action={followPen} className="mt-5">
          <input type="hidden" name="penNameId" value={pen.id} />
          <input type="hidden" name="slug" value={pen.slug} />
          <button className="primary-cta" type="submit">
            Follow pen
          </button>
        </form>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.length === 0 ? (
          <div className="warm-card rounded-3xl p-6 text-stone-600">No sealed published books yet.</div>
        ) : (
          books.map((book) => <BookCard key={book.id} book={book} pen={pen} />)
        )}
      </div>
    </section>
  );
}
