import { z } from "zod";
import { eq } from "drizzle-orm";
import { ID_PREFIXES, newId } from "@bogadoga/core";
import {
  adCampaigns,
  arcMembers,
  arcTeams,
  books,
  chapters,
  chargeOrchestration,
  emailLists,
  emailSequences,
  enqueueJob,
  getDb,
  launchPlans,
  penNames,
  recordEvent,
  socialAccounts,
  socialPosts,
  subscribers,
} from "@bogadoga/db";
import { generateEmailSequence } from "../generation/emails";
import { generateSocialBatch } from "../generation/social";
import { generateLaunchPlan } from "../generation/launch";
import { generateAdCampaign } from "../generation/ads";
import type { BookContext } from "../generation/context";
import type { AgentTool } from "./types";

async function loadCtx(bookId: string): Promise<{ ctx: BookContext; book: typeof books.$inferSelect }> {
  const db = getDb();
  const book = db.select().from(books).where(eq(books.id, bookId)).all()[0];
  if (!book) throw new Error("Book not found.");
  const pen = db.select().from(penNames).where(eq(penNames.id, book.penNameId)).all()[0]!;
  const chs = book.currentVersionId
    ? db.select().from(chapters).where(eq(chapters.bookVersionId, book.currentVersionId)).all()
    : [];
  return {
    book,
    ctx: {
      bookId: book.id,
      title: book.title,
      genre: book.genre as BookContext["genre"],
      penName: pen.name,
      penSlug: pen.slug,
      bookSlug: book.slug,
      description: book.description,
      seriesName: book.seriesName,
      chapterTitles: chs.map((c) => c.title),
      openingSample: chs[0]?.content.slice(0, 2000) ?? "",
      brandVoice: pen.brandVoice,
    },
  };
}

export const emailSequenceAgent: AgentTool<
  { bookId: string; userId: string; kind: "welcome" | "launch" },
  { sequenceId: string }
> = {
  name: "marketing.email_sequence",
  description: "Generate a welcome or launch email sequence for a book.",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    kind: z.enum(["welcome", "launch"]),
  }),
  async run({ bookId, userId, kind }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    let list = db.select().from(emailLists).where(eq(emailLists.penNameId, book.penNameId)).all()[0];
    if (!list) {
      const listId = newId(ID_PREFIXES.emailList);
      db.insert(emailLists)
        .values({ id: listId, penNameId: book.penNameId, name: `${ctx.penName} readers`, createdAt: Date.now() })
        .run();
      list = db.select().from(emailLists).where(eq(emailLists.id, listId)).all()[0]!;
    }
    const emails = await generateEmailSequence(ctx, kind);
    const sequenceId = newId(ID_PREFIXES.emailSequence);
    db.insert(emailSequences)
      .values({
        id: sequenceId,
        penNameId: book.penNameId,
        bookId,
        name: `${kind} — ${book.title}`,
        kind,
        emails,
        status: "active",
        createdAt: Date.now(),
      })
      .run();
    chargeOrchestration(db, {
      action: "email_sequence_generate",
      userId,
      subjectId: bookId,
      actor: "agent:marketing",
      detail: `${kind} for ${book.title}`,
    });
    recordEvent(db, {
      type: "email.sequence.generated",
      actor: "agent:marketing",
      userId,
      subjectId: bookId,
      summary: `${kind} email sequence generated for "${book.title}"`,
      payload: { sequenceId, emailCount: emails.length },
    });
    return { sequenceId };
  },
};

export const socialBatchAgent: AgentTool<
  { bookId: string; userId: string; platforms?: string[] },
  { postIds: string[] }
> = {
  name: "marketing.social_batch",
  description: "Generate and schedule a social post batch for a book launch.",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    platforms: z.array(z.string()).optional(),
  }),
  async run({ bookId, userId, platforms }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    const connected = db
      .select()
      .from(socialAccounts)
      .where(eq(socialAccounts.penNameId, book.penNameId))
      .all();
    const plats =
      platforms?.length
        ? platforms
        : connected.length
          ? connected.map((c) => c.platform)
          : ["instagram", "x"];
    const drafts = await generateSocialBatch(ctx, plats);
    const now = Date.now();
    const postIds: string[] = [];
    for (const d of drafts) {
      const id = newId(ID_PREFIXES.socialPost);
      postIds.push(id);
      db.insert(socialPosts)
        .values({
          id,
          penNameId: book.penNameId,
          bookId,
          platform: d.platform,
          content: d.content,
          scheduledAt: now + d.dayOffset * 86_400_000,
          status: "scheduled",
          createdAt: now,
        })
        .run();
      enqueueJob(
        db,
        "social_publish",
        { postId: id, bookId, userId },
        { delayMs: d.dayOffset * 86_400_000 },
      );
    }
    chargeOrchestration(db, {
      action: "social_batch",
      userId,
      subjectId: bookId,
      actor: "agent:marketing",
      detail: book.title,
    });
    recordEvent(db, {
      type: "social.batch.scheduled",
      actor: "agent:marketing",
      userId,
      subjectId: bookId,
      summary: `Scheduled ${postIds.length} social posts for "${book.title}"`,
      payload: { postIds, platforms: plats },
    });
    return { postIds };
  },
};

export const arcBatchAgent: AgentTool<
  { bookId: string; userId: string; teamName?: string; memberEmails?: string[] },
  { teamId: string; memberCount: number }
