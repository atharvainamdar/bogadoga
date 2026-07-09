import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface CourseDraft {
  title: string;
  description: string;
  modules: Array<{
    title: string;
    lessons: Array<{
      title: string;
      content: string;
      exercise: string;
      quiz: Array<{ question: string; options: string[]; answerIndex: number }>;
    }>;
  }>;
}

function mockCourse(ctx: BookContext): CourseDraft {
  const chapters = ctx.chapterTitles.length ? ctx.chapterTitles : ["Foundations", "Practice", "Mastery"];
  const moduleCount = Math.min(4, Math.max(2, Math.ceil(chapters.length / 3)));
  const perModule = Math.ceil(chapters.length / moduleCount);
  return {
    title: `${ctx.title}: The Course`,
    description: `A structured course built from ${ctx.title} by ${ctx.penName}. Each lesson turns a chapter into action: core idea, exercise, and a quick check.`,
    modules: Array.from({ length: moduleCount }, (_, m) => {
      const slice = chapters.slice(m * perModule, (m + 1) * perModule);
      return {
        title: `Module ${m + 1}: ${slice[0] ?? "Deep dive"}`,
        lessons: slice.map((chapterTitle) => ({
          title: chapterTitle,
          content: `### ${chapterTitle}\n\nThis lesson distills the "${chapterTitle}" chapter of *${ctx.title}* into a working session.\n\n**Core idea:** the chapter's central claim, restated as something you can act on today.\n\n**Walkthrough:** read the chapter section, then work the exercise below before moving on. (Auto mode drafts this scaffold; edit each lesson in the Course Studio.)`,
          exercise: `Apply the core idea of "${chapterTitle}" to your own situation. Write 5 sentences: what you'll change, by when, and how you'll know it worked.`,
          quiz: [
            {
              question: `What is the working focus of "${chapterTitle}"?`,
              options: ["Its central actionable idea", "Memorizing the text", "Skipping to the next module", "None of these"],
              answerIndex: 0,
            },
          ],
        })),
      };
    }),
  };
}

export async function generateCourse(ctx: BookContext): Promise<CourseDraft> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockCourse(ctx);
  const result = (await provider.generateJson({
    system:
      "You convert nonfiction books into structured courses. Practical, exercise-driven. " +
      "Respond as JSON: { title, description, modules: [{ title, lessons: [{ title, content, exercise, quiz: [{question, options, answerIndex}] }] }] }",
    prompt: `Book: ${ctx.title} by ${ctx.penName} (${ctx.genre}). Description: ${ctx.description}. Chapters: ${ctx.chapterTitles.join("; ")}. Sample:\n${ctx.openingSample.slice(0, 2500)}`,
    maxTokens: 4000,
  })) as Partial<CourseDraft>;
  const fallback = mockCourse(ctx);
  return {
    title: result.title ?? fallback.title,
    description: result.description ?? fallback.description,
    modules: result.modules?.length ? result.modules : fallback.modules,
  };
}

export interface WorkbookDraft {
  title: string;
  body: string;
}

export function generateWorkbook(ctx: BookContext): WorkbookDraft {
  const chapters = ctx.chapterTitles.length ? ctx.chapterTitles : ["Part One", "Part Two"];
  return {
    title: `${ctx.title} — Companion Workbook`,
    body: [
      `# ${ctx.title} — Companion Workbook`,
      ``,
      `Work through each section after reading the matching chapter.`,
      ``,
      ...chapters.flatMap((t, i) => [
        `## ${i + 1}. ${t}`,
        ``,
        `**Key takeaway:** _write the one idea you'll keep_`,
        ``,
        `**Exercise:** apply this chapter to your situation in 5 sentences.`,
        ``,
        `**Commitment:** what changes, by when, measured how?`,
        ``,
      ]),
    ].join("\n"),
  };
}

export function generateChallenge(ctx: BookContext, days = 7): WorkbookDraft {
  return {
    title: `${days}-Day ${ctx.title} Challenge`,
    body: Array.from({ length: days }, (_, d) => {
      const chapter = ctx.chapterTitles[d % Math.max(ctx.chapterTitles.length, 1)] ?? `Day ${d + 1}`;
      return `## Day ${d + 1}: ${chapter}\n\nRead the matching section, then complete one concrete action from it. Reply to today's email with your result — verified challenge finishers get the next-book preview.\n`;
    }).join("\n"),
  };
}
