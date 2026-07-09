import Link from "next/link";
import { nextStepMessage } from "@bogadoga/agents";
import { startMembership } from "@/actions/billing";
import { ChatThread } from "@/components/chat-thread";
import { requireUser } from "@/lib/auth";
import { getChat, getHomeStats, getUserBooks } from "@/lib/data";

export default async function HomePage() {
  const user = await requireUser();
  const stats = getHomeStats(user.id);
  const books = getUserBooks(user.id);
  const next = nextStepMessage(user.id);
  const messages = getChat(user.id);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <section className="warm-card rounded-3xl p-6">
        <p className="font-sans text-sm font-bold uppercase tracking-[0.25em] text-amber-800">Home</p>
        <h1 className="mt-3 text-4xl font-bold">Good to see you, {user.displayName}.</h1>
        <p className="mt-4 text-lg leading-8 text-stone-700">{next.content}</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {[
            ["Books", stats.books],
            ["Seals", stats.seals],
            ["List", stats.listSize],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-white/65 p-4 text-center">
              <p className="text-3xl font-bold">{value}</p>
              <p className="font-sans text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/studio/upload" className="primary-cta">
            Upload a book
          </Link>
          {user.membershipStatus !== "member" ? (
            <form action={startMembership}>
              <button className="secondary-cta bg-white/60" type="submit">
                Start $1 membership
              </button>
            </form>
          ) : null}
        </div>
      </section>
      <ChatThread messages={messages} />
      <section className="warm-card rounded-3xl p-6 lg:col-span-2">
        <h2 className="text-2xl font-bold">Current shelf</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {books.length === 0 ? (
            <p className="rounded-2xl bg-white/60 p-4 text-stone-600">No books yet. Your first upload starts the gate.</p>
          ) : (
            books.slice(0, 6).map((book) => (
              <Link key={book.id} href={`/studio/books/${book.id}`} className="rounded-2xl bg-white/60 p-4">
                <strong>{book.title}</strong>
                <p className="mt-1 text-sm text-stone-600">{book.status}</p>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