> = {
  name: "marketing.arc_batch",
  description: "Create or reuse an ARC street team and send ethical review copies (mock delivery).",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    teamName: z.string().min(2).max(80).optional(),
    memberEmails: z.array(z.string().email()).max(50).optional(),
  }),
  async run({ bookId, userId, teamName, memberEmails }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    if (book.latestGateVerdict !== "pass") {
      throw new Error("ARC copies are only sent for sealed (Pass) books.");
    }
    const now = Date.now();
    let team = db.select().from(arcTeams).where(eq(arcTeams.penNameId, book.penNameId)).all()[0];
    if (!team) {
      const teamId = newId(ID_PREFIXES.arcTeam);
      db.insert(arcTeams)
        .values({
          id: teamId,
          penNameId: book.penNameId,
          name: teamName ?? `${ctx.penName} ARC Team`,
          createdAt: now,
        })
        .run();
      team = db.select().from(arcTeams).where(eq(arcTeams.id, teamId)).all()[0]!;
    }
    const emails =
      memberEmails?.length
        ? memberEmails
        : db
            .select()
            .from(subscribers)
            .all()
            .filter((s) => s.source === "arc" || s.source === "site")
            .slice(0, 5)
            .map((s) => s.email);
    const fallback = emails.length
      ? emails
      : ["arc1@example.com", "arc2@example.com", "arc3@example.com"];
    let memberCount = 0;
    for (const email of fallback) {
      const existing = db
        .select()
        .from(arcMembers)
        .where(eq(arcMembers.teamId, team.id))
        .all()
        .find((m) => m.email === email);
      if (existing) {
        db.update(arcMembers)
          .set({ status: "copy_sent" })
          .where(eq(arcMembers.id, existing.id))
          .run();
      } else {
        db.insert(arcMembers)
          .values({
            id: newId(ID_PREFIXES.arcMember),
            teamId: team.id,
            email,
            name: email.split("@")[0] ?? "Reader",
            status: "copy_sent",
            createdAt: now,
          })
          .run();
      }
      memberCount += 1;
    }
    chargeOrchestration(db, {
      action: "arc_batch",
      userId,
      subjectId: bookId,
      actor: "agent:marketing",
      detail: book.title,
    });
    recordEvent(db, {
      type: "arc.batch.sent",
      actor: "agent:marketing",
      userId,
      subjectId: bookId,
      summary: `ARC copies sent to ${memberCount} readers for "${book.title}"`,
      payload: { teamId: team.id, memberCount },
    });
    enqueueJob(db, "arc_batch", { bookId, teamId: team.id, userId });
    return { teamId: team.id, memberCount };
  },
};

export const adsCampaignAgent: AgentTool<
  { bookId: string; userId: string; platform: "amazon" | "meta" | "tiktok" },
  { campaignId: string }
> = {
  name: "marketing.ads_campaign",
  description: "Build a ready-to-push ads campaign spec (spend on author's account).",
  inputSchema: z.object({
    bookId: z.string(),
    userId: z.string(),
    platform: z.enum(["amazon", "meta", "tiktok"]),
  }),
  async run({ bookId, userId, platform }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    const spec = await generateAdCampaign(ctx, platform);
    const campaignId = newId(ID_PREFIXES.adCampaign);
    db.insert(adCampaigns)
      .values({
        id: campaignId,
        penNameId: book.penNameId,
        bookId,
        platform,
        name: `${platform} — ${book.title}`,
        spec: spec as unknown as Record<string, unknown>,
        spendAccount: "author",
        dailyBudgetCents: spec.dailyBudgetCents,
        status: "ready",
        createdAt: Date.now(),
      })
      .run();
    chargeOrchestration(db, {
      action: "ads_campaign_create",
      userId,
      subjectId: bookId,
      actor: "agent:marketing",
      detail: `${platform} for ${book.title}`,
    });
    recordEvent(db, {
      type: "ads.campaign.created",
      actor: "agent:marketing",
      userId,
      subjectId: bookId,
      summary: `${platform} ads campaign ready for "${book.title}"`,
      payload: { campaignId, platform, spendAccount: "author" },
    });
    return { campaignId };
  },
};

export const launchCalendarAgent: AgentTool<{ bookId: string; userId: string }, { planId: string }> = {
  name: "marketing.launch_calendar",
  description: "Create a pre-launch → launch → sustain calendar for a book.",
  inputSchema: z.object({ bookId: z.string(), userId: z.string() }),
  async run({ bookId, userId }) {
    const db = getDb();
    const { book, ctx } = await loadCtx(bookId);
    if (book.userId !== userId) throw new Error("Not your book.");
    const items = generateLaunchPlan(ctx);
    const planId = newId(ID_PREFIXES.launchPlan);
    db.insert(launchPlans)
      .values({ id: planId, bookId, items, status: "active", createdAt: Date.now() })
      .run();
    chargeOrchestration(db, {
      action: "launch_calendar",
      userId,
      subjectId: bookId,
      actor: "agent:marketing",
      detail: book.title,
    });
    recordEvent(db, {
      type: "launch.calendar.created",
      actor: "agent:marketing",
      userId,
      subjectId: bookId,
      summary: `Launch calendar created for "${book.title}"`,
      payload: { planId, itemCount: items.length },
    });
    return { planId };
  },
};
