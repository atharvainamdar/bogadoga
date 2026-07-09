import { redirect } from "next/navigation";

/** Spec alias: publisher-pack lives on the book detail Studio page. */
export default async function PublisherPackAlias({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/studio/books/${id}`);
}
