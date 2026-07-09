import { hashPassword, ID_PREFIXES, newId } from "@bogadoga/core";
import { pathToFileURL } from "node:url";
import { getDb, type Db } from "./client";
import { migrateSQLiteSchema } from "./migrate-sqlite";
import { recordEvent } from "./ledger";
import {
  adCampaigns,
  arcMembers,
  arcTeams,
  books,
  bookVersions,
  byokKeys,
  chapters,
  chatMessages,
  circuits,
  clubPosts,
  clubs,
  cogsCounters,
  contentArtifacts,
  courseLessons,
  courses,
  emailLists,
  emailSequences,
  events,
  follows,
  formatArtifacts,
  gateRuns,
  imprints,
  imprintMembers,
  incidents,
  jobs,
  launchPlans,
  metadataPacks,
  penNames,
  qaThreads,
  readingProgress,
  reviews,
  royaltyEntries,
  sessions,
  shelfItems,
  sites,
  socialAccounts,
  socialPosts,
  storePushes,
  subscribers,
  suggestions,
  universeEntries,
  universes,
  users,
} from "./schema/index";

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function coverData(title: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1200"><rect width="800" height="1200" fill="${color}"/><text x="80" y="520" fill="#fff7ed" font-family="Georgia" font-size="84">${title}</text><text x="80" y="640" fill="#fde68a" font-family="Georgia" font-size="34">Passed BogaDoga</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function clearDemoTables(db: Db) {
  db.delete(events).run();
  db.delete(cogsCounters).run();
  db.delete(incidents).run();
  db.delete(circuits).run();
  db.delete(jobs).run();
  db.delete(contentArtifacts).run();
  db.delete(courseLessons).run();
  db.delete(courses).run();
  db.delete(universeEntries).run();
  db.delete(universes).run();
  db.delete(royaltyEntries).run();
  db.delete(byokKeys).run();
  db.delete(imprintMembers).run();
  db.delete(imprints).run();
  db.delete(launchPlans).run();
  db.delete(adCampaigns).run();
  db.delete(arcMembers).run();
  db.delete(arcTeams).run();
  db.delete(socialPosts).run();
  db.delete(socialAccounts).run();
  db.delete(emailSequences).run();
  db.delete(subscribers).run();
  db.delete(emailLists).run();
  db.delete(chatMessages).run();
  db.delete(qaThreads).run();
  db.delete(clubPosts).run();
  db.delete(clubs).run();
  db.delete(follows).run();
  db.delete(shelfItems).run();
  db.delete(readingProgress).run();
  db.delete(reviews).run();
  db.delete(suggestions).run();
  db.delete(sites).run();
  db.delete(storePushes).run();
  db.delete(formatArtifacts).run();
  db.delete(metadataPacks).run();
  db.delete(gateRuns).run();
  db.delete(chapters).run();
  db.delete(bookVersions).run();
  db.delete(books).run();
  db.delete(penNames).run();
  db.delete(sessions).run();
  db.delete(users).run();
}

