import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { hashPassword, newId, verifyPassword } from "@bogadoga/core";
import { getDb, sessions, users } from "@bogadoga/db";

const SESSION_COOKIE = "bogadoga_session";
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export { hashPassword, verifyPassword };

export async function createSession(userId: string): Promise<string> {
  const db = getDb();
  const sessionId = newId("ses");
  const now = Date.now();
  db.insert(sessions)
    .values({
      id: sessionId,
      userId,
      expiresAt: now + SESSION_TTL_MS,
      createdAt: now,
    })
    .run();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return sessionId;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const sessionId = jar.get(SESSION_COOKIE)?.value;
  if (sessionId) {
    getDb().delete(sessions).where(eq(sessions.id, sessionId)).run();
  }
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<{
  session: typeof sessions.$inferSelect;
  user: typeof users.$inferSelect;
} | null> {
  const jar = await cookies();
  const sessionId = jar.get(SESSION_COOKIE)?.value;
  if (!sessionId) return null;
  const db = getDb();
  const session = db.select().from(sessions).where(eq(sessions.id, sessionId)).all()[0];
  if (!session || session.expiresAt < Date.now()) {
    if (session) db.delete(sessions).where(eq(sessions.id, session.id)).run();
    jar.delete(SESSION_COOKIE);
    return null;
  }
  const user = db.select().from(users).where(eq(users.id, session.userId)).all()[0];
  if (!user) {
    db.delete(sessions).where(eq(sessions.id, session.id)).run();
    jar.delete(SESSION_COOKIE);
    return null;
  }
  return { session, user };
}

export async function requireUser(): Promise<typeof users.$inferSelect> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}
