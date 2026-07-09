import { completeVerification } from "@/actions/auth";

export default async function VerifyCompletePage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref = "" } = await searchParams;
  return (
    <section className="mx-auto max-w-2xl warm-card rounded-3xl p-6">
      <h1 className="text-4xl font-bold">Verification ready</h1>
      <p className="mt-4 text-stone-700">The local provider has verified this session. Finish to return home.</p>
      <form action={completeVerification} className="mt-6">
        <input type="hidden" name="ref" value={ref} />
        <button className="primary-cta" type="submit">
          Complete verification
        </button>
      </form>
    </section>
  );
}
