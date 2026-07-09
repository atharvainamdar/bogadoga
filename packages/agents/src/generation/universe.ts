import { pick, seededRng } from "../rand";
import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface UniverseEntryDraft {
  kind: "character" | "place" | "timeline" | "glossary" | "lore";
  title: string;
  body: string;
  spoilerGateChapter: number;
}

/** Extract capitalized-name candidates from the opening sample (mock path). */
function extractNames(text: string, rng: () => number): string[] {
  const matches = text.match(/\b[A-Z][a-z]{2,}\b/g) ?? [];
  const common = new Set(["The", "She", "He", "They", "But", "And", "When", "What", "His", "Her", "That", "This", "Then", "There", "Chapter", "Part"]);
  const names = [...new Set(matches.filter((m) => !common.has(m)))];
  names.sort((a, b) => (rng() > 0.5 ? 1 : -1) * a.localeCompare(b));
  return names.slice(0, 6);
}

function mockUniverse(ctx: BookContext): UniverseEntryDraft[] {
  const rng = seededRng(`universe|${ctx.bookId}`);
  const names = extractNames(ctx.openingSample, rng);
  const entries: UniverseEntryDraft[] = [];
  const totalChapters = Math.max(ctx.chapterTitles.length, 1);

  names.slice(0, 3).forEach((name, i) => {
    entries.push({
      kind: "character",
      title: name,
      body: `${name} first appears early in ${ctx.title}. This draft entry was generated from the manuscript — edit it in Manual mode to add canon details, relationships, and arc notes.`,
      spoilerGateChapter: Math.min(i * 2, totalChapters - 1),
    });
  });
  entries.push({
    kind: "place",
    title: pick(rng, ["The Heartlands", "The Crossing", "The Old Quarter", "The Reaches"]),
    body: `A key setting in ${ctx.title}. Draft generated from manuscript signals — replace with the real geography of your world.`,
    spoilerGateChapter: 0,
  });
  entries.push({
    kind: "timeline",
    title: `${ctx.title} — story timeline`,
    body: ctx.chapterTitles
      .slice(0, 8)
      .map((t, i) => `Act ${Math.floor(i / 3) + 1} · ${t}`)
      .join("\n"),
    spoilerGateChapter: Math.floor(totalChapters / 2),
  });
  entries.push({
    kind: "glossary",
    title: "Glossary",
    body: "Terms, factions, and phrases unique to this world. Auto mode drafts these from the full manuscript; add and correct freely.",
    spoilerGateChapter: 0,
  });
  entries.push({
    kind: "lore",
    title: `The world of ${ctx.seriesName ?? ctx.title}`,
    body: `${ctx.description}\n\nThis lore hub grows with the Version Trail: when a new version ships, universe entries update alongside it.`,
    spoilerGateChapter: 0,
  });
  return entries;
}

export async function generateUniverse(ctx: BookContext): Promise<UniverseEntryDraft[]> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockUniverse(ctx);
  const result = (await provider.generateJson({
    system:
      "You build a spoiler-aware world hub from a manuscript sample. " +
      "Respond as JSON: { entries: [{ kind: 'character'|'place'|'timeline'|'glossary'|'lore', title, body, spoilerGateChapter: number }] }",
    prompt: `Book: ${ctx.title} (${ctx.genre})${ctx.seriesName ? `, series: ${ctx.seriesName}` : ""}. Chapters: ${ctx.chapterTitles.join("; ")}. Sample:\n${ctx.openingSample.slice(0, 3000)}`,
    maxTokens: 3000,
  })) as { entries?: UniverseeEntryDraftLoose[] };
  const entries = (result.entries ?? []).filter(
    (e): e is UniverseEntryDraft =>
      typeof e.title === "string" &&
      typeof e.body === "string" &&
      ["character", "place", "timeline", "glossary", "lore"].includes(e.kind as string),
  );
  return entries.length ? entries : mockUniverse(ctx);
}

type UniverseeEntryDraftLoose = { kind?: unknown; title?: unknown; body?: unknown; spoilerGateChapter?: unknown } & UniverseEntryDraft;
