import { describe, expect, it } from "vitest";
import { runGate, type QualityReviewer } from "../src/gate";
import { analyzeText } from "../src/heuristics";
import { EVAL_CASES, HUMAN_CHAPTER, SLOP_CHAPTER } from "./fixtures";

/**
 * Deterministic stand-in reviewer for evals: derives dimension scores from the
 * same heuristics so eval results are stable without a model. When a real
 * provider is configured, run these cases through it in shadow mode before
 * promoting any rubric change.
 */
const evalReviewer: QualityReviewer = {
  name: "eval-heuristic-reviewer",
  async reviewQuality({ sampleText }) {
    const h = analyzeText(sampleText);
    const quality = Math.max(5, Math.min(95, 95 - h.aiLikelihood));
    return {
      dimensionScores: {
        voice: quality,
        structure: quality,
        specificity: quality,
        coherence: Math.min(95, quality + 5),
        stakes: Math.max(5, quality - 5),
      },
      aiLikelihoodAdjustment: 0,
      notes: "eval reviewer",
      chapterFlags: [],
    };
  },
};

describe("gate heuristics", () => {
  it("scores slop text far higher than human text on AI-likelihood", () => {
    const slop = analyzeText(SLOP_CHAPTER.repeat(3));
    const human = analyzeText(HUMAN_CHAPTER.repeat(3));
    expect(slop.aiLikelihood).toBeGreaterThan(human.aiLikelihood + 25);
  });
});

describe("gate eval suite (frozen cases)", () => {
  for (const evalCase of EVAL_CASES) {
    it(`${evalCase.id}: expects ${evalCase.expected} — ${evalCase.rationale}`, async () => {
      const result = await runGate(
        {
          title: evalCase.title,
          genre: evalCase.genre as never,
          chapters: evalCase.chapters,
        },
        evalReviewer,
      );
      expect(result.verdict).toBe(evalCase.expected);
    });
  }
});
