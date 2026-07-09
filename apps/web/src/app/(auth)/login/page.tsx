import Link from "next/link";
import { login } from "@/actions/auth";

export default function LoginPage() {
  return (
    <section className="mx-auto max-w-md">
      <div className="warm-card rounded-3xl p-6">
        <h1 className="text-3xl font-bold">Welcome back</h1>
        <p className="mt-2 text-stone-600">Sign in to your books, readers, and agent notes.</p>
        <form action={login} className="mt-6 grid gap-4">
          <input name="email" type="email" required placeholder="Email" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
          <input name="password" type="password" required placeholder="Password" className="rounded-2xl border border-stone-900/15 bg-white/80 px-4 py-3" />
          <button className="primary-cta justify-self-start" type="submit">
            Sign in
          </button>
        </form>
        <p className="mt-5 text-sm text-stone-600">
          New here?{" "}
          <Link href="/register" className="font-bold text-amber-800">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
