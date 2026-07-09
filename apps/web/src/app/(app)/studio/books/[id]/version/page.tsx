import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { bookVersions, getDb, suggestions } from "@bogadoga/db";
import { publishNewVersion } from "@/actions/studio";
import { requireUser } from "@/lib/auth";
import { getBookById } from "@/lib/data";

export default async function VersionTrailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const book = getBookById(id);
  if (!book || book.userId !== user.id) notFound();
  const db = getDb();
  const versions = db
    .select()
    .from(bookVersions)
    .where(eq(bookVersions.bookId, book.id))
    .all()
    .sort((a, b) => b.versionNumber - a.versionNumber);
  const openSuggestions = db
    .select()
    .from(suggestions)
    .where(eq(suggestions.bookId, book.id))
    .all()
    .filter((s) => s.status === "open" || s.status === "accepted");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="warm-card rounded-3xl p-6">
        <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">Version Trail</p>
        <h1 className="mt-2 text-4xl font-bold">{book.title}</h1>
        <p className="mt-2 text-stone-600">
          Ship an improved manuscript. Accepted suggestions can be linked so readers see what changed and why. A new
          version clears the seal until you re-run the gate.
        </p>
        <form action={publishNewVersion} className="mt-6 grid gap-3">
          <input type="hidden" name="bookId" value={book.id} />
          <textarea
            name="changelog"
            required
            rows={3}
            placeholder="What changed and why (shown on the public Version Trail)"
            className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3"
          />
          <input
            name="linkedSuggestionIds"
            placeholder="Suggestion ids to link (comma-separated)"
            className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3"
          />
          <textarea
            name="manuscript"
            required
            rows={14}
            placeholder={"# Chapter 1\n\nPaste the full revised manuscript…"}
            className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3 font-mono text-sm"
          />
          <button className="primary-cta" type="submit">
            Publish new version
          </button>
        </form>
        <Link href={`/studio/books/${book.id}`} className="mt-4 inline-block text-sm font-bold text-amber-800">
          Back to book
        </Link>
      </section>
      <section className="warm-card rounded-3xl p-6">
        <h2 className="text-2xl font-bold">History</h2>
        <ul className="mt-4 space-y-3">
          {versions.map((v) => (
            <li key={v.id} className="rounded-2xl bg-white/65 p-4">
              <strong>
                v{v.versionNumber}
                {v.id === book.currentVersionId ? " · current" : ""}
              </strong>
              <p className="mt-2 text-sm leading-6 text-stone-700">{v.changelog || "No changelog."}</p>
              {v.linkedSuggestionIds.length > 0 ? (
                <p className="mt-2 text-xs text-stone-500">Linked suggestions: {v.linkedSuggestionIds.join(", ")}</p>
              ) : null}
            </li>
          ))}
        </ul>
        <h2 className="mt-8 text-xl font-bold">Suggestions to link</h2>
        <ul className="mt-3 space-y-2 text-sm text-stone-700">
          {openSuggestions.length === 0 ? (
            <li>No open suggestions.</li>
          ) : (
            openSuggestions.map((s) => (
              <li key={s.id}>
                <code className="text-xs">{s.id}</code> · ch {s.chapterIndex + 1} · {s.status}
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
