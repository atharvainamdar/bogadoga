import { pick, seededRng } from "../rand";
import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface MetadataPackContent {
  blurb: string;
  tagline: string;
  categories: string[];
  keywords: string[];
  backMatter: string;
}

const GENRE_CATEGORIES: Record<string, string[]> = {
  fantasy: ["Fiction > Fantasy > Epic", "Fiction > Fantasy > Action & Adventure"],
  science_fiction: ["Fiction > Science Fiction > Space Opera", "Fiction > Science Fiction > Adventure"],
  romance: ["Fiction > Romance > Contemporary", "Fiction > Romance > New Adult"],
  romantasy: ["Fiction > Romance > Fantasy", "Fiction > Fantasy > Romantic"],
  thriller: ["Fiction > Thrillers > Suspense", "Fiction > Thrillers > Psychological"],
  mystery: ["Fiction > Mystery & Detective > Amateur Sleuth", "Fiction > Mystery & Detective > Traditional"],
  literary: ["Fiction > Literary", "Fiction > Family Life"],
  horror: ["Fiction > Horror", "Fiction > Ghost"],
  young_adult: ["Young Adult Fiction > Fantasy", "Young Adult Fiction > Social Themes"],
  self_help: ["Self-Help > Personal Growth", "Self-Help > Motivational"],
  business: ["Business & Economics > Entrepreneurship", "Business & Economics > Personal Success"],
  how_to: ["Reference > Handbooks & Manuals", "Self-Help > Practical Guides"],
  memoir: ["Biography & Autobiography > Personal Memoirs", "Biography & Autobiography > Literary Figures"],
  health: ["Health & Fitness > Healthy Living", "Self-Help > Personal Growth"],
  finance: ["Business & Economics > Personal Finance", "Business & Economics > Investing"],
  other_nonfiction: ["Reference > General", "Education > General"],
};

function mockMetadata(ctx: BookContext): MetadataPackContent {
  const rng = seededRng(`meta|${ctx.bookId}`);
  const hooks = [
    `Some doors should stay closed. ${ctx.penName} opens every one of them.`,
    `The story readers of ${ctx.genre.replace(/_/g, " ")} have been waiting for.`,
    `Every chapter earns its place. Every page earns your time.`,
  ];
  const tagline = pick(rng, hooks);
  const base = ctx.description || `${ctx.title} is the new ${ctx.genre.replace(/_/g, " ")} book from ${ctx.penName}.`;
  return {
    blurb: `${base}\n\n${tagline}\n\nValidated on BogaDoga — quality-gated, human-voiced, verified.`,
    tagline,
    categories: GENRE_CATEGORIES[ctx.genre] ?? GENRE_CATEGORIES.other_nonfiction!,
    keywords: [
      ctx.genre.replace(/_/g, " "),
      ctx.penName.toLowerCase(),
      ...(ctx.seriesName ? [ctx.seriesName.toLowerCase()] : []),
      "indie author",
      "bogadoga sealed",
      ctx.title.toLowerCase().split(" ").slice(0, 3).join(" "),
    ].slice(0, 7),
    backMatter: [
      `## Thank you for reading ${ctx.title}`,
      ``,
      `If this book earned your time, a review helps other readers find it — and on BogaDoga, every review is from a verified human.`,
      ``,
      `**Follow ${ctx.penName}** at bogadoga.com/pen/${ctx.penSlug} for new releases.`,
      ctx.seriesName ? `**Next in the ${ctx.seriesName} series** — see the series page for reading order.` : ``,
      `**Get the reader magnet:** join the list at the book page for a free companion.`,
    ]
      .filter(Boolean)
      .join("\n"),
  };
}

export async function generateMetadataPack(ctx: BookContext): Promise<MetadataPackContent> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockMetadata(ctx);
  const result = (await provider.generateJson({
    system:
      "You write publishing metadata for indie books. Warm, concrete, never hypey. " +
      "Respond as JSON: { blurb: string, tagline: string, categories: string[], keywords: string[], backMatter: string }",
    prompt: `Title: ${ctx.title}\nPen name: ${ctx.penName}\nGenre: ${ctx.genre}\nDescription: ${ctx.description}\nOpening sample:\n${ctx.openingSample.slice(0, 2000)}`,
  })) as Partial<MetadataPackContent>;
  const fallback = mockMetadata(ctx);
  return {
    blurb: result.blurb ?? fallback.blurb,
    tagline: result.tagline ?? fallback.tagline,
    categories: result.categories?.length ? result.categories : fallback.categories,
    keywords: result.keywords?.length ? result.keywords : fallback.keywords,
    backMatter: result.backMatter ?? fallback.backMatter,
  };
}
