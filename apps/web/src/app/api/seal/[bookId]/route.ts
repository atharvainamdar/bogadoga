import { getBookById, getLatestGateRun } from "@/lib/data";

export async function GET(_request: Request, { params }: { params: Promise<{ bookId: string }> }): Promise<Response> {
  const { bookId } = await params;
  const book = getBookById(bookId);
  if (!book) return Response.json({ error: "Book not found" }, { status: 404 });
  const gateRun = getLatestGateRun(book);
  return Response.json({
    bookId: book.id,
    title: book.title,
    slug: book.slug,
    status: book.status,
    sealGrantedAt: book.sealGrantedAt,
    latestGateVerdict: book.latestGateVerdict,
    scores: gateRun
      ? {
          aiLikelihood: gateRun.aiLikelihood,
          predictedQuality: gateRun.predictedQuality,
          liveReaderScore: gateRun.liveReaderScore,
          composite: gateRun.composite,
        }
      : null,
    rubricVersion: gateRun?.rubricVersion ?? null,
  });
}
