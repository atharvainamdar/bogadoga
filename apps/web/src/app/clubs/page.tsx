import Link from "next/link";
import { getClubs } from "@/lib/data";

export default function ClubsPage() {
  const clubs = getClubs();
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Reader clubs</h1>
      <p className="mt-2 text-stone-600">Verified rooms for spoiler-aware discussion.</p>
      <div className="mt-6 grid gap-3">
        {clubs.length === 0 ? (
          <p className="rounded-2xl bg-white/60 p-4 text-stone-600">No clubs yet. Seed data can add the first rooms.</p>
        ) : (
          clubs.map((club) => (
            <Link key={club.id} href={`/clubs/${club.slug}`} className="rounded-2xl bg-white/65 p-4">
              <strong>{club.name}</strong>
              <p className="text-sm text-stone-600">{club.description}</p>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
