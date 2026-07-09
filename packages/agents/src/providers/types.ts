export type ProviderKind = "mock" | "llm";

export interface TextProvider {
  readonly name: string;
  readonly kind: ProviderKind;
  /**
   * Generate a JSON object matching the described shape. LLM providers use
   * JSON-mode completions; the mock provider throws (generators must supply a
   * deterministic template path when `kind === "mock"`).
   */
  generateJson(opts: { system: string; prompt: string; maxTokens?: number }): Promise<unknown>;
}

export interface ImageProvider {
  readonly name: string;
  readonly kind: ProviderKind;
  /** Returns a URL or data-URI for a generated cover. */
  generateCover(opts: {
    title: string;
    penName: string;
    genre: string;
    prompt: string;
    variant: number;
  }): Promise<{ url: string; prompt: string }>;
}

export interface VerificationProvider {
  readonly name: string;
  /** Starts an identity verification session; returns a session ref + redirect URL. */
  start(opts: { userId: string; email: string }): Promise<{ ref: string; url: string }>;
  /** Checks a session. The mock provider verifies instantly. */
  check(ref: string): Promise<"verified" | "pending" | "failed">;
}
