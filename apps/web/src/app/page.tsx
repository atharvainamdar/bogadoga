import Link from "next/link";

export default function LandingPage() {
  return (
    <section className="relative isolate overflow-hidden rounded-[2rem] border border-stone-900/10 px-6 py-16 shadow-2xl sm:px-10 sm:py-24">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_20%,rgba(180,83,9,0.30),transparent_24rem),linear-gradient(135deg,#fff7ed,#f7f1e8_55%,#dfc7a7)]" />
      <div className="absolute inset-0 -z-10 opacity-25 [background-image:linear-gradient(30deg,rgba(28,25,23,.14)_12%,transparent_12.5%,transparent_87%,rgba(28,25,23,.14)_87.5%,rgba(28,25,23,.14)),linear-gradient(150deg,rgba(28,25,23,.14)_12%,transparent_12.5%,transparent_87%,rgba(28,25,23,.14)_87.5%,rgba(28,25,23,.14))] [background-size:42px_72px]" />
      <div className="max-w-3xl">
        <p className="mb-4 font-sans text-sm font-bold uppercase tracking-[0.35em] text-amber-800">Trust OS for books</p>
        <h1 className="text-6xl font-black tracking-tight text-stone-950 sm:text-8xl">BogaDoga</h1>
        <p className="mt-6 max-w-xl text-2xl leading-snug text-stone-800 sm:text-3xl">
          Trusted books. Warm agents. Real humans.
        </p>
        <p className="mt-5 max-w-2xl font-sans text-lg leading-8 text-stone-700">
          Books earn a public quality seal before publishing. Authors get a calm agent team for launch, community, and rights exports.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register" className="primary-cta">
            Join for $1
          </Link>
          <Link href="/login" className="secondary-cta bg-white/55">
            Sign in
          </Link>
        </div>
      </div>
    </section>
  );
}
