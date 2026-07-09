"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { appendAgentChat, nextStepMessage } from "@bogadoga/agents";
import { chatMessages, getDb } from "@bogadoga/db";
import { newId } from "@bogadoga/core";
import { requireUser } from "@/lib/auth";

export async function sendUserMessage(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ content: z.string().min(1).max(2000) }).parse(Object.fromEntries(formData));
  getDb()
    .insert(chatMessages)
    .values({
      id: newId("msg"),
      userId: user.id,
      role: "user",
      content: input.content,
      actions: [],
      createdAt: Date.now(),
    })
    .run();
  const reply = nextStepMessage(user.id);
  appendAgentChat(user.id, reply.content, reply.actions);
  revalidatePath("/home");
}
