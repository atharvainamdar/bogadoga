import { getTextProvider } from "../providers/registry";
import type { BookContext } from "./context";

export interface EmailDraft {
  subject: string;
  body: string;
  dayOffset: number;
}

function mockSequence(ctx: BookContext, kind: string): EmailDraft[] {
  const link = `bogadoga.com/book/${ctx.bookSlug}`;
  if (kind === "welcome") {
    return [
      {
        subject: `Welcome — and your free sample of ${ctx.title}`,
        body: `Hi {{name}},\n\nThanks for joining ${ctx.penName}'s list. Your free sample of ${ctx.title} is here: ${link}\n\nEvery book on my BogaDoga shelf passed a public quality gate — the scores are right on the page. No slop, promise.\n\n— ${ctx.penName}`,
        dayOffset: 0,
      },
      {
        subject: `The story behind ${ctx.title}`,
        body: `Hi {{name}},\n\nA little about why this book exists...\n\n${ctx.description.slice(0, 300)}\n\nIf you've started reading: you can leave suggestions directly on any chapter. I read every one, and accepted ones show up in the public Version Trail.\n\n— ${ctx.penName}`,
        dayOffset: 3,
      },
      {
        subject: `Did the opening hook you?`,
        body: `Hi {{name}},\n\nQuick one — if chapter one of ${ctx.title} worked for you, the whole book is at ${link}. If it didn't, reply and tell me why. Verified readers shape my next draft.\n\n— ${ctx.penName}`,
        dayOffset: 7,
      },
    ];
  }
  // launch sequence
  return [
    {
      subject: `${ctx.title} is live (and sealed)`,
      body: `Hi {{name}},\n\nIt's out. ${ctx.title} passed the BogaDoga gate and is live now: ${link}\n\nAI-likelihood, predicted quality, reader score — all public on the page. That's the point.\n\n— ${ctx.penName}`,
      dayOffset: 0,
    },
    {
      subject: `48 hours in — thank you`,
      body: `Hi {{name}},\n\nThe first verified reviews are in on ${ctx.title}. If you've read it, yours would mean a lot — reviews on BogaDoga only come from verified humans, so every one counts double.\n\n${link}\n\n— ${ctx.penName}`,
      dayOffset: 2,
    },
    {
      subject: `The Version Trail begins`,
      body: `Hi {{name}},\n\nReaders left sharp suggestions on ${ctx.title} this week. I've accepted the best ones — you can see exactly what changed and why on the book's Version Trail. This is the part of BogaDoga I love: books that get better in the open.\n\n${link}\n\n— ${ctx.penName}`,
      dayOffset: 7,
    },
  ];
}

export async function generateEmailSequence(ctx: BookContext, kind: "welcome" | "launch"): Promise<EmailDraft[]> {
  const provider = getTextProvider();
  if (provider.kind === "mock") return mockSequence(ctx, kind);
  const result = (await provider.generateJson({
    system:
      "You write author newsletter sequences. Personal, warm, zero marketing-speak. " +
      "Respond as JSON: { emails: [{ subject: string, body: string, dayOffset: number }] }",
    prompt: `${kind} sequence (3 emails) for ${ctx.title} by ${ctx.penName} (${ctx.genre}). Description: ${ctx.description}. Voice notes: ${ctx.brandVoice ?? "warm, direct"}.`,
  })) as { emails?: EmailDraft[] };
  return result.emails?.length ? result.emails : mockSequence(ctx, kind);
}
