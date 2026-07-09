import { getPublishedBooks } from "@/lib/data";

export function GET(): Response {
  const books = getPublishedBooks();
  const body = [
    "# BogaDoga",
    "",
    "BogaDoga is a trust OS for indie books. Public pages expose quality-gate scores, version trails, and author catalogs.",
    "",
    "## Public routes",
    "- /discover: sealed published books",
    "- /trust/rubric: quality-gate methodology",
    "- /api/seal/{bookId}: machine-readable seal JSON",
    "",
    "## Sealed books",
    ...books.map((book) => `- ${book.title}: /book/${book.slug}`),
  ].join("\n");
  return new Response(body, {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
