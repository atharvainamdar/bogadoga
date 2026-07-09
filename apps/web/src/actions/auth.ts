"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { getVerificationProvider } from "@bogadoga/agents";
import { newId } from "@bogadoga/core";
import { getDb, penNames, recordEvent, users } from "@bogadoga/db";
import { createSession, destroySession, hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { slugify } from "@bogadoga/core";

const credentialsSchema = z.object({
  email: z.string().email().transform((v) => v.toLowerCase()),
  password: z.string().min(8),
});

export async function register(formData: FormData): Promise<void> {
  const input = credentialsSchema
    .extend({ displayName: z.string().min(2).max(80) })
    .parse(Object.fromEntries(formData));
  const db = getDb();
  const userId = newId("usr");
  db.insert(users)
    .values({
      id: userId,
      email: input.email,
      passwordHash: hashPassword(input.password),
      displayName: input.displayName,
      role: "both",
      verificationTier: "email",
      membershipStatus: "guest",
      createdAt: Date.now(),
    })
    .run();
  db.insert(penNames)
    .values({
      id: newId("pen"),
      userId,
      name: input.displayName,
      slug: `${slugify(input.displayName)}-${userId.slice(-5)}`,
      bio: "",
      createdAt: Date.now(),
    })
    .run();
  recordEvent(db, {
    type: "user.registered",
    actor: userId,
    userId,
    summary: "Welcome to BogaDoga.",
  });
  recordEvent(db, {
    type: "user.verified.email",
    actor: "system",
    userId,
    summary: "Email verification completed in local mock mode.",
  });
  await createSession(userId);
  revalidatePath("/");
  redirect("/home");
}

export async function login(formData: FormData): Promise<void> {
  const input = credentialsSchema.parse(Object.fromEntries(formData));
  const db = getDb();
  const user = db.select().from(users).where(eq(users.email, input.email)).all()[0];
  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new Error("That email and password did not match.");
  }
  await createSession(user.id);
  revalidatePath("/");
  redirect("/home");
}

export async function logout(): Promise<void> {
  await destroySession();
  revalidatePath("/");
  redirect("/");
}

export async function startVerification(): Promise<void> {
  const user = await requireUser();
  const provider = getVerificationProvider();
  const session = await provider.start({ userId: user.id, email: user.email });
  redirect(session.url);
}

export async function completeVerification(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ ref: z.string().min(1) }).parse(Object.fromEntries(formData));
  const status = await getVerificationProvider().check(input.ref);
  if (status !== "verified") throw new Error("Verification is still pending.");
  const db = getDb();
  db.update(users).set({ verificationTier: "identity" }).where(eq(users.id, user.id)).run();
  recordEvent(db, {
    type: "user.verified.identity",
    actor: user.id,
    userId: user.id,
    summary: "Identity verification completed.",
    payload: { ref: input.ref, provider: "mock" },
  });
  revalidatePath("/home");
  redirect("/home");
}
