import { notFound } from "next/navigation";
import { createClubPost } from "@/actions/community";
import { getSession } from "@/lib/auth";
import { getClub, getClubPosts, getUserById } from "@/lib/data";

export default async function ClubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const club = getClub(slug);
  if (!club) notFound();
  const posts = getClubPosts(club.id);
  const session = await getSession();
  return (
    <section className="warm-card rounded-3xl p-6">
      <p className="font-sans text-sm font-bold uppercase tracking-wide text-amber-800">{club.genre ?? "reader club"}</p>
      <h1 className="mt-2 text-4xl font-bold">{club.name}</h1>
      <p className="mt-4 max-w-2xl leading-8 text-stone-700">{club.description || "A calm room for verified readers."}</p>
      {session ? (
        <form action={createClubPost} className="mt-6 grid gap-3 rounded-2xl bg-white/65 p-4">
          <input type="hidden" name="clubId" value={club.id} />
          <input type="hidden" name="slug" value={club.slug} />
          <textarea
            name="body"
            required
            minLength={8}
            rows={4}
            placeholder="Share a spoiler-safe thought..."
            className="rounded-2xl border border-stone-900/15 px-4 py-3"
          />
          <label className="flex items-center gap-2 text-sm text-stone-600">
            <input type="checkbox" name="spoiler" value="true" />
            Contains spoilers
          </label>
          <button className="primary-cta w-fit" type="submit">
            Post to club
          </button>
        </form>
      ) : null}
      <div className="mt-6 space-y-4">
        {posts.map((post) => {
          const author = getUserById(post.userId);
          return (
            <article key={post.id} className="rounded-2xl bg-white/60 p-4">
              <div className="flex items-center justify-between gap-3 text-sm text-stone-500">
                <span className="font-semibold text-stone-800">{author?.displayName ?? "Verified reader"}</span>
                {post.spoiler ? <span className="uppercase tracking-wide text-amber-800">Spoiler</span> : null}
              </div>
              <p className="mt-3 leading-7 text-stone-700">{post.body}</p>
            </article>
          );
        })}
        {posts.length === 0 ? (
          <div className="rounded-2xl bg-white/60 p-4 text-stone-600">No posts yet — be the first verified voice here.</div>
        ) : null}
      </div>
    </section>
  );
}
