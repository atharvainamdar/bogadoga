import { BookCard } from "@/components/book-card";
import { getPenById, getPublishedBooks } from "@/lib/data";

export default function DiscoverPage() {
  const books = getPublishedBooks();
  return (
    <section>
      <div className="warm-card rounded-3xl p-6">
        <h1 className="text-4xl font-bold">Discover sealed books</h1>
        <p className="mt-2 text-stone-600">Published books here have passed the BogaDoga gate. Scores stay public.</p>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {books.length === 0 ? (
          <div className="warm-card rounded-3xl p-6 text-stone-600">No published books yet. The first sealed launch will appear here.</div>
        ) : (
          books.map((book) => <BookCard key={book.id} book={book} pen={getPenById(book.penNameId)} />)
        )}
      </div>
    </section>
  );
}
