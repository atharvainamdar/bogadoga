import type { BookStatus, GateVerdict, VerificationTier } from "./types";

export class GuardError extends Error {
  constructor(
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "GuardError";
  }
}

/**
 * NON-NEGOTIABLE #1: no publish without Pass.
 * Call before any transition to `published` or any store push.
 */
export function assertPublishable(book: {
  status: BookStatus;
  latestGateVerdict: GateVerdict | null;
}): void {
  if (book.latestGateVerdict !== "pass") {
    throw new GuardError(
      "GATE_NOT_PASSED",
      "This book has not passed the BogaDoga quality gate. Publishing is only available for sealed books.",
    );
  }
  if (book.status === "rejected") {
    throw new GuardError(
      "BOOK_REJECTED",
      "This book was rejected by the gate and cannot be published in its current form.",
    );
  }
}

/** Both sides verified to interact: reviews, suggestions, clubs. */
export function assertVerifiedForCommunity(user: {
  verificationTier: VerificationTier;
  membershipActive: boolean;
}): void {
  if (user.verificationTier === "none") {
    throw new GuardError(
      "NOT_VERIFIED",
      "Verify your account to review, suggest, or join clubs — BogaDoga is a verified-humans space.",
    );
  }
  if (!user.membershipActive) {
    throw new GuardError(
      "MEMBERSHIP_REQUIRED",
      "An active membership ($1/mo) is required to participate in the community.",
    );
  }
}

/** Ad spend is always the author's money — we never hold ad budgets. */
export function assertNoPlatformAdSpend(campaign: { spendAccount: string }): void {
  if (campaign.spendAccount === "platform") {
    throw new GuardError(
      "PLATFORM_AD_SPEND_FORBIDDEN",
      "Ad media spend must run on the author's own ad account, never the platform's.",
    );
  }
}
