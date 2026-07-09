import Link from "next/link";
import type { Book, PenName } from "@/lib/data";

export function BookCard({ book, pen }: { book: Book; pen: PenName | null }) {
  const href = book.status === "published" ? `/book/${book.slug}` : `/studio/books/${book.id}`;
  return (
    <article className="warm-card overflow-hidden rounded-3xl">
      <Link href={href} className="block">
        <div className="aspect-[4/3] bg-stone-900/90 p-5 text-white">
          {book.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={book.coverUrl} alt="" className="h-full w-full rounded-2xl object-cover" />
          ) : (
            <div className="flex h-full flex-col justify-between rounded-2xl border border-white/20 p-4">
              <span className="text-xs uppercase tracking-[0.25em] text-amber-200">BogaDoga</span>
              <strong className="text-2xl">{book.title}</strong>
              <span>{pen?.name ?? "Pen name"}</span>
            </div>
          )}
        </div>
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold">{book.title}</h3>
            <span className="rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase">{book.status}</span>
          </div>
          <p className="mt-2 text-sm text-stone-600">
            {pen?.name ?? "No pen name"} · {book.genre.replace(/_/g, " ")}
          </p>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-700">
            {book.description || "No blurb yet. Generate metadata when the manuscript is ready."}
          </p>
        </div>
      </Link>
    </article>
  );
}
