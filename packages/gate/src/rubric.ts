/**
 * BogaDoga quality rubric — the single source of truth for score weights and
 * verdict thresholds. HUMAN APPROVAL + PASSING EVALS REQUIRED to change anything
 * in this file (see AGENTS.md non-negotiable #6).
 *
 * The public methodology page (/trust/rubric) renders directly from these
 * constants so the published rubric can never drift from the code.
 */

export const RUBRIC_VERSION = "1.0.0";

/** Composite = weighted blend. Higher composite = more trustworthy book. */
export const COMPOSITE_WEIGHTS = {
  /** Inverted AI-likelihood (100 - aiLikelihood). */
  humanSignal: 0.35,
  predictedQuality: 0.45,
  /** Live verified-reader score; weight shifts here as reviews accumulate. */
  liveReader: 0.2,
} as const;

export const VERDICT_THRESHOLDS = {
  /** Pass requires BOTH: composite >= passComposite AND aiLikelihood <= passMaxAiLikelihood. */
  passComposite: 70,
  passMaxAiLikelihood: 60,
  /** Below rejectComposite OR above rejectMinAiLikelihood → reject. */
  rejectComposite: 40,
  rejectMinAiLikelihood: 85,
  /** Everything between pass and reject → revise (with checklist). */
} as const;

/** Dimensions the LLM rubric scores, each 0-100. Public on the methodology page. */
export const QUALITY_DIMENSIONS = [
  {
    code: "voice",
    title: "Distinct voice",
    detail: "Prose has an identifiable human voice: rhythm variation, idiosyncrasy, specificity.",
    weight: 0.25,
  },
  {
    code: "structure",
    title: "Structural integrity",
    detail: "Chapters build; scenes/arguments have purpose; the whole is more than a list of parts.",
    weight: 0.2,
  },
  {
    code: "specificity",
    title: "Concrete specificity",
    detail: "Details are earned and particular, not interchangeable generalities.",
    weight: 0.2,
  },
  {
    code: "coherence",
    title: "Internal coherence",
    detail: "Characters, facts, and claims stay consistent across the manuscript.",
    weight: 0.2,
  },
  {
    code: "stakes",
    title: "Stakes and payoff",
    detail: "The reader's investment is rewarded; promises made early are kept.",
    weight: 0.15,
  },
] as const;

/** Slop patterns the heuristic layer screens for. Public on the methodology page. */
export const SLOP_SIGNALS = [
  { code: "phrase_stock", title: "Stock AI phrasing density", detail: "Overuse of hallmark filler phrases and hedges." },
  { code: "repetition", title: "Template repetition", detail: "Chapters or paragraphs following a near-identical skeleton." },
  { code: "burstiness", title: "Low sentence-length variance", detail: "Unnaturally uniform sentence rhythm." },
  { code: "lexical_flatness", title: "Lexical flatness", detail: "Low type-token ratio for the length; small effective vocabulary." },
  { code: "empty_padding", title: "Empty padding", detail: "High ratio of words that could be deleted without losing meaning." },
] as const;

/**
 * Honest-limits statement, shown wherever scores appear. AI-likelihood detection
 * has irreducible error; that is why Pass/Reject combines multiple signals, a
 * revise path always exists, and human appeal is available.
 */
export const METHODOLOGY_CAVEAT =
  "No automated system can detect AI authorship with certainty. BogaDoga combines statistical signals, " +
  "rubric-based quality review, and live verified-reader data — and every Revise or Reject verdict comes " +
  "with a concrete checklist and an appeal path. We publish our reject rate. We never sell a Pass.";
