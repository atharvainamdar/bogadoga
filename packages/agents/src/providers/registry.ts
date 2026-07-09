import { analyzeText, type QualityReviewer, QUALITY_DIMENSIONS } from "@bogadoga/gate";
import { makeAnthropicProvider } from "./anthropic";
import { mockImageProvider, mockTextProvider, mockVerificationProvider } from "./mock";
import { makeOpenAiProvider } from "./openai";
import type { ImageProvider, TextProvider, VerificationProvider } from "./types";

/**
 * NON-NEGOTIABLE #3: all model access goes through this registry.
 * Selection order: explicit BYOK key (passed by caller) > env-configured
 * provider > deterministic mock.
 */
export function getTextProvider(byok?: { partner: string; apiKey: string }): TextProvider {
  if (byok?.partner === "openai") return makeOpenAiProvider(byok.apiKey);
  if (byok?.partner === "anthropic") return makeAnthropicProvider(byok.apiKey);
  const configured = process.env.BOGADOGA_AI_PROVIDER;
  if (configured === "openai" && process.env.OPENAI_API_KEY) {
    return makeOpenAiProvider(process.env.OPENAI_API_KEY, process.env.OPENAI_MODEL ?? undefined);
  }
  if (configured === "anthropic" && process.env.ANTHROPIC_API_KEY) {
    return makeAnthropicProvider(process.env.ANTHROPIC_API_KEY, process.env.ANTHROPIC_MODEL ?? undefined);
  }
  return mockTextProvider;
}

export function getImageProvider(): ImageProvider {
  // Real image partners plug in here (BYOK or platform). Mock covers are
  // deterministic SVGs and fully offline.
  return mockImageProvider;
}

export function getVerificationProvider(): VerificationProvider {
  // Stripe Identity adapter slots in when STRIPE_SECRET_KEY is configured.
  return mockVerificationProvider;
}

/**
 * Quality reviewer used by the gate.
 * - mock: deterministic, derives dimension scores from text statistics
 * - llm: rubric prompt with JSON response
 */
export function getQualityReviewer(): QualityReviewer {
  const provider = getTextProvider();
  if (provider.kind === "mock") {
    return {
      name: "mock-heuristic-reviewer",
      async reviewQuality({ sampleText }) {
        const h = analyzeText(sampleText);
        const quality = Math.max(5, Math.min(95, 95 - h.aiLikelihood));
        return {
          dimensionScores: Object.fromEntries(
            QUALITY_DIMENSIONS.map((d, i) => [d.code, Math.max(5, Math.min(95, quality + ((i % 3) - 1) * 4))]),
          ),
          aiLikelihoodAdjustment: 0,
          notes:
            "Deterministic mock review derived from text statistics. Configure BOGADOGA_AI_PROVIDER for model-based review.",
          chapterFlags: [],
        };
      },
    };
  }
  return {
    name: `llm-reviewer:${provider.name}`,
    async reviewQuality({ title, genre, sampleText, dimensions }) {
      const result = (await provider.generateJson({
        system:
          "You are the quality reviewer for BogaDoga, a trust platform for indie books. " +
          "You review manuscript samples against a fixed rubric. Be honest and calibrated: " +
          "50 is a competent midpoint, 80+ is genuinely strong, below 40 has serious problems. " +
          "You are not detecting AI use for punishment — AI-assisted books with real quality pass. " +
          "You are detecting EMPTY generation: padding, template repetition, absence of voice.",
        prompt: [
          `Title: ${title}`,
          `Genre: ${genre}`,
          `Rubric dimensions (score each 0-100):`,
          ...dimensions.map((d) => `- ${d.code}: ${d.title} — ${d.detail}`),
          "",
          "Also provide aiLikelihoodAdjustment (-20..20): a correction to a statistical slop estimate,",
          "positive if the prose reads more machine-padded than statistics suggest, negative if it reads more human.",
          "And chapterFlags: up to 5 {chapterIndex, issue} for specific fixable problems.",
          "",
          "Respond as JSON: { dimensionScores: {code: number}, aiLikelihoodAdjustment: number, notes: string, chapterFlags: [{chapterIndex: number, issue: string}] }",
          "",
          "=== MANUSCRIPT SAMPLE ===",
          sampleText,
        ].join("\n"),
        maxTokens: 1500,
      })) as {
        dimensionScores?: Record<string, number>;
        aiLikelihoodAdjustment?: number;
        notes?: string;
        chapterFlags?: Array<{ chapterIndex: number; issue: string }>;
      };
      return {
        dimensionScores: result.dimensionScores ?? {},
        aiLikelihoodAdjustment: Math.max(-20, Math.min(20, result.aiLikelihoodAdjustment ?? 0)),
        notes: result.notes ?? "",
        chapterFlags: result.chapterFlags ?? [],
      };
    },
  };
}
