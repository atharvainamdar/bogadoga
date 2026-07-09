import Link from "next/link";
import { notFound } from "next/navigation";
import { addReview, addSuggestion, addToShelf, askQuestion, followPen } from "@/actions/community";
import { ScorePanel } from "@/components/score-panel";
import {
  getBookBySlug,
  getBookChapters,
  getBookGateRuns,
  getBookQa,
  getBookReviews,
  getCurrentVersion,
  getLatestGateRun,
  getPenById,
} from "@/lib/data";

export default async function PublicBookPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const book = getBookBySlug(slug);
  if (!book || book.status !== "published") notFound();
  const pen = getPenById(book.penNameId);
  const chapters = getBookChapters(book);
  const sample = chapters[0];
  const version = getCurrentVersion(book);
  const gateRun = getLatestGateRun(book);
  const reviews = getBookReviews(book.id);
  const qa = getBookQa(book.id);
  const schema = {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title,
    author: pen?.name ?? "BogaDoga author",
    genre: book.genre,
    description: book.description,
    url: `/book/${book.slug}`,
  };
  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <aside className="warm-card rounded-3xl p-5">
        {book.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={book.coverUrl} alt="" className="aspect-[2/3] w-full rounded-2xl object-cover" />
        ) : (
          <div className="aspect-[2/3] rounded-2xl bg-stone-900 p-6 text-white">
            <p className="text-4xl font-bold">{book.title}</p>
            <p className="mt-4">{pen?.name}</p>
          </div>
        )}
        <form action={addToShelf} className="mt-4">
          <input type="hidden" name="bookId" value={book.id} />
          <input type="hidden" name="shelf" value="want_to_read" />
          <button className="primary-cta w-full" type="submit">
            Add to shelf
          </button>
        </form>
      </aside>
      <section className="warm-card rounded-3xl p-6">
        <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">BogaDoga Seal</p>
        <h1 className="mt-2 text-5xl font-bold">{book.title}</h1>
        <p className="mt-3 text-xl text-stone-700">by {pen ? <Link href={`/pen/${pen.slug}`}>{pen.name}</Link> : "Unknown pen"}</p>
        <p className="mt-5 leading-8 text-stone-700">{book.description || "A sealed BogaDoga book."}</p>
        {pen ? (
          <form action={followPen} className="mt-5">
            <input type="hidden" name="penNameId" value={pen.id} />
            <input type="hidden" name="slug" value={pen.slug} />
            <button className="secondary-cta bg-white/60" type="submit">
              Follow {pen.name}
            </button>
          </form>
        ) : null}
      </section>
      <ScorePanel gateRun={gateRun} />
      <section className="warm-card rounded-3xl p-6">
        <h2 className="text-2xl font-bold">Sample chapter</h2>
        {sample ? (
          <div className="mt-4 max-h-[28rem] overflow-hidden text-lg leading-8 text-stone-800">
            <h3 className="mb-3 font-bold">{sample.title}</h3>
            {sample.content.split(/\n\s*\n/).slice(0, 6).map((p) => (
              <p key={p.slice(0, 30)} className="mb-4">
                {p}
              </p>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-stone-600">No sample chapter is available yet.</p>
        )}
        <Link href={`/read/${book.slug}`} className="primary-cta mt-5 inline-flex">
          Start reading
        </Link>
      </section>
      <section className="warm-card rounded-3xl p-6 lg:col-span-2">
        <h2 className="text-2xl font-bold">Version Trail</h2>
        <p className="mt-2 text-stone-600">
          Version {version?.versionNumber ?? 1}. Gate runs: {getBookGateRuns(book.id).length}. Reader suggestions
          accepted into future versions will appear here.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <form action={addSuggestion} className="grid gap-3 rounded-2xl bg-white/65 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <input type="hidden" name="slug" value={book.slug} />
            <input name="chapterIndex" type="number" min="0" defaultValue="0" className="rounded-2xl border border-stone-900/15 px-4 py-3" />
            <textarea
              name="body"
              required
              minLength={10}
              placeholder="Leave a verified suggestion"
              className="rounded-2xl border border-stone-900/15 px-4 py-3"
            />
            <button className="secondary-cta bg-[#F7F1E8]" type="submit">
              Suggest an edit
            </button>
          </form>
          <form action={addReview} className="grid gap-3 rounded-2xl bg-white/65 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <input type="hidden" name="slug" value={book.slug} />
            <input name="rating" type="number" min="1" max="5" defaultValue="5" className="rounded-2xl border border-stone-900/15 px-4 py-3" />
            <textarea name="body" placeholder="Warm, honest review" className="rounded-2xl border border-stone-900/15 px-4 py-3" />
            <button className="secondary-cta bg-[#F7F1E8]" type="submit">
              Add review
            </button>
          </form>
        </div>
        <p className="mt-5 text-sm text-stone-600">
          {reviews.length} verified review{reviews.length === 1 ? "" : "s"} so far.
        </p>
      </section>
      <section className="warm-card rounded-3xl p-6 lg:col-span-2">
        <h2 className="text-2xl font-bold">Author Q&A</h2>
        <form action={askQuestion} className="mt-4 grid gap-3 rounded-2xl bg-white/65 p-4">
          <input type="hidden" name="bookId" value={book.id} />
          <input type="hidden" name="slug" value={book.slug} />
          <textarea
            name="question"
            required
            minLength={8}
            placeholder="Ask the author something spoiler-safe..."
            className="rounded-2xl border border-stone-900/15 px-4 py-3"
          />
          <button className="secondary-cta w-fit bg-[#F7F1E8]" type="submit">
            Ask a question
          </button>
        </form>
        <ul className="mt-4 space-y-3">
          {qa.map((thread) => (
            <li key={thread.id} className="rounded-2xl bg-white/65 p-4">
              <p className="font-semibold">{thread.question}</p>
              <p className="mt-2 text-sm text-stone-600">{thread.answer ?? "Waiting for the author."}</p>
            </li>
          ))}
          {qa.length === 0 ? <li className="text-sm text-stone-600">No questions yet.</li> : null}
        </ul>
      </section>
    </div>
  );
}
