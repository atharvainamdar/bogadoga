import { eq } from "drizzle-orm";
import {
  adCampaigns,
  arcMembers,
  arcTeams,
  bookVersions,
  books,
  byokKeys,
  chapters,
  chatMessages,
  circuits,
  clubPosts,
  clubs,
  cogsCounters,
  contentArtifacts,
  courses,
  emailLists,
  emailSequences,
  events,
  follows,
  formatArtifacts,
  gateRuns,
  getDb,
  imprints,
  incidents,
  jobs,
  launchPlans,
  metadataPacks,
  penNames,
  qaThreads,
  readingProgress,
  reviews,
  royaltyEntries,
  shelfItems,
  sites,
  socialAccounts,
  socialPosts,
  suggestions,
  universeEntries,
  universes,
  users,
} from "@bogadoga/db";

export type Book = typeof books.$inferSelect;
export type PenName = typeof penNames.$inferSelect;
export type Chapter = typeof chapters.$inferSelect;
export type GateRun = typeof gateRuns.$inferSelect;

export function newestFirst<T extends { createdAt: number }>(rows: T[]): T[] {
  return [...rows].sort((a, b) => b.createdAt - a.createdAt);
}

export function getBookById(bookId: string): Book | null {
  return getDb().select().from(books).where(eq(books.id, bookId)).all()[0] ?? null;
}

export function getBookBySlug(slug: string): Book | null {
  return getDb().select().from(books).where(eq(books.slug, slug)).all()[0] ?? null;
}

export function getPenById(penNameId: string): PenName | null {
  return getDb().select().from(penNames).where(eq(penNames.id, penNameId)).all()[0] ?? null;
}

export function getPenBySlug(slug: string): PenName | null {
  return getDb().select().from(penNames).where(eq(penNames.slug, slug)).all()[0] ?? null;
}

export function getUserPenNames(userId: string): PenName[] {
  return newestFirst(getDb().select().from(penNames).where(eq(penNames.userId, userId)).all());
}

export function getUserBooks(userId: string): Book[] {
  return newestFirst(getDb().select().from(books).where(eq(books.userId, userId)).all());
}

export function getBooksForPen(penNameId: string): Book[] {
  return newestFirst(getDb().select().from(books).where(eq(books.penNameId, penNameId)).all());
}

export function getPublishedBooks(): Book[] {
  return newestFirst(getDb().select().from(books).where(eq(books.status, "published")).all());
}

export function getCurrentVersion(book: Book): typeof bookVersions.$inferSelect | null {
  if (!book.currentVersionId) return null;
  return getDb().select().from(bookVersions).where(eq(bookVersions.id, book.currentVersionId)).all()[0] ?? null;
}

export function getBookChapters(book: Book): Chapter[] {
  if (!book.currentVersionId) return [];
  return getDb()
    .select()
    .from(chapters)
    .where(eq(chapters.bookVersionId, book.currentVersionId))
    .all()
    .sort((a, b) => a.indexNum - b.indexNum);
}

export function getLatestGateRun(book: Book): GateRun | null {
  if (!book.latestGateRunId) return null;
  return getDb().select().from(gateRuns).where(eq(gateRuns.id, book.latestGateRunId)).all()[0] ?? null;
}

export function getBookGateRuns(bookId: string): GateRun[] {
  return newestFirst(getDb().select().from(gateRuns).where(eq(gateRuns.bookId, bookId)).all());
}

export function getBookSuggestions(bookId: string) {
  return newestFirst(getDb().select().from(suggestions).where(eq(suggestions.bookId, bookId)).all());
}

export function getBookReviews(bookId: string) {
  return newestFirst(getDb().select().from(reviews).where(eq(reviews.bookId, bookId)).all());
}

export function getBookVault(book: Book) {
  const db = getDb();
  return {
    versions: book.currentVersionId ? db.select().from(bookVersions).where(eq(bookVersions.bookId, book.id)).all() : [],
    formats: db.select().from(formatArtifacts).where(eq(formatArtifacts.bookId, book.id)).all(),
    metadata: db.select().from(metadataPacks).where(eq(metadataPacks.bookId, book.id)).all(),
    site: db.select().from(sites).where(eq(sites.subjectId, book.id)).all().find((site) => site.kind === "book") ?? null,
    content: db.select().from(contentArtifacts).where(eq(contentArtifacts.bookId, book.id)).all(),
  };
}

export function getHomeStats(userId: string) {
  const userBooks = getUserBooks(userId);
  const pens = getUserPenNames(userId);
  const listIds = pens.flatMap((pen) =>
    getDb().select().from(emailLists).where(eq(emailLists.penNameId, pen.id)).all().map((list) => list.id),
  );
  return {
    books: userBooks.length,
    seals: userBooks.filter((book) => book.latestGateVerdict === "pass").length,
    listSize: listIds.length,
  };
}

export function getChat(userId: string) {
  return getDb()
    .select()
    .from(chatMessages)
    .where(eq(chatMessages.userId, userId))
    .all()
    .sort((a, b) => a.createdAt - b.createdAt);
}

