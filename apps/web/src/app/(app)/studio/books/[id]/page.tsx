import Link from "next/link";
import { notFound } from "next/navigation";
import { autoLaunchAction, publishBookAction, runGateAction, setMode } from "@/actions/books";
import { generateCover, generateFormat, generateMetadata, prepareStorePush, publishSite } from "@/actions/studio";
import { ScorePanel } from "@/components/score-panel";
import { requireUser } from "@/lib/auth";
import { getBookById, getBookChapters, getLatestGateRun } from "@/lib/data";

export default async function BookDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const book = getBookById(id);
  if (!book || book.userId !== user.id) notFound();
  const gateRun = getLatestGateRun(book);
  const chs = getBookChapters(book);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="warm-card rounded-3xl p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">{book.status}</p>
            <h1 className="mt-2 text-4xl font-bold">{book.title}</h1>
            <p className="mt-2 text-stone-600">
              {book.genre.replace(/_/g, " ")} · {chs.length} chapter{chs.length === 1 ? "" : "s"}
            </p>
          </div>
          <form action={setMode} className="flex gap-2">
            <input type="hidden" name="bookId" value={book.id} />
            <select name="mode" defaultValue={book.mode} className="rounded-full border border-stone-900/15 bg-white/80 px-4 py-2">
              <option value="auto">Auto</option>
              <option value="hybrid">Hybrid</option>
              <option value="manual">Manual</option>
            </select>
            <button className="secondary-cta bg-white/60 py-2" type="submit">
              Set mode
            </button>
          </form>
        </div>
        <p className="mt-5 leading-8 text-stone-700">{book.description || "No blurb yet. Generate metadata after the gate or write one in your next version."}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <form action={runGateAction}>
            <input type="hidden" name="bookId" value={book.id} />
            <button className="primary-cta" type="submit">
              Run gate
            </button>
          </form>
          <form action={autoLaunchAction}>
            <input type="hidden" name="bookId" value={book.id} />
            <button className="secondary-cta bg-white/60" type="submit">
              Auto launch
            </button>
          </form>
          <form action={publishBookAction}>
            <input type="hidden" name="bookId" value={book.id} />
            <button className="secondary-cta bg-white/60" type="submit">
              Publish
            </button>
          </form>
        </div>
        <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold text-amber-800">
          <Link href={`/studio/books/${book.id}/suggestions`}>Suggestions</Link>
          <Link href={`/studio/books/${book.id}/version`}>Version Trail</Link>
          <Link href={`/studio/books/${book.id}/vault`}>Rights Vault</Link>
          <Link href={`/studio/content/${book.id}`}>Content Studio</Link>
          <Link href={`/studio/agency/${book.id}`}>Agency</Link>
          <Link href="/studio/settings">Settings</Link>
          {book.status === "published" || book.status === "passed" ? (
            <Link href={`/book/${book.slug}`}>Public page</Link>
          ) : null}
        </div>
      </section>
      <ScorePanel gateRun={gateRun} />
      <section className="warm-card rounded-3xl p-6 lg:col-span-2">
        <h2 className="text-2xl font-bold">Checklist</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(gateRun?.checklist ?? []).length === 0 ? (
            <p className="rounded-2xl bg-white/60 p-4 text-stone-600">No checklist yet. Run the gate to get exact next edits.</p>
          ) : (
            gateRun?.checklist.map((item) => (
              <div key={`${item.code}-${item.title}`} className="rounded-2xl bg-white/65 p-4">
                <strong>{item.title}</strong>
                <p className="mt-2 text-sm leading-6 text-stone-700">{item.detail}</p>
              </div>
            ))
          )}
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-4">
          <form action={generateCover} className="rounded-2xl bg-white/55 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <p className="font-bold">Cover</p>
            <button className="secondary-cta mt-3 bg-[#F7F1E8] py-2 text-sm" type="submit">
              Generate cover
            </button>
          </form>
          <form action={generateMetadata} className="rounded-2xl bg-white/55 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <p className="font-bold">Metadata</p>
            <button className="secondary-cta mt-3 bg-[#F7F1E8] py-2 text-sm" type="submit">
              Generate metadata
            </button>
          </form>
          <form action={generateFormat} className="rounded-2xl bg-white/55 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <input type="hidden" name="kind" value="epub" />
            <p className="font-bold">EPUB</p>
            <button className="secondary-cta mt-3 bg-[#F7F1E8] py-2 text-sm" type="submit">
              Format EPUB
            </button>
          </form>
          <form action={publishSite} className="rounded-2xl bg-white/55 p-4">
            <input type="hidden" name="bookId" value={book.id} />
            <p className="font-bold">Site</p>
            <button className="secondary-cta mt-3 bg-[#F7F1E8] py-2 text-sm" type="submit">
              Publish site
            </button>
          </form>
          <form action={prepareStorePush} className="rounded-2xl bg-white/55 p-4 sm:col-span-2">
            <input type="hidden" name="bookId" value={book.id} />
            <p className="font-bold">Store push</p>
            <select name="store" className="mt-3 w-full rounded-full border border-stone-900/15 bg-white/80 px-4 py-2 text-sm">
              <option value="draft2digital">Draft2Digital</option>
              <option value="publishdrive">PublishDrive</option>
              <option value="kdp_assisted">KDP (assisted export)</option>
              <option value="ingram">Ingram</option>
            </select>
            <button className="secondary-cta mt-3 bg-[#F7F1E8] py-2 text-sm" type="submit">
              Prepare package
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
