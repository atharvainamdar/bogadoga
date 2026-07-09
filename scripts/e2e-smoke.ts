/**
 * Seeded end-to-end smoke: upload → gate → seal → launch → suggest → version trail.
 * Run after db:seed: npx tsx scripts/e2e-smoke.ts
 */
import { eq } from "drizzle-orm";
import { getAgent, planAutoLaunch, runPipeline } from "@bogadoga/agents";
import { hashPassword, ID_PREFIXES, newId, slugify } from "@bogadoga/core";
import {
  books,
  bookVersions,
  chapters,
  getDb,
  penNames,
  suggestions,
  users,
} from "@bogadoga/db";
import { HUMAN_CHAPTER } from "@bogadoga/gate/evals/fixtures";

async function main() {
  const db = getDb();
  const email = `e2e_${Date.now()}@example.com`;
  const userId = newId(ID_PREFIXES.user);
  const penId = newId(ID_PREFIXES.penName);
  const bookId = newId(ID_PREFIXES.book);
  const versionId = newId(ID_PREFIXES.bookVersion);
  const now = Date.now();

  db.insert(users)
    .values({
      id: userId,
      email,
      passwordHash: hashPassword("bogadoga"),
      displayName: "E2E Author",
      role: "author",
      verificationTier: "email",
      membershipStatus: "member",
      createdAt: now,
    })
    .run();
  db.insert(penNames)
    .values({
      id: penId,
      userId,
      name: "E2E Pen",
      slug: slugify(`e2e-pen-${userId.slice(-6)}`),
      bio: "Smoke test pen",
      createdAt: now,
    })
    .run();

  const chapterBodies = Array.from({ length: 10 }, (_, i) => ({
    title: `Chapter ${i + 1}`,
    content: HUMAN_CHAPTER,
  }));
  const wordCount = chapterBodies.reduce((n, c) => n + c.content.split(/\s+/).length, 0);

  db.insert(books)
    .values({
      id: bookId,
      penNameId: penId,
      userId,
      title: "E2E Ember Smoke",
      slug: slugify(`e2e-ember-${bookId.slice(-6)}`),
      genre: "literary",
      status: "draft",
      description: "A smoke-test manuscript with human voice.",
      mode: "auto",
      currentVersionId: versionId,
      createdAt: now,
    })
    .run();
  db.insert(bookVersions)
    .values({
      id: versionId,
      bookId,
      versionNumber: 1,
      changelog: "Initial upload",
      wordCount,
      createdAt: now,
    })
    .run();
  chapterBodies.forEach((ch, indexNum) => {
    db.insert(chapters)
      .values({
        id: newId(ID_PREFIXES.chapter),
        bookVersionId: versionId,
        indexNum,
        title: ch.title,
        content: ch.content,
        wordCount: ch.content.split(/\s+/).length,
      })
      .run();
  });

  const gate = getAgent("gate.run");
  if (!gate) throw new Error("gate.run missing");
  const gateResult = (await gate.run({ bookId, userId })) as {
    verdict: string;
    scores: { composite: number };
  };
  console.log("[e2e] gate", gateResult.verdict, gateResult.scores);
  if (gateResult.verdict !== "pass") throw new Error(`Expected pass, got ${gateResult.verdict}`);

  const book = db.select().from(books).where(eq(books.id, bookId)).all()[0]!;
  const steps = planAutoLaunch({
    id: book.id,
    userId: book.userId,
    genre: book.genre,
    mode: book.mode,
    stageModes: book.stageModes,
    latestGateVerdict: book.latestGateVerdict,
  });
  // Skip universe/course for literary smoke speed — keep core launch steps
  const core = steps.filter((s) => !s.agent.startsWith("studio."));
  const pipeline = await runPipeline(core, { userId, bookId });
  const failed = pipeline.filter((p) => !p.ok);
  if (failed.length) {
    console.error(failed);
    throw new Error("Auto launch pipeline had failures");
  }
  console.log("[e2e] auto launch steps", pipeline.length);

  const published = db.select().from(books).where(eq(books.id, bookId)).all()[0]!;
  if (published.status !== "published") throw new Error(`Expected published, got ${published.status}`);

  // Reader suggestion path needs a verified reader — use same user as both for smoke
  db.update(users)
    .set({ role: "both", membershipStatus: "member", verificationTier: "email" })
    .where(eq(users.id, userId))
    .run();
  const suggest = getAgent("community.suggest");
  const sug = (await suggest!.run({
    bookId,
    readerUserId: userId,
    chapterIndex: 0,
    body: "The opening image of the kettle is strong — keep that specificity in chapter 3.",
  })) as { suggestionId: string };
  console.log("[e2e] suggestion", sug.suggestionId);

  const version = getAgent("publish.version");
  const ver = (await version!.run({
    bookId,
    userId,
    changelog: "Strengthened chapter 3 specificity per reader suggestion.",
    manuscript: chapterBodies.map((c) => `# ${c.title}\n\n${c.content}`).join("\n\n"),
    linkedSuggestionIds: [sug.suggestionId],
  })) as { versionNumber: number };
  console.log("[e2e] version", ver.versionNumber);

  const linked = db.select().from(suggestions).where(eq(suggestions.id, sug.suggestionId)).all()[0]!;
  if (linked.status !== "accepted") throw new Error("Suggestion should be accepted via version link");

  console.log("[e2e] ALL GREEN — upload → gate → seal → launch → suggest → version trail");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
