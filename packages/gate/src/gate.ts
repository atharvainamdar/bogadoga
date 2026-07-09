import type { GateChecklistItem, GateResult, GateScores, Genre } from "@bogadoga/core";
import { analyzeText, type HeuristicSignals } from "./heuristics";
import { COMPOSITE_WEIGHTS, QUALITY_DIMENSIONS, RUBRIC_VERSION, VERDICT_THRESHOLDS } from "./rubric";

export interface ChapterInput {
  title: string;
  content: string;
}

export interface GateInput {
  title: string;
  genre: Genre;
  chapters: ChapterInput[];
  /** Live verified-reader score if the book already has readers (re-runs). */
  liveReaderScore?: number | null;
}

/**
 * The LLM layer is injected so the gate itself stays provider-agnostic and
 * testable. Implementations live in @bogadoga/agents (mock/openai/anthropic).
 */
export interface QualityReviewer {
  reviewQuality(input: {
    title: string;
    genre: string;
    sampleText: string;
    dimensions: ReadonlyArray<{ code: string; title: string; detail: string; weight: number }>;
  }): Promise<{
    dimensionScores: Record<string, number>; // 0-100 per dimension code
    aiLikelihoodAdjustment: number; // -20..+20 correction to the heuristic estimate
    notes: string;
    chapterFlags: Array<{ chapterIndex: number; issue: string }>;
  }>;
  readonly name: string;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function computeComposite(scores: Omit<GateScores, "composite">): number {
  const humanSignal = 100 - scores.aiLikelihood;
  if (scores.liveReaderScore === null) {
    // Redistribute the live-reader weight proportionally until reviews exist.
    const scale = 1 - COMPOSITE_WEIGHTS.liveReader;
    return clamp(
      (humanSignal * COMPOSITE_WEIGHTS.humanSignal + scores.predictedQuality * COMPOSITE_WEIGHTS.predictedQuality) /
        scale,
    );
  }
  return clamp(
    humanSignal * COMPOSITE_WEIGHTS.humanSignal +
      scores.predictedQuality * COMPOSITE_WEIGHTS.predictedQuality +
      scores.liveReaderScore * COMPOSITE_WEIGHTS.liveReader,
  );
}

export function decideVerdict(scores: GateScores): GateResult["verdict"] {
  const t = VERDICT_THRESHOLDS;
  if (scores.aiLikelihood >= t.rejectMinAiLikelihood || scores.composite < t.rejectComposite) return "reject";
  if (scores.composite >= t.passComposite && scores.aiLikelihood <= t.passMaxAiLikelihood) return "pass";
  return "revise";
}

function buildChecklist(
  heuristics: HeuristicSignals,
  dimensionScores: Record<string, number>,
  chapterFlags: Array<{ chapterIndex: number; issue: string }>,
  verdict: GateResult["verdict"],
): GateChecklistItem[] {
  const items: GateChecklistItem[] = [];
  const severity = verdict === "reject" ? "blocker" : "improve";

  if (heuristics.phraseStock > 50) {
    items.push({
      code: "phrase_stock",
      title: "Trim stock phrasing",
      detail:
        "The manuscript leans on recognizable filler phrases. Search for hedges and stock transitions and replace them with sentences only you could write.",
      severity,
    });
  }
  if (heuristics.repetition > 50) {
    items.push({
      code: "repetition",
      title: "Break the template",
      detail: "Multiple chapters or paragraphs open with near-identical skeletons. Vary structure so each section earns its shape.",
      severity,
    });
  }
  if (heuristics.burstiness > 60) {
    items.push({
      code: "burstiness",
      title: "Vary sentence rhythm",
      detail: "Sentence lengths are unusually uniform. Read passages aloud; let short sentences land and long ones breathe.",
      severity: "improve",
    });
  }
  for (const dim of QUALITY_DIMENSIONS) {
    const score = dimensionScores[dim.code] ?? 50;
    if (score < 55) {
      items.push({
        code: `quality_${dim.code}`,
        title: `Strengthen: ${dim.title.toLowerCase()}`,
        detail: dim.detail,
        severity: score < 40 ? "blocker" : "improve",
      });
    }
  }
  for (const flag of chapterFlags.slice(0, 8)) {
    items.push({
      code: "chapter_flag",
      title: `Chapter ${flag.chapterIndex + 1}`,
      detail: flag.issue,
      chapterIndex: flag.chapterIndex,
      severity: "improve",
    });
  }
  return items;
}

/** Sample up to ~6k words spread across the manuscript for the LLM review. */
export function sampleManuscript(chapters: ChapterInput[], budgetWords = 6000): string {
  const total = chapters.length;
  if (total === 0) return "";
  const picks = total <= 3 ? chapters : [chapters[0]!, chapters[Math.floor(total / 2)]!, chapters[total - 1]!];
  const perChapter = Math.floor(budgetWords / picks.length);
  return picks
    .map((ch) => {
      const ws = ch.content.split(/\s+/);
      return `## ${ch.title}\n${ws.slice(0, perChapter).join(" ")}`;
    })
    .join("\n\n");
}

export async function runGate(input: GateInput, reviewer: QualityReviewer): Promise<GateResult> {
  const fullText = input.chapters.map((c) => c.content).join("\n\n");
  const heuristics = analyzeText(fullText);

  const review = await reviewer.reviewQuality({
    title: input.title,
    genre: input.genre,
    sampleText: sampleManuscript(input.chapters),
    dimensions: QUALITY_DIMENSIONS,
  });

  const predictedQuality = clamp(
    QUALITY_DIMENSIONS.reduce((acc, dim) => acc + (review.dimensionScores[dim.code] ?? 50) * dim.weight, 0),
  );
  const aiLikelihood = clamp(heuristics.aiLikelihood + review.aiLikelihoodAdjustment);
  const liveReaderScore = input.liveReaderScore ?? null;

  const partial = { aiLikelihood, predictedQuality, liveReaderScore };
  const composite = computeComposite(partial);
  const scores: GateScores = { ...partial, composite };
  const verdict = decideVerdict(scores);

  return {
    verdict,
    scores,
    checklist: buildChecklist(heuristics, review.dimensionScores, review.chapterFlags, verdict),
    rubricVersion: RUBRIC_VERSION,
    modelNotes: review.notes,
  };
}
