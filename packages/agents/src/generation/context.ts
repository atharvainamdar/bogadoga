import type { Genre } from "@bogadoga/core";

/** Everything generators need to know about a book. Callers assemble this from the DB. */
export interface BookContext {
  bookId: string;
  title: string;
  genre: Genre;
  penName: string;
  penSlug: string;
  bookSlug: string;
  description: string;
  seriesName?: string | null;
  chapterTitles: string[];
  /** First ~1200 words, used for voice-matching. */
  openingSample: string;
  brandVoice?: string;
}

export function isLlmError(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}
