import { pick, seededRng } from "../rand";
import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface AdCampaignSpec {
  platform: "amazon" | "meta" | "tiktok";
  objective: string;
  audiences: string[];
  creatives: Array<{ headline: string; body: string; cta: string }>;
  dailyBudgetCents: number;
  notes: string;
}

function mockCampaign(ctx: BookContext, platform: AdCampaignSpec["platform"]): AdCampaignSpec {
  const rng = seededRng(`ads|${ctx.bookId}|${platform}`);
  const genre = ctx.genre.replace(/_/g, " ");
  const headlines = [
    `A ${genre} book that earned its seal`,
    `${ctx.title} — quality-gated, human-voiced`,
    `Readers verified. Scores public. Book real.`,
  ];
  const base = {
    amazon: {
      objective: "Sponsored Products — keyword harvest then exact-match scale",
      audiences: [`${genre} category browsers`, `also-bought: top sealed ${genre} titles`, "series completers"],
    },
    meta: {
      objective: "Traffic to book site sample page, optimize for email capture",
      audiences: [`interest: ${genre} novels`, "lookalike: newsletter subscribers", "retarget: sample readers"],
    },
    tiktok: {
      objective: "BookTok reach — hook video views to sample page",
      audiences: [`#booktok ${genre}`, "engaged-with: indie author content", "broad 18-34 readers"],
    },
  }[platform];
  return {
    platform,
    objective: base.objective,
    audiences: base.audiences,
    creatives: [0, 1, 2].map((i) => ({
      headline: headlines[(i + Math.floor(rng() * 3)) % 3]!,
      body: `${ctx.description.slice(0, 90)}... Sample free — every score public on BogaDoga.`,
      cta: i === 0 ? "Read the sample" : i === 1 ? "See the scores" : "Start reading",
    })),
    dailyBudgetCents: 500,
    notes:
      "Spend runs on the author's own ad account (never the platform's). This spec is ready to push via the platform API adapter, or export as setup instructions.",
  };
}

export async function generateAdCampaign(
  ctx: BookContext,
  platform: AdCampaignSpec["platform"],
): Promise<AdCampaignSpec> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockCampaign(ctx, platform);
  const result = (await provider.generateJson({
    system:
      "You build book-ad campaign specs. Honest creative, never fake claims (no 'bestseller' unless true). " +
      "Respond as JSON matching: { objective, audiences: string[], creatives: [{headline, body, cta}], notes }",
    prompt: `Platform: ${platform}. Book: ${ctx.title} by ${ctx.penName} (${ctx.genre}). Description: ${ctx.description}`,
  })) as Partial<AdCampaignSpec>;
  const fallback = mockCampaign(ctx, platform);
  return {
    platform,
    objective: result.objective ?? fallback.objective,
    audiences: result.audiences?.length ? result.audiences : fallback.audiences,
    creatives: result.creatives?.length ? result.creatives : fallback.creatives,
    dailyBudgetCents: fallback.dailyBudgetCents,
    notes: fallback.notes,
  };
}