export function getLedger(userId: string) {
  return newestFirst(getDb().select().from(events).where(eq(events.userId, userId)).all());
}

export function getLibrary(userId: string) {
  return newestFirst(getDb().select().from(shelfItems).where(eq(shelfItems.userId, userId)).all());
}

export function getReadingProgress(userId: string, bookId: string) {
  return (
    getDb()
      .select()
      .from(readingProgress)
      .where(eq(readingProgress.userId, userId))
      .all()
      .find((row) => row.bookId === bookId) ?? null
  );
}

export function getClubs() {
  return newestFirst(getDb().select().from(clubs).all());
}

export function getClub(slug: string) {
  return getDb().select().from(clubs).where(eq(clubs.slug, slug)).all()[0] ?? null;
}

export function getClubPosts(clubId: string) {
  return newestFirst(getDb().select().from(clubPosts).where(eq(clubPosts.clubId, clubId)).all()).filter(
    (post) => post.moderationStatus === "visible",
  );
}

export function getBookQa(bookId: string) {
  return newestFirst(getDb().select().from(qaThreads).where(eq(qaThreads.bookId, bookId)).all());
}

export function getSiteBySlug(slug: string) {
  return getDb().select().from(sites).where(eq(sites.slug, slug)).all()[0] ?? null;
}

export function getUniverseBySlug(slug: string) {
  return getDb().select().from(universes).where(eq(universes.slug, slug)).all()[0] ?? null;
}

export function getUniverseEntries(universeId: string) {
  return getDb().select().from(universeEntries).where(eq(universeEntries.universeId, universeId)).all();
}

export function getUserById(userId: string) {
  return getDb().select().from(users).where(eq(users.id, userId)).all()[0] ?? null;
}

export function getOpsSnapshot() {
  const db = getDb();
  const today = new Date().toISOString().slice(0, 10);
  return {
    jobs: newestFirst(db.select().from(jobs).all()).slice(0, 40),
    circuits: db.select().from(circuits).all(),
    incidents: newestFirst(db.select().from(incidents).all()).slice(0, 40),
    cogs: db.select().from(cogsCounters).where(eq(cogsCounters.day, today)).all(),
  };
}

export function getAnalytics(userId: string) {
  const ledger = getLedger(userId);
  const userBooks = getUserBooks(userId);
  const published = userBooks.filter((book) => book.status === "published");
  const seals = userBooks.filter((book) => book.latestGateVerdict === "pass");
  const orchestrationCharges = ledger.filter((event) => event.type === "orchestration.charged").length;
  const suggestions = userBooks.flatMap((book) => getBookSuggestions(book.id));
  const reviews = userBooks.flatMap((book) => getBookReviews(book.id));
  return {
    books: userBooks.length,
    published: published.length,
    seals: seals.length,
    orchestrationCharges,
    openSuggestions: suggestions.filter((s) => s.status === "open").length,
    reviews: reviews.length,
    recentEvents: ledger.slice(0, 20),
  };
}

export function getGeneratedAssets(bookId: string) {
  const db = getDb();
  const book = getBookById(bookId);
  const universesForBook = db.select().from(universes).where(eq(universes.bookId, bookId)).all();
  const universeIds = new Set(universesForBook.map((u) => u.id));
  const entries = db
    .select()
    .from(universeEntries)
    .all()
    .filter((entry) => universeIds.has(entry.universeId));
  const arcs = book
    ? db
        .select()
        .from(arcTeams)
        .where(eq(arcTeams.penNameId, book.penNameId))
        .all()
        .map((team) => ({
          ...team,
          members: db.select().from(arcMembers).where(eq(arcMembers.teamId, team.id)).all(),
        }))
    : [];
  return {
    emails: db.select().from(emailSequences).where(eq(emailSequences.bookId, bookId)).all(),
    social: db.select().from(socialPosts).where(eq(socialPosts.bookId, bookId)).all(),
    ads: db.select().from(adCampaigns).where(eq(adCampaigns.bookId, bookId)).all(),
    launchPlans: db.select().from(launchPlans).where(eq(launchPlans.bookId, bookId)).all(),
    socialAccounts: book ? db.select().from(socialAccounts).where(eq(socialAccounts.penNameId, book.penNameId)).all() : [],
    arcs,
    universes: universesForBook,
    universeEntries: entries,
    courses: db.select().from(courses).where(eq(courses.bookId, bookId)).all(),
    artifacts: db.select().from(contentArtifacts).where(eq(contentArtifacts.bookId, bookId)).all(),
    sites: book
      ? db
          .select()
          .from(sites)
          .all()
          .filter((site) => site.subjectId === book.id || site.subjectId === book.penNameId)
      : [],
  };
}

export function getStudioExtras(userId: string) {
  const db = getDb();
  return {
    byok: db.select().from(byokKeys).where(eq(byokKeys.userId, userId)).all(),
    imprints: db.select().from(imprints).where(eq(imprints.ownerUserId, userId)).all(),
    royalties: [...db.select().from(royaltyEntries).all()]
      .sort((a, b) => b.importedAt - a.importedAt)
      .slice(0, 40),
  };
}

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}
