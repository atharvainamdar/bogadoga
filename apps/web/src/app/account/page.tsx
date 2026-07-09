import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getUserPenNames } from "@/lib/data";

export default async function AccountPage() {
  const user = await requireUser();
  const pens = getUserPenNames(user.id);
  return (
    <section className="warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Account</h1>
      <p className="mt-2 text-stone-600">Your verified identity stays private. Pen names are the public face.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white/65 p-4">
          <h2 className="font-bold">Legal identity</h2>
          <dl className="mt-3 space-y-2 text-sm text-stone-700">
            <div className="flex justify-between gap-3">
              <dt>Display name</dt>
              <dd className="font-semibold">{user.displayName}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Email</dt>
              <dd className="font-semibold">{user.email}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Role</dt>
              <dd className="font-semibold">{user.role}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Verification</dt>
              <dd className="font-semibold">{user.verificationTier}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Membership</dt>
              <dd className="font-semibold">{user.membershipStatus}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>Pen privacy</dt>
              <dd className="font-semibold">{user.penPrivacyMode ? "On" : "Off"}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link className="secondary-cta bg-[#F7F1E8]" href="/verify">
              Verify
            </Link>
            <Link className="secondary-cta bg-[#F7F1E8]" href="/billing">
              Billing
            </Link>
            <Link className="secondary-cta bg-[#F7F1E8]" href="/studio/settings">
              Studio settings
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-white/65 p-4">
          <h2 className="font-bold">Pen names</h2>
          <ul className="mt-3 space-y-2 text-sm text-stone-700">
            {pens.map((pen) => (
              <li key={pen.id} className="flex items-center justify-between gap-3">
                <span>{pen.name}</span>
                <Link className="font-semibold text-amber-900" href={`/pen/${pen.slug}`}>
                  Public page
                </Link>
              </li>
            ))}
            {pens.length === 0 ? <li>No pen names yet — create one in Studio.</li> : null}
          </ul>
        </div>
      </div>
    </section>
  );
}
