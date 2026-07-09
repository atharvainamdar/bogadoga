import Link from "next/link";
import { notFound } from "next/navigation";
import { ScorePanel } from "@/components/score-panel";
import {
  getBookById,
  getBookChapters,
  getLatestGateRun,
  getPenById,
  getSiteBySlug,
} from "@/lib/data";

export default async function PublicSitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const site = getSiteBySlug(slug);
  if (!site || site.status !== "live") notFound();

  if (site.kind === "book") {
    const book = getBookById(site.subjectId);
    if (!book) notFound();
    const pen = getPenById(book.penNameId);
    const gateRun = getLatestGateRun(book);
    const sample = getBookChapters(book)[0];
    const schema = {
      "@context": "https://schema.org",
      "@type": "Book",
      name: book.title,
      author: pen?.name,
      description: book.description,
      url: `/s/${site.slug}`,
    };
    return (
      <section className="warm-card rounded-3xl p-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
        <p className="text-sm font-bold uppercase tracking-wide text-amber-800">Book site · SEO + GEO</p>
        <h1 className="mt-2 text-5xl font-bold">{book.title}</h1>
        <p className="mt-3 text-xl text-stone-700">by {pen?.name ?? "Author"}</p>
        <p className="mt-5 max-w-3xl leading-8 text-stone-700">{book.description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link className="primary-cta" href={`/book/${book.slug}`}>
            Open sealed book page
          </Link>
          <Link className="secondary-cta bg-white/65" href={`/read/${book.slug}`}>
            Read sample
          </Link>
          {pen ? (
            <Link className="secondary-cta bg-white/65" href={`/pen/${pen.slug}`}>
              Pen home
            </Link>
          ) : null}
        </div>
        <div className="mt-8">
          <ScorePanel gateRun={gateRun} />
        </div>
        {sample ? (
          <div className="mt-8 rounded-2xl bg-white/65 p-4">
            <h2 className="text-2xl font-bold">Sample · {sample.title}</h2>
            <p className="mt-3 line-clamp-8 leading-8 text-stone-700">{sample.content}</p>
          </div>
        ) : null}
      </section>
    );
  }

  const pen = getPenById(site.subjectId);
  if (!pen) notFound();
  return (
    <section className="warm-card rounded-3xl p-6">
      <p className="text-sm font-bold uppercase tracking-wide text-amber-800">Pen-name site</p>
      <h1 className="mt-2 text-5xl font-bold">{pen.name}</h1>
      <p className="mt-4 max-w-2xl leading-8 text-stone-700">{pen.bio}</p>
      <Link className="primary-cta mt-6 inline-flex" href={`/pen/${pen.slug}`}>
        View catalog
      </Link>
    </section>
  );
}