export async function seed() {
  const db = getDb();
  migrateSQLiteSchema(db);

  const mayaId = newId(ID_PREFIXES.user);
  const samId = newId(ID_PREFIXES.user);
  const rheaId = newId(ID_PREFIXES.user);
  const mayaPenId = newId(ID_PREFIXES.penName);
  const nightshadePenId = newId(ID_PREFIXES.penName);
  const samPenId = newId(ID_PREFIXES.penName);

  const emberfallId = newId(ID_PREFIXES.book);
  const emberfallVersionId = newId(ID_PREFIXES.bookVersion);
  const emberfallGateRunId = newId(ID_PREFIXES.gateRun);
  const glassHarborId = newId(ID_PREFIXES.book);
  const glassHarborVersionId = newId(ID_PREFIXES.bookVersion);
  const glassHarborGateRunId = newId(ID_PREFIXES.gateRun);
  const potentialId = newId(ID_PREFIXES.book);
  const potentialVersionId = newId(ID_PREFIXES.bookVersion);
  const potentialGateRunId = newId(ID_PREFIXES.gateRun);
  const suggestionId = newId(ID_PREFIXES.suggestion);

  const emberfallChapters = [
    {
      title: "Ash At The Orchard Gate",
      content:
        "Mara found the first ember in the pear orchard, cupped inside a nest of wet leaves where no fire should have survived. It pulsed once, shy as a heartbeat, and painted her fingers gold. Across the low stone wall, the king's road held its breath. Even the crows had stopped arguing. She thought of her brother's last letter, the one that smelled of smoke and river mud, and knew the mountain had sent its answer at last.",
    },
    {
      title: "The Bridge Of Quiet Bells",
      content:
        "By dusk the village bells were wrapped in cloth so the soldiers would not hear them. Mara crossed the bridge barefoot, carrying the ember in a cracked tea tin and her mother's knife under her sleeve. Every plank remembered a different summer. Every nail complained softly beneath her weight. When the river fog opened, she saw lanterns on the far bank and a boy in a red captain's coat bowing as if they had agreed to meet there years ago.",
    },
    {
      title: "A Crown Made Of Sparks",
      content:
        "The ember did not want a throne. It wanted kindling, breath, and a name spoken without fear. Mara learned this in the ruins of the glass chapel while snow settled on the saints' broken faces. She could have traded it for safety. Instead she pressed it to the cold brazier and watched a hundred hidden flames wake across the valley, each one answering a kitchen, a stable, a watchtower, a hand.",
    },
  ];

  const glassHarborChapters = [
    {
      title: "Low Tide",
      content:
        "Elian returned to Glass Harbor on a Tuesday, when the tide was out and the whole town smelled of kelp, diesel, and old apologies. The ferry captain pretended not to recognize him. That was kindness, probably. His father's house leaned into the wind with the exhausted dignity of a boxer still waiting for the bell. In the kitchen, the blue cup was exactly where his mother had always left it.",
    },
    {
      title: "The Window Factory",
      content:
        "The factory windows had once gone into banks and hotels, places that wanted sunlight to look expensive. Now the furnaces were cold and gulls nested in the loading bay. Elian walked the taped line where his father had stood for thirty-two years, cutting panes to size, polishing away every thumbprint. He had spent half his life trying not to become transparent. The town, with its salt and gossip, could still see through him.",
    },
  ];

  const sloppyChapters = [
    {
      title: "Unlocking Success",
      content:
        "In today's fast-paced world, success is more important than ever. This chapter will explore the key strategies that can help anyone unlock their ultimate potential and become the best version of themselves. By embracing positivity, setting goals, and taking action, you can transform your life in powerful ways. Remember, the journey of a thousand miles begins with a single step, and your destiny is waiting.",
    },
    {
      title: "Mindset Mastery",
      content:
        "Mindset is the foundation of success in today's fast-paced world. When you master your mindset, you unlock your ultimate potential and become unstoppable. This chapter will explore key strategies such as believing in yourself, taking massive action, and never giving up. With the right mindset, challenges become opportunities, obstacles become stepping stones, and dreams become reality.",
    },
  ];

  const tx = db.transaction(() => {
    clearDemoTables(db);

    const passwordHash = hashPassword("bogadoga");
    db.insert(users)
      .values([
        {
          id: mayaId,
          email: "maya@example.com",
          passwordHash,
          displayName: "Maya Chen",
          role: "author",
          verificationTier: "email",
          membershipStatus: "member",
          membershipRenewsAt: now + 30 * day,
          penPrivacyMode: true,
          trustedReaderScore: 0,
          onboardingStage: 4,
          createdAt: now - 60 * day,
        },
        {
          id: samId,
          email: "sam@example.com",
          passwordHash,
          displayName: "Sam Rivera",
          role: "author",
          verificationTier: "email",
          membershipStatus: "member",
          membershipRenewsAt: now + 30 * day,
          penPrivacyMode: true,
          trustedReaderScore: 0,
          onboardingStage: 3,
          createdAt: now - 45 * day,
        },
        {
          id: rheaId,
          email: "rhea@example.com",
          passwordHash,
          displayName: "Rhea Patel",
          role: "reader",
          verificationTier: "email",
          membershipStatus: "member",
          membershipRenewsAt: now + 30 * day,
          penPrivacyMode: true,
          trustedReaderScore: 10,
          onboardingStage: 2,
          createdAt: now - 20 * day,
        },
      ])
      .run();

    db.insert(penNames)
      .values([
        {
          id: mayaPenId,
          userId: mayaId,
          name: "Maya Chen",
          slug: "maya-chen",
          bio: "Fantasy and literary fiction with emberlight, family ghosts, and stubborn hope.",
          avatarColor: "#b45309",
          brandVoice: "Warm, precise, a little haunted.",
          genreFocus: "fantasy",
          createdAt: now - 55 * day,
        },
        {
          id: nightshadePenId,
          userId: mayaId,
          name: "M. Nightshade",
          slug: "m-nightshade",
          bio: "Darker folktales for readers who like candlelight at the edge of the woods.",
          avatarColor: "#57534e",
          brandVoice: "Gothic, intimate, lyrical.",
          genreFocus: "dark_fantasy",
          createdAt: now - 50 * day,
        },
        {
          id: samPenId,
          userId: samId,
          name: "Sam Rivera",
          slug: "sam-rivera",
          bio: "Practical self-improvement drafts in progress.",
          avatarColor: "#92400e",
          brandVoice: "Direct and encouraging.",
          genreFocus: "self_help",
          createdAt: now - 40 * day,
        },
      ])
      .run();

    db.insert(books)
      .values([
        {
          id: emberfallId,
          penNameId: mayaPenId,
          userId: mayaId,
          title: "Emberfall",
          slug: "emberfall",
          genre: "fantasy",
          status: "published",
          aiDisclosure: "human_only",
          description: "A village girl carries a living ember across a conquered valley to wake a hidden rebellion.",
          contentWarnings: ["war", "grief"],
          heatLevel: 1,
          mode: "hybrid",
          stageModes: { cover: "auto", prose: "manual", marketing: "auto" },
          currentVersionId: emberfallVersionId,
          latestGateRunId: emberfallGateRunId,
          latestGateVerdict: "pass",
          sealGrantedAt: now - 12 * day,
          publishedAt: now - 8 * day,
          priceCents: 599,
          coverUrl: coverData("Emberfall", "#7c2d12"),
          coverPrompt: "Warm epic fantasy cover with emberlight and an orchard road.",
          createdAt: now - 30 * day,
        },
        {
          id: glassHarborId,
          penNameId: mayaPenId,
          userId: mayaId,
          title: "Glass Harbor",
          slug: "glass-harbor",
          genre: "literary",
          status: "passed",
          aiDisclosure: "human_only",
          description: "A son returns to a shuttered window factory town and learns what grief makes visible.",
          contentWarnings: ["family grief"],
          heatLevel: 0,
          mode: "manual",
          stageModes: {},
          currentVersionId: glassHarborVersionId,
          latestGateRunId: glassHarborGateRunId,
          latestGateVerdict: "pass",
          sealGrantedAt: now - 4 * day,
          priceCents: 499,
          coverUrl: coverData("Glass Harbor", "#44403c"),
          coverPrompt: "Quiet literary cover with sea glass and an old factory window.",
          createdAt: now - 18 * day,
        },
        {
          id: potentialId,
          penNameId: samPenId,
          userId: samId,
          title: "Unlock Your Ultimate Potential",
          slug: "unlock-your-ultimate-potential",
          genre: "self_help",
          status: "revise",
          aiDisclosure: "ai_assisted",
          description: "A self-help manuscript that needs more specificity before it can pass.",
          contentWarnings: [],
          mode: "auto",
          stageModes: {},
          currentVersionId: potentialVersionId,
          latestGateRunId: potentialGateRunId,
          latestGateVerdict: "revise",
          priceCents: 299,
          coverUrl: coverData("Potential", "#92400e"),
          coverPrompt: "Minimal motivational cover with sunrise colors.",
          createdAt: now - 10 * day,
        },
      ])
      .run();

    db.insert(bookVersions)
      .values([
        {
          id: emberfallVersionId,
          bookId: emberfallId,
          versionNumber: 1,
          changelog: "Launch edition after BogaDoga Pass.",
          linkedSuggestionIds: [],
          wordCount: emberfallChapters.reduce((sum, chapter) => sum + countWords(chapter.content), 0),
          createdAt: now - 15 * day,
          publishedAt: now - 8 * day,
        },
        {
          id: glassHarborVersionId,
          bookId: glassHarborId,
          versionNumber: 1,
          changelog: "Passed gate; awaiting publish setup.",
          linkedSuggestionIds: [],
          wordCount: glassHarborChapters.reduce((sum, chapter) => sum + countWords(chapter.content), 0),
          createdAt: now - 5 * day,
        },
        {
          id: potentialVersionId,
          bookId: potentialId,
          versionNumber: 1,
          changelog: "Initial upload; needs revision.",
          linkedSuggestionIds: [],
          wordCount: sloppyChapters.reduce((sum, chapter) => sum + countWords(chapter.content), 0),
          createdAt: now - 9 * day,
        },
      ])
      .run();

    db.insert(chapters)
      .values([
        ...emberfallChapters.map((chapter, indexNum) => ({
          id: newId(ID_PREFIXES.chapter),
          bookVersionId: emberfallVersionId,
          indexNum,
          title: chapter.title,
          content: chapter.content,
          wordCount: countWords(chapter.content),
        })),
        ...glassHarborChapters.map((chapter, indexNum) => ({
          id: newId(ID_PREFIXES.chapter),
          bookVersionId: glassHarborVersionId,
          indexNum,
          title: chapter.title,
          content: chapter.content,
          wordCount: countWords(chapter.content),
        })),
        ...sloppyChapters.map((chapter, indexNum) => ({
          id: newId(ID_PREFIXES.chapter),
          bookVersionId: potentialVersionId,
          indexNum,
          title: chapter.title,
          content: chapter.content,
          wordCount: countWords(chapter.content),
        })),
      ])
      .run();

    db.insert(gateRuns)
      .values([
        {
          id: emberfallGateRunId,
          bookId: emberfallId,
          bookVersionId: emberfallVersionId,
          verdict: "pass",
          aiLikelihood: 18,
          predictedQuality: 88,
          liveReaderScore: 84,
          composite: 86,
          checklist: [],
          rubricVersion: "1.0.0",
          modelNotes: "Distinct voice, specific imagery, and coherent stakes across the sample.",
          provider: "mock",
          createdAt: now - 12 * day,
        },
        {
          id: glassHarborGateRunId,
          bookId: glassHarborId,
          bookVersionId: glassHarborVersionId,
          verdict: "pass",
          aiLikelihood: 22,
          predictedQuality: 82,
          liveReaderScore: null,
          composite: 80,
          checklist: [],
          rubricVersion: "1.0.0",
          modelNotes: "Quiet literary voice with concrete setting and consistent emotional throughline.",
          provider: "mock",
          createdAt: now - 4 * day,
        },
        {
          id: potentialGateRunId,
          bookId: potentialId,
          bookVersionId: potentialVersionId,
          verdict: "revise",
          aiLikelihood: 76,
          predictedQuality: 38,
          liveReaderScore: null,
          composite: 42,
          checklist: [
            {
              code: "specificity",
              title: "Add lived examples",
              detail: "Replace generic success language with concrete cases, scenes, and exercises readers can verify.",
              chapterIndex: 0,
              severity: "high",
            },
            {
              code: "repetition",
              title: "Vary chapter structure",
              detail: "The opening chapters repeat the same promise-action-destiny pattern.",
              chapterIndex: 1,
              severity: "medium",
            },
          ],
          rubricVersion: "1.0.0",
          modelNotes: "The draft has encouraging intent but relies on broad stock phrasing and repeated structures.",
          provider: "mock",
          createdAt: now - 8 * day,
        },
      ])
      .run();

    db.insert(sites)
      .values({
        id: newId(ID_PREFIXES.site),
        kind: "book",
        subjectId: emberfallId,
        slug: "emberfall",
        theme: "hearth",
        status: "live",
        publishedAt: now - 8 * day,
        createdAt: now - 9 * day,
      })
      .run();

    db.insert(metadataPacks)
      .values({
        id: newId("mp"),
        bookId: emberfallId,
        blurb: "When a living ember chooses Mara, she must carry it through occupied roads to wake a valley that has forgotten its own fire.",
        tagline: "A rebellion can begin as softly as a coal in a tea tin.",
        categories: ["Fantasy", "Epic Fantasy", "Coming of Age"],
        keywords: ["ember magic", "rebellion", "found courage", "sealed fantasy"],
        backMatter: "Thank you for reading a Passed BogaDoga book. Reader suggestions help shape the Version Trail.",
        createdAt: now - 9 * day,
      })
      .run();

    db.insert(formatArtifacts)
      .values({
        id: newId("fmt"),
        bookId: emberfallId,
        bookVersionId: emberfallVersionId,
        kind: "epub",
        location: "rights-vault/emberfall/v1/emberfall.epub",
        createdAt: now - 9 * day,
      })
      .run();

    db.insert(storePushes)
      .values({
        id: newId(ID_PREFIXES.storePush),
        bookId: emberfallId,
        store: "draft2digital",
        mode: "assisted_export",
        status: "prepared",
        payload: { isbn: "demo", priceCents: 599, territories: "worldwide" },
        createdAt: now - 7 * day,
      })
      .run();

    db.insert(shelfItems)
      .values({
        id: newId(ID_PREFIXES.shelfItem),
        userId: rheaId,
        bookId: emberfallId,
        shelf: "currently_reading",
        createdAt: now - 3 * day,
      })
      .run();

    db.insert(readingProgress)
      .values({
        id: newId(ID_PREFIXES.readingProgress),
        userId: rheaId,
        bookId: emberfallId,
        chapterIndex: 1,
        percent: 48,
        updatedAt: now - 1 * day,
      })
      .run();

    db.insert(suggestions)
      .values({
        id: suggestionId,
        bookId: emberfallId,
        readerUserId: rheaId,
        chapterIndex: 1,
        quote: "Every plank remembered a different summer.",
        body: "This image is beautiful. I wanted one more sensory detail when Mara reaches the far bank so the danger lands even harder.",
        status: "open",
        createdAt: now - 18 * 60 * 60 * 1000,
      })
      .run();

    db.insert(reviews)
      .values({
        id: newId(ID_PREFIXES.review),
        bookId: emberfallId,
        readerUserId: rheaId,
        rating: 5,
        body: "Warm, specific fantasy with a real human pulse. The seal matched my reading experience.",
        createdAt: now - 12 * 60 * 60 * 1000,
      })
      .run();

    db.insert(follows)
      .values({
        id: newId("fol"),
        userId: rheaId,
        penNameId: mayaPenId,
        createdAt: now - 3 * day,
      })
      .run();

    db.insert(chatMessages)
      .values([
        {
          id: newId(ID_PREFIXES.chatMessage),
          userId: mayaId,
          role: "agent",
          content: "Welcome back, Maya. Emberfall is live with the BogaDoga Seal, and Glass Harbor is ready for its publishing pack.",
          actions: [
            { label: "Open Emberfall", href: `/studio/books/${emberfallId}` },
            { label: "Prepare Glass Harbor", href: `/studio/books/${glassHarborId}` },
            { label: "Agency tools", href: `/studio/agency/${emberfallId}` },
          ],
          createdAt: now - 4 * 60 * 60 * 1000,
        },
        {
          id: newId(ID_PREFIXES.chatMessage),
          userId: mayaId,
          role: "agent",
          content: "A trusted reader left one thoughtful suggestion on chapter 2. It is waiting in your Version Trail queue.",
          actions: [
            { label: "Review suggestion", href: `/studio/books/${emberfallId}/suggestions` },
            { label: "Version Trail", href: `/studio/books/${emberfallId}/version` },
          ],
          createdAt: now - 3 * 60 * 60 * 1000,
        },
      ])
      .run();

    const listId = newId(ID_PREFIXES.emailList);
    db.insert(emailLists)
      .values({
        id: listId,
        penNameId: mayaPenId,
        name: "Maya Chen Readers",
        createdAt: now - 14 * day,
      })
      .run();

    db.insert(subscribers)
      .values([
        {
          id: newId(ID_PREFIXES.subscriber),
          listId,
          email: "lina.reader@example.com",
          name: "Lina",
          source: "site",
          createdAt: now - 13 * day,
        },
        {
          id: newId(ID_PREFIXES.subscriber),
          listId,
          email: "owen.arc@example.com",
          name: "Owen",
          source: "arc",
          createdAt: now - 11 * day,
        },
        {
          id: newId(ID_PREFIXES.subscriber),
          listId,
          email: "jo.bookclub@example.com",
          name: "Jo",
          source: "magnet",
          createdAt: now - 6 * day,
        },
      ])
      .run();

    db.insert(emailSequences)
      .values({
        id: newId(ID_PREFIXES.emailSequence),
        penNameId: mayaPenId,
        bookId: emberfallId,
        name: "Emberfall Welcome",
        kind: "welcome",
        emails: [
          {
            subject: "Welcome to the valley",
            body: "Here is the spoiler-safe map and a note about where Emberfall began.",
            dayOffset: 0,
          },
          {
            subject: "How the ember chose Mara",
            body: "A short behind-the-scenes note for readers who love craft details.",
            dayOffset: 3,
          },
        ],
        status: "active",
        createdAt: now - 8 * day,
      })
      .run();

    const clubId = newId(ID_PREFIXES.club);
    db.insert(clubs)
      .values({
        id: clubId,
        name: "Fantasy Room",
        slug: "fantasy-room",
        genre: "fantasy",
        description: "A warm room for sealed fantasy, careful spoilers, and craft talk.",
        createdAt: now - 5 * day,
      })
      .run();

    db.insert(clubPosts)
      .values({
        id: newId(ID_PREFIXES.clubPost),
        clubId,
        userId: rheaId,
        bookId: emberfallId,
        body: "The tea tin detail in Emberfall made the magic feel handmade. Has anyone else reached chapter 2?",
        spoiler: false,
        moderationStatus: "visible",
        createdAt: now - 10 * 60 * 60 * 1000,
      })
      .run();

    db.insert(qaThreads)
      .values({
        id: newId("qa"),
        bookId: emberfallId,
        askerUserId: rheaId,
        question: "Is the living ember meant to be a character or a force of nature?",
        answer: "Both — it has will, but it never speaks in human words.",
        answeredAt: now - 8 * 60 * 60 * 1000,
        createdAt: now - 9 * 60 * 60 * 1000,
      })
      .run();

    const arcTeamId = newId(ID_PREFIXES.arcTeam);
    db.insert(arcTeams)
      .values({
        id: arcTeamId,
        penNameId: mayaPenId,
        name: "Emberfall Street Team",
        createdAt: now - 12 * day,
      })
      .run();
    db.insert(arcMembers)
      .values([
        {
          id: newId(ID_PREFIXES.arcMember),
          teamId: arcTeamId,
          email: "owen.arc@example.com",
          name: "Owen",
          status: "copy_sent",
          createdAt: now - 11 * day,
        },
        {
          id: newId(ID_PREFIXES.arcMember),
          teamId: arcTeamId,
          email: "lina.reader@example.com",
          name: "Lina",
          status: "reviewed",
          createdAt: now - 10 * day,
        },
      ])
      .run();

    db.insert(launchPlans)
      .values({
        id: newId(ID_PREFIXES.launchPlan),
        bookId: emberfallId,
        items: [
          { day: -7, phase: "warmup", title: "Reveal seal", detail: "Share the Pass badge and rubric note.", done: true },
          { day: 0, phase: "launch", title: "Launch day note", detail: "Send welcome email and site link.", done: true },
          { day: 7, phase: "followup", title: "Ask for suggestions", detail: "Invite verified readers to the Version Trail.", done: false },
        ],
        status: "active",
        createdAt: now - 10 * day,
      })
      .run();

    db.insert(adCampaigns)
      .values({
        id: newId(ID_PREFIXES.adCampaign),
        penNameId: mayaPenId,
        bookId: emberfallId,
        platform: "meta",
        name: "Emberfall warm readers",
        spec: { audience: "cozy epic fantasy readers", creative: "seal plus orchard ember", cta: "Read sample" },
        spendAccount: "author",
        dailyBudgetCents: 500,
        status: "ready",
        createdAt: now - 6 * day,
      })
      .run();

    recordEvent(db, {
      type: "user.verified.email",
      actor: "system",
      userId: mayaId,
      summary: "Maya Chen verified by email.",
      payload: { tier: "email" },
    });
    recordEvent(db, {
      type: "user.verified.email",
      actor: "system",
      userId: samId,
      summary: "Sam Rivera verified by email.",
      payload: { tier: "email" },
    });
    recordEvent(db, {
      type: "user.verified.email",
      actor: "system",
      userId: rheaId,
      summary: "Rhea Patel verified by email.",
      payload: { tier: "email", trustedReaderScore: 10 },
    });
    recordEvent(db, {
      type: "gate.run.completed",
      actor: "agent:gate",
      userId: mayaId,
      subjectId: emberfallId,
      summary: "Emberfall passed the BogaDoga quality gate.",
      payload: { gateRunId: emberfallGateRunId, composite: 86, verdict: "pass" },
    });
    recordEvent(db, {
      type: "seal.granted",
      actor: "agent:gate",
      userId: mayaId,
      subjectId: emberfallId,
      summary: "BogaDoga Seal granted to Emberfall.",
      payload: { gateRunId: emberfallGateRunId, composite: 86 },
    });
    recordEvent(db, {
      type: "book.published",
      actor: mayaId,
      userId: mayaId,
      subjectId: emberfallId,
      summary: "Emberfall published with the BogaDoga Seal.",
      payload: { site: "emberfall", versionId: emberfallVersionId },
    });
    recordEvent(db, {
      type: "gate.run.completed",
      actor: "agent:gate",
      userId: mayaId,
      subjectId: glassHarborId,
      summary: "Glass Harbor passed the BogaDoga quality gate.",
      payload: { gateRunId: glassHarborGateRunId, composite: 80, verdict: "pass" },
    });
    recordEvent(db, {
      type: "seal.granted",
      actor: "agent:gate",
      userId: mayaId,
      subjectId: glassHarborId,
      summary: "BogaDoga Seal granted to Glass Harbor.",
      payload: { gateRunId: glassHarborGateRunId, composite: 80 },
    });
    recordEvent(db, {
      type: "gate.run.completed",
      actor: "agent:gate",
      userId: samId,
      subjectId: potentialId,
      summary: "Unlock Your Ultimate Potential needs another pass with a concrete checklist.",
      payload: { gateRunId: potentialGateRunId, composite: 42, verdict: "revise" },
    });
    recordEvent(db, {
      type: "suggestion.created",
      actor: rheaId,
      userId: rheaId,
      subjectId: emberfallId,
      summary: "Rhea left a suggestion on Emberfall chapter 2.",
      payload: { suggestionId },
    });
  });

  console.log("[db:seed] demo data ready");
  console.log(
    `[db:seed] users: maya@example.com, sam@example.com, rhea@example.com; password: bogadoga; books: Emberfall, Glass Harbor, Unlock Your Ultimate Potential`,
  );
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  seed().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
