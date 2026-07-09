import { notFound } from "next/navigation";
import { getBookBySlug, getBookChapters } from "@/lib/data";
import { ReaderClient } from "./reader-client";

export default async function ReadPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book || book.status !== "published") notFound();
  const chapters = getBookChapters(book);
  return (
    <section>
      <div className="mb-5 warm-card rounded-3xl p-5">
        <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">Reader</p>
        <h1 className="mt-2 text-4xl font-bold">{book.title}</h1>
      </div>
      <ReaderClient bookId={book.id} slug={book.slug} chapters={chapters.map((chapter) => ({ title: chapter.title, content: chapter.content }))} />
    </section>
  );
}
