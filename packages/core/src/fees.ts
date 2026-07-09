/**
 * Orchestration fee table. All amounts are integer USD cents.
 *
 * HUMAN-APPROVAL REQUIRED to change any value here (see AGENTS.md).
 * The `$1 feel` target: most actions cost 49-149 cents. Expensive media is
 * BYOK/usage and never billed from this table.
 */
export const MEMBERSHIP_PRICE_CENTS = 100; // $1/mo

export const ORCHESTRATION_FEES = {
  gate_run: 149,
  gate_rerun: 99,
  cover_generate: 99,
  cover_regenerate: 49,
  metadata_pack: 79,
  format_ebook: 99,
  format_print: 99,
  site_publish: 99,
  site_update: 29,
  custom_domain_connect: 149,
  social_batch: 49,
  email_sequence_generate: 79,
  email_send_batch: 29,
  arc_batch: 49,
  ads_campaign_create: 149,
  ads_campaign_update: 49,
  store_push: 99,
  launch_calendar: 99,
  universe_create: 199,
  universe_update: 49,
  course_generate: 249,
  course_lesson_regen: 29,
  workbook_generate: 99,
  challenge_generate: 79,
  version_republish: 49,
  audio_orchestration: 49, // BYOK partner does the heavy lifting; this is our coordination fee
  trailer_orchestration: 49,
  translation_orchestration: 99,
} as const;

export type OrchestrationAction = keyof typeof ORCHESTRATION_FEES;

/** Take-rate on direct sales through BogaDoga (basis points). */
export const DIRECT_SALE_TAKE_RATE_BPS = 800; // 8%

export function feeFor(action: OrchestrationAction): number {
  return ORCHESTRATION_FEES[action];
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
