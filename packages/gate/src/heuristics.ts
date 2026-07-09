/**
 * Deterministic text-statistics layer of the gate. Cheap, transparent, and
 * fully offline. Produces the AI-likelihood sub-signals that get blended with
 * the LLM rubric review.
 */

const STOCK_PHRASES = [
  "in today's fast-paced world",
  "delve into",
  "delves into",
  "it is important to note",
  "it's important to note",
  "a testament to",
  "tapestry of",
  "in the realm of",
  "unlock the secrets",
  "embark on a journey",
  "navigate the complexities",
  "in conclusion",
  "furthermore",
  "moreover",
  "additionally",
  "the world of",
  "whether you are a",
  "look no further",
  "game-changer",
  "cutting-edge",
  "seamlessly",
  "harness the power",
  "elevate your",
  "dive deep",
  "at the end of the day",
  "little did they know",
  "a whirlwind of emotions",
  "shivers down",
  "couldn't help but",
  "eyes widened",
  "heart pounding in",
  "took a deep breath",
];

export interface HeuristicSignals {
  /** 0-100 each; higher = more slop-like. */
  phraseStock: number;
  repetition: number;
  burstiness: number;
  lexicalFlatness: number;
  emptyPadding: number;
  /** Blended 0-100 AI-likelihood from heuristics alone. */
  aiLikelihood: number;
  wordCount: number;
}

function sentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z']+/g) ?? [];
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

export function analyzeText(text: string): HeuristicSignals {
  const ws = words(text);
  const wordCount = ws.length;
  const sents = sentences(text);

  // 1. Stock phrase density (per 10k words).
  const lower = text.toLowerCase();
  let stockHits = 0;
  for (const phrase of STOCK_PHRASES) {
    let idx = lower.indexOf(phrase);
    while (idx !== -1) {
      stockHits++;
      idx = lower.indexOf(phrase, idx + phrase.length);
    }
  }
  const stockPer10k = wordCount > 0 ? (stockHits / wordCount) * 10_000 : 0;
  const phraseStock = clamp((stockPer10k / 30) * 100); // 30+ hits per 10k words = saturated

  // 2. Paragraph-skeleton repetition: share of paragraphs whose opening 4 words repeat.
  const paragraphs = text.split(/\n\s*\n/).filter((p) => p.trim().length > 40);
  const openings = new Map<string, number>();
  for (const p of paragraphs) {
    const key = words(p).slice(0, 4).join(" ");
    if (key) openings.set(key, (openings.get(key) ?? 0) + 1);
  }
  let repeated = 0;
  for (const count of openings.values()) if (count > 1) repeated += count;
  const repetition = clamp(paragraphs.length > 3 ? (repeated / paragraphs.length) * 200 : 0);

  // 3. Burstiness: coefficient of variation of sentence lengths. Human prose ~0.55+.
  const lengths = sents.map((s) => words(s).length).filter((n) => n > 0);
  let burstiness = 0;
  if (lengths.length >= 10) {
    const mean = lengths.reduce((a, b) => a + b, 0) / lengths.length;
    const variance = lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / lengths.length;
    const cv = mean > 0 ? Math.sqrt(variance) / mean : 0;
    burstiness = clamp((1 - Math.min(cv, 0.7) / 0.7) * 100);
  }

  // 4. Lexical flatness: type-token ratio on a sliding window basis.
  let lexicalFlatness = 0;
  if (wordCount >= 500) {
    const windowSize = 500;
    const ratios: number[] = [];
    for (let start = 0; start + windowSize <= Math.min(wordCount, 10_000); start += windowSize) {
      const window = ws.slice(start, start + windowSize);
      ratios.push(new Set(window).size / windowSize);
    }
    const avgTtr = ratios.length ? ratios.reduce((a, b) => a + b, 0) / ratios.length : 0.5;
    // Healthy window TTR ~0.45-0.6; below 0.35 is very flat.
    lexicalFlatness = clamp(((0.55 - avgTtr) / 0.2) * 100);
  }

  // 5. Empty padding: density of hedges/filler adverbs.
  const fillers = new Set([
    "very", "really", "quite", "rather", "just", "simply", "truly", "actually",
    "basically", "certainly", "definitely", "absolutely", "essentially", "ultimately",
    "seamlessly", "effortlessly", "undoubtedly", "undeniably",
  ]);
  const fillerCount = ws.filter((w) => fillers.has(w)).length;
  const emptyPadding = clamp(wordCount > 0 ? ((fillerCount / wordCount) * 100) / 0.035 * 100 / 100 : 0);

  const aiLikelihood = clamp(
    phraseStock * 0.3 + repetition * 0.2 + burstiness * 0.2 + lexicalFlatness * 0.15 + emptyPadding * 0.15,
  );

  return { phraseStock, repetition, burstiness, lexicalFlatness, emptyPadding, aiLikelihood, wordCount };
}
