/** Shared domain enums and types. These strings are stored in the DB — never rename casually. */

export const USER_ROLES = ["author", "reader", "both"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const VERIFICATION_TIERS = ["none", "email", "identity"] as const;
export type VerificationTier = (typeof VERIFICATION_TIERS)[number];

export const MEMBERSHIP_STATUS = ["guest", "member", "past_due", "canceled"] as const;
export type MembershipStatus = (typeof MEMBERSHIP_STATUS)[number];

export const BOOK_STATUS = [
  "draft", // uploaded, not yet gated
  "gating", // gate run in progress
  "revise", // gate returned actionable checklist
  "rejected", // gate rejected
  "passed", // sealed, not yet published
  "published", // live on the platform
] as const;
export type BookStatus = (typeof BOOK_STATUS)[number];

export const GATE_VERDICTS = ["pass", "revise", "reject"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const OPERATING_MODES = ["auto", "manual", "hybrid"] as const;
export type OperatingMode = (typeof OPERATING_MODES)[number];

/** Stages that can be individually flipped in hybrid mode. */
export const PIPELINE_STAGES = [
  "cover",
  "metadata",
  "formatting",
  "site",
  "social",
  "email",
  "ads",
  "store_push",
  "launch_calendar",
] as const;
export type PipelineStage = (typeof PIPELINE_STAGES)[number];

export const AI_DISCLOSURE = [
  "human_only",
  "ai_assisted",
  "ai_generated_curated",
] as const;
export type AiDisclosure = (typeof AI_DISCLOSURE)[number];

export const SUGGESTION_STATUS = ["open", "accepted", "declined", "discussing"] as const;
export type SuggestionStatus = (typeof SUGGESTION_STATUS)[number];

export const JOB_STATUS = ["queued", "running", "succeeded", "failed", "dead"] as const;
export type JobStatus = (typeof JOB_STATUS)[number];

export const GENRES = [
  "fantasy",
  "science_fiction",
  "romance",
  "romantasy",
  "thriller",
  "mystery",
  "literary",
  "horror",
  "young_adult",
  "self_help",
  "business",
  "how_to",
  "memoir",
  "health",
  "finance",
  "other_nonfiction",
] as const;
export type Genre = (typeof GENRES)[number];

export const FICTION_GENRES: ReadonlySet<Genre> = new Set([
  "fantasy",
  "science_fiction",
  "romance",
  "romantasy",
  "thriller",
  "mystery",
  "literary",
  "horror",
  "young_adult",
]);

export const INSTRUCTIONAL_GENRES: ReadonlySet<Genre> = new Set([
  "self_help",
  "business",
  "how_to",
  "health",
  "finance",
]);

/** World-rich genres where Auto mode offers a Book Universe. */
export const UNIVERSE_GENRES: ReadonlySet<Genre> = new Set([
  "fantasy",
  "science_fiction",
  "romantasy",
  "horror",
  "mystery",
]);

export interface GateScores {
  /** 0-100. Higher = more likely empty AI generation ("slop"). */
  aiLikelihood: number;
  /** 0-100. Predicted human-judged quality. */
  predictedQuality: number;
  /** 0-100 or null until enough verified readers. */
  liveReaderScore: number | null;
  /** 0-100 composite trust score. */
  composite: number;
}

export interface GateChecklistItem {
  code: string;
  title: string;
  detail: string;
  chapterIndex?: number;
  severity: "blocker" | "improve";
}

export interface GateResult {
  verdict: GateVerdict;
  scores: GateScores;
  checklist: GateChecklistItem[];
  rubricVersion: string;
  modelNotes: string;
}
