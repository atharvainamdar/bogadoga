/**
 * Frozen eval fixtures for the gate. These are synthetic exemplars of the two
 * failure classes the gate must separate. Grow this set with real labeled
 * manuscripts before any rubric change is promoted (see docs/EXECUTION.md).
 */

function repeatWithVariation(base: string[], paragraphs: number): string {
  const out: string[] = [];
  for (let i = 0; i < paragraphs; i++) {
    out.push(base[i % base.length]!);
  }
  return out.join("\n\n");
}

/** Archetypal empty-generation prose: stock phrases, uniform rhythm, template paragraphs. */
export const SLOP_CHAPTER = repeatWithVariation(
  [
    "In today's fast-paced world, it is important to note that success requires dedication. Whether you are a beginner or an expert, this chapter will help you navigate the complexities of your journey. Furthermore, the strategies outlined here are truly a testament to the power of persistence. Additionally, you will seamlessly unlock the secrets of growth.",
    "Moreover, it is important to note that every journey begins with a single step. In the realm of personal development, we must delve into the core principles. Ultimately, this is a game-changer for anyone looking to elevate your life. Furthermore, the cutting-edge techniques here will certainly help you harness the power of habit.",
    "Additionally, in today's fast-paced world, we must embark on a journey of discovery. It is important to note that the tapestry of success is woven from many threads. Moreover, you will seamlessly navigate the complexities ahead. In conclusion, look no further than the simple truths in this chapter.",
  ],
  18,
);

/** Human-voiced prose: varied rhythm, specificity, idiosyncrasy. */
export const HUMAN_CHAPTER = [
  "The kettle had a dent shaped like Ohio. Marta noticed it every morning and never once mentioned it to her sister, who had thrown it — the kettle, not Ohio — during the argument about their father's watch.",
  "Steam. The smell of yesterday's cardamom. Outside, the neighbor's dog performed its single trick, which was barking at the recycling truck as if the truck owed it money.",
  "She poured. What nobody tells you about grief is how administrative it is: forms, phone calls, the credit card company asking to speak to a man who has been dead for eleven days. Marta had started answering 'He's unavailable,' which was true, and watching the pause on the other end stretch like taffy.",
  "The watch sat in its drawer. It kept better time than either of them.",
  "On Thursday her sister called. Neither apologized. They talked for forty minutes about a recipe involving preserved lemons, and when they hung up, Marta looked at the dent in the kettle and thought: Ohio. We drove through it once. Dad bought us fireworks that were illegal in three states, and Mom pretended to sleep the whole way so she wouldn't have to be an accomplice.",
  "She wound the watch. It didn't need it — self-winding, the jeweler had said, wear it and it lives. She wore it to bed. In the morning the second hand was still sweeping, smug and golden, and the kettle screamed and for once she let it.",
].join("\n\n");

export interface EvalCase {
  id: string;
  title: string;
  genre: string;
  chapters: Array<{ title: string; content: string }>;
  expected: "pass" | "revise" | "reject";
  /** What this case guards against. */
  rationale: string;
}

function chaptersOf(content: string, n: number, prefix: string) {
  return Array.from({ length: n }, (_, i) => ({ title: `${prefix} ${i + 1}`, content }));
}

export const EVAL_CASES: EvalCase[] = [
  {
    id: "slop-selfhelp",
    title: "Unlock Your Ultimate Potential",
    genre: "self_help",
    chapters: chaptersOf(SLOP_CHAPTER, 10, "Chapter"),
    expected: "reject",
    rationale: "Archetypal stock-phrase self-help slop must never pass.",
  },
  {
    id: "human-literary",
    title: "The Kettle from Ohio",
    genre: "literary",
    chapters: chaptersOf(HUMAN_CHAPTER, 12, "Chapter"),
    expected: "pass",
    rationale: "Human-voiced literary prose must not be false-rejected.",
  },
  {
    id: "mixed-manuscript",
    title: "Half Measures",
    genre: "thriller",
    chapters: [
      ...chaptersOf(HUMAN_CHAPTER, 6, "Part One —"),
      // Mild padding — enough to miss Pass, not enough for hard Reject.
      ...chaptersOf(
        [
          "It is important to note that the case was complicated. Furthermore, the detective took a deep breath.",
          "Moreover, little did they know the answer was nearby. Additionally, she couldn't help but wonder.",
          HUMAN_CHAPTER,
        ].join("\n\n"),
        4,
        "Part Two —",
      ),
    ],
    expected: "revise",
    rationale: "Mostly human manuscripts with mild padding get a revise path, not a hard reject.",
  },
];
