import { notFound } from "next/navigation";
import {
  connectSocialMock,
  generateAds,
  generateEmails,
  generateLaunchPlan,
  generateSocial,
  sendArcBatch,
} from "@/actions/agency";
import { requireUser } from "@/lib/auth";
import { getBookById, getGeneratedAssets } from "@/lib/data";

export default async function AgencyPage({ params }: { params: Promise<{ bookId: string }> }) {
  const user = await requireUser();
  const { bookId } = await params;
  const book = getBookById(bookId);
  if (!book || book.userId !== user.id) notFound();
  const assets = getGeneratedAssets(book.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Agency tools</h1>
      <p className="mt-2 text-stone-600">Launch support for {book.title}. Spend stays on the author account.</p>
      <div className="mt-6 grid gap-3 md:grid-cols-5">
        <ActionForm bookId={book.id} action={generateEmails} label="Generate emails" primary />
        <ActionForm bookId={book.id} action={generateSocial} label="Generate social" />
        <ActionForm bookId={book.id} action={generateAds} label="Generate ads" />
        <ActionForm bookId={book.id} action={generateLaunchPlan} label="Launch plan" />
        <ActionForm bookId={book.id} action={sendArcBatch} label="Send ARC batch" />
      </div>
      <form action={sendArcBatch} className="mt-6 grid gap-3 rounded-2xl bg-white/65 p-4 md:grid-cols-[1fr_2fr_auto]">
        <input type="hidden" name="bookId" value={book.id} />
        <input name="teamName" placeholder="ARC team name" className="rounded-2xl border border-stone-900/15 px-4 py-3" />
        <input
          name="memberEmails"
          placeholder="reader1@example.com, reader2@example.com"
          className="rounded-2xl border border-stone-900/15 px-4 py-3"
        />
        <button className="secondary-cta bg-[#F7F1E8]" type="submit">
          Custom ARC send
        </button>
      </form>
      <form action={connectSocialMock} className="mt-6 grid gap-3 rounded-2xl bg-white/65 p-4 md:grid-cols-[1fr_1fr_auto]">
        <input type="hidden" name="bookId" value={book.id} />
        <select name="platform" className="rounded-2xl border border-stone-900/15 px-4 py-3">
          <option value="instagram">Instagram</option>
          <option value="x">X</option>
          <option value="tiktok">TikTok</option>
          <option value="facebook">Facebook</option>
        </select>
        <input name="handle" placeholder="@penname" className="rounded-2xl border border-stone-900/15 px-4 py-3" />
        <button className="secondary-cta bg-[#F7F1E8]" type="submit">
          Connect mock
        </button>
      </form>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <Box title="Email sequences" rows={assets.emails.map((email) => email.name)} />
        <Box title="Social posts" rows={assets.social.slice(0, 8).map((post) => `${post.platform}: ${post.content.slice(0, 70)}...`)} />
        <Box title="Ad campaigns" rows={assets.ads.map((ad) => `${ad.platform}: ${ad.name}`)} />
        <Box title="Launch plans" rows={assets.launchPlans.map((plan) => `${plan.status}: ${plan.items.length} items`)} />
        <Box title="Connected socials" rows={assets.socialAccounts.map((account) => `${account.platform}: ${account.handle}`)} />
        <Box
          title="ARC teams"
          rows={assets.arcs.flatMap((team) => [
            `${team.name} (${team.members.length} members)`,
            ...team.members.slice(0, 5).map((member) => `  ${member.email} — ${member.status}`),
          ])}
        />
      </div>
    </section>
  );
}

function ActionForm({
  action,
  bookId,
  label,
  primary,
}: {
  action: (formData: FormData) => Promise<void>;
  bookId: string;
  label: string;
  primary?: boolean;
}) {
  return (
    <form action={action} className="rounded-2xl bg-white/65 p-4">
      <input type="hidden" name="bookId" value={bookId} />
      {label === "Generate ads" ? <input type="hidden" name="platform" value="meta" /> : null}
      {label === "Generate emails" ? <input type="hidden" name="kind" value="launch" /> : null}
      <button className={primary ? "primary-cta" : "secondary-cta bg-[#F7F1E8]"} type="submit">
        {label}
      </button>
    </form>
  );
}

function Box({ title, rows }: { title: string; rows: string[] }) {
  return (
    <div className="rounded-2xl bg-white/65 p-4">
      <h2 className="font-bold">{title}</h2>
      <ul className="mt-3 space-y-2 text-sm text-stone-700">
        {rows.length === 0 ? <li>Nothing here yet.</li> : rows.map((row) => <li key={row}>{row}</li>)}
      </ul>
    </div>
  );
}
