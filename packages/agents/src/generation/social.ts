import { pick, seededRng } from "../rand";
import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface SocialPostDraft {
  platform: string;
  content: string;
  dayOffset: number; // days from now
}

const PLATFORM_STYLES: Record<string, string> = {
  instagram: "visual-first, 2-3 short lines, 3 hashtags",
  x: "one sharp line, no hashtags",
  facebook: "conversational paragraph, question at the end",
  tiktok: "hook line + 3-beat video idea",
  linkedin: "professional angle on the author journey",
};

function mockSocialBatch(ctx: BookContext, platforms: string[]): SocialPostDraft[] {
  const rng = seededRng(`social|${ctx.bookId}`);
  const genre = ctx.genre.replace(/_/g, " ");
  const templates = [
    (p: string) => `“${ctx.title}” passed the BogaDoga quality gate — every score public, every reader verified. ${p === "x" ? "" : `\n\nNew ${genre} from ${ctx.penName}. Sample it free at the link.`}`,
    () => `Chapter one of ${ctx.title} is free to sample. No bots, no slop — just the book.\n\n${ctx.description.slice(0, 120)}`,
    () => `Behind the book: why I wrote ${ctx.title}. ${ctx.penName} on the moment this story wouldn't let go.`,
    () => `Readers are already leaving verified suggestions on ${ctx.title} — and the Version Trail shows every improvement. This is what publishing looks like when readers are part of it.`,
    () => `The ${genre} shelf is crowded. ${ctx.title} earned its seal. Sample free, judge for yourself.`,
  ];
  const drafts: SocialPostDraft[] = [];
  let day = 0;
  for (let i = 0; i < 5; i++) {
    for (const platform of platforms) {
      const make = pick(rng, templates);
      drafts.push({ platform, content: make(platform), dayOffset: day });
    }
    day += 2;
  }
  return drafts;
}

export async function generateSocialBatch(ctx: BookContext, platforms: string[]): Promise<SocialPostDraft[]> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockSocialBatch(ctx, platforms);
  const result = (await provider.generateJson({
    system:
      "You write launch social posts for indie books on BogaDoga. Warm, specific, zero hype-slop. " +
      `Platform styles: ${JSON.stringify(PLATFORM_STYLES)}. ` +
      "Respond as JSON: { posts: [{ platform: string, content: string, dayOffset: number }] }",
    prompt: `Book: ${ctx.title} by ${ctx.penName} (${ctx.genre}). Description: ${ctx.description}. Platforms: ${platforms.join(", ")}. 5 posts per platform across 10 days.`,
  })) as { posts?: SocialPostDraft[] };
  return result.posts?.length ? result.posts : mockSocialBatch(ctx, platforms);
}
