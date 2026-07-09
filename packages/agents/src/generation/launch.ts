import type { BookContext } from "./context";

export interface LaunchItem {
  day: number; // relative to launch day 0; negatives = pre-launch
  phase: "pre_launch" | "launch" | "sustain";
  title: string;
  detail: string;
  done: boolean;
}

/**
 * Launch calendars are playbook-driven (not model-generated): a proven
 * pre-launch → launch → sustain arc. Playbook memory refines these per
 * genre as real outcome data accumulates.
 */
export function generateLaunchPlan(ctx: BookContext): LaunchItem[] {
  const genre = ctx.genre.replace(/_/g, " ");
  return [
    { day: -14, phase: "pre_launch", title: "Cover reveal", detail: `Post the ${ctx.title} cover to connected socials with the seal badge.`, done: false },
    { day: -10, phase: "pre_launch", title: "ARC copies out", detail: "Send watermarked ARC copies to the street team; reviews queued for launch day.", done: false },
    { day: -7, phase: "pre_launch", title: "Preorder page live", detail: "Book site switches to preorder mode with countdown and email capture.", done: false },
    { day: -3, phase: "pre_launch", title: "Sample chapter push", detail: `Free chapter one of ${ctx.title} to the email list and socials.`, done: false },
    { day: 0, phase: "launch", title: "Launch day", detail: "Store pushes live, launch email sent, social launch batch fires, ads campaigns activate on the author's accounts.", done: false },
    { day: 1, phase: "launch", title: "Verified review nudge", detail: "Ethical review request to ARC readers who finished.", done: false },
    { day: 3, phase: "launch", title: "First-metrics check", detail: "Agent reviews click-through and sample-to-read conversion; adjusts scheduled posts.", done: false },
    { day: 7, phase: "sustain", title: "Week-one recap", detail: "Version Trail + verified review highlights to the list; thank-you post.", done: false },
    { day: 14, phase: "sustain", title: "Cross-promo", detail: `Newsletter swap with a sealed ${genre} author in the BogaDoga network.`, done: false },
    { day: 21, phase: "sustain", title: "Price pulse decision", detail: "Agent proposes a promo window based on velocity; author approves in Manual, auto-runs in Auto.", done: false },
    { day: 30, phase: "sustain", title: "Month-one report", detail: "Sales, list growth, finish rate, suggestion count — one warm summary.", done: false },
  ];
}
