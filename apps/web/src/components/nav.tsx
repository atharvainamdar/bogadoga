import Link from "next/link";
import { logout } from "@/actions/auth";
import { getSession } from "@/lib/auth";

export async function Nav() {
  const session = await getSession();
  return (
    <header className="sticky top-0 z-20 border-b border-stone-900/10 bg-[#F7F1E8]/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
          BogaDoga
        </Link>
        <div className="flex items-center gap-3 text-sm font-semibold text-stone-700">
          <Link href="/discover">Discover</Link>
          <Link href="/home">Home</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/library">Library</Link>
          <Link href="/clubs">Clubs</Link>
          {session ? <Link href="/analytics">Analytics</Link> : null}
          {session ? <Link href="/billing">Billing</Link> : null}
          {session ? <Link href="/account">Account</Link> : null}
          {session ? <Link href="/ops">Ops</Link> : null}
          <Link href="/trust/rubric">Rubric</Link>
          {session ? (
            <form action={logout}>
              <button className="secondary-cta py-2" type="submit">
                Sign out
              </button>
            </form>
          ) : (
            <Link className="primary-cta py-2" href="/login">
              Sign in
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}
