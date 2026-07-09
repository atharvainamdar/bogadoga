import Link from "next/link";
import { register } from "@/actions/auth";

export default function RegisterPage() {
  return (
    <section className="mx-auto max-w-md">
      <div className="warm-card rounded-3xl p-6">
        <h1 className="text-3xl font-bold">Join BogaDoga</h1>
        <p className="mt-2 text-stone-600">Start with a verified account and a private pen-name workspace.</p>
        <form action={register} className="mt-6 grid gap-4">
          <input name="displayName" required placeholder="Display name" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
          <input name="email" type="email" required placeholder="Email" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
          <input name="password" type="password" required minLength={8} placeholder="Password" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
          <button className="primary-cta justify-self-start" type="submit">
            Join for $1
          </button>
        </form>
        <p className="mt-5 text-sm text-stone-600">
          Already a member?{" "}
          <Link href="/login" className="font-bold text-amber-800">
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
