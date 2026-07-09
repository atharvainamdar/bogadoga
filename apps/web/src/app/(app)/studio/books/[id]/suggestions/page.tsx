import { notFound } from "next/navigation";
import { resolveSuggestion } from "@/actions/community";
import { requireUser } from "@/lib/auth";
import { getBookById, getBookSuggestions } from "@/lib/data";

export default async function SuggestionsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const book = getBookById(id);
  if (!book || book.userId !== user.id) notFound();
  const rows = getBookSuggestions(book.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Suggestions for {book.title}</h1>
      <p className="mt-2 text-stone-600">Accepted suggestions become part of the public Version Trail.</p>
      <div className="mt-6 grid gap-4">
        {rows.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-stone-600">No reader suggestions yet.</p>
        ) : (
          rows.map((suggestion) => (
            <article key={suggestion.id} className="rounded-2xl bg-white/65 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <strong>Chapter {suggestion.chapterIndex + 1}</strong>
                <span className="rounded-full bg-[#F7F1E8] px-3 py-1 text-xs font-bold uppercase">{suggestion.status}</span>
              </div>
              {suggestion.quote ? <blockquote className="mt-3 border-l-4 border-amber-700 pl-3 text-stone-600">{suggestion.quote}</blockquote> : null}
              <p className="mt-3 leading-7">{suggestion.body}</p>
              <form action={resolveSuggestion} className="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                <input type="hidden" name="suggestionId" value={suggestion.id} />
                <input type="hidden" name="bookId" value={book.id} />
                <input name="response" placeholder="Warm response to the reader" className="rounded-2xl border border-stone-900/15 bg-white px-4 py-3" />
                <select name="status" className="rounded-2xl border border-stone-900/15 bg-white px-4 py-3">
                  <option value="accepted">Accept</option>
                  <option value="discussing">Discuss</option>
                  <option value="declined">Decline</option>
                </select>
                <button className="primary-cta sm:col-span-2 sm:justify-self-start" type="submit">
                  Save response
                </button>
              </form>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
