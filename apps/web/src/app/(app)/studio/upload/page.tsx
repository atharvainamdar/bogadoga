import Link from "next/link";
import { ManuscriptForm } from "@/components/manuscript-form";
import { requireUser } from "@/lib/auth";
import { getUserPenNames } from "@/lib/data";

export default async function UploadPage() {
  const user = await requireUser();
  const pens = getUserPenNames(user.id);
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-5">
        <Link href="/studio" className="text-sm font-bold text-amber-800">
          Back to Studio
        </Link>
        <h1 className="mt-2 text-4xl font-bold">Upload manuscript</h1>
        <p className="mt-2 text-stone-600">
          Plain text is perfect. We split chapters from "# " headings or "Chapter N" lines.
        </p>
      </div>
      {pens.length === 0 ? (
        <div className="warm-card rounded-3xl p-6">Create a pen name in Studio before uploading.</div>
      ) : (
        <ManuscriptForm pens={pens} />
      )}
    </div>
  );
}
