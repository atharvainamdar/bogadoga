import { startVerification } from "@/actions/auth";
import { requireUser } from "@/lib/auth";

export default async function VerifyPage() {
  const user = await requireUser();
  return (
    <section className="mx-auto max-w-2xl warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Verify your account</h1>
      <p className="mt-4 leading-8 text-stone-700">
        BogaDoga is a verified-humans space. Verification unlocks reviews, suggestions, and clubs.
      </p>
      <p className="mt-3 text-sm text-stone-600">Current tier: {user.verificationTier}</p>
      <form action={startVerification} className="mt-6">
        <button className="primary-cta" type="submit">
          Start mock verification
        </button>
      </form>
    </section>
  );
}
