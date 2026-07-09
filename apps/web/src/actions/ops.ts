"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAgent } from "@bogadoga/agents";
import { requireUser } from "@/lib/auth";

async function runAgent(name: string, input: Record<string, unknown>): Promise<unknown> {
  const agent = getAgent(name);
  if (!agent) throw new Error(`Missing agent: ${name}`);
  const parsed = agent.inputSchema.parse(input);
  return agent.run(parsed as never);
}

export async function saveByokKey(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      partner: z.enum(["elevenlabs", "openai", "anthropic", "image", "video"]),
      label: z.string().min(1).max(80),
      apiKey: z.string().min(8).max(500),
    })
    .parse(Object.fromEntries(formData));
  await runAgent("ops.byok_save", { userId: user.id, ...input });
  revalidatePath("/studio/settings");
}

export async function createImprint(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z.object({ name: z.string().min(2).max(80) }).parse(Object.fromEntries(formData));
  await runAgent("ops.imprint_create", { ownerUserId: user.id, name: input.name });
  revalidatePath("/studio/settings");
}

export async function importRoyalties(formData: FormData): Promise<void> {
  const user = await requireUser();
  const input = z
    .object({
      penNameId: z.string().min(1),
      kind: z.enum(["income", "expense"]),
      source: z.string().min(1),
      periodMonth: z.string().min(7).max(7),
      amountCents: z.coerce.number().int(),
      units: z.coerce.number().int().optional(),
      bookId: z.string().optional(),
    })
    .parse(Object.fromEntries(formData));
  await runAgent("ops.royalty_import", {
    penNameId: input.penNameId,
    userId: user.id,
    entries: [
      {
        kind: input.kind,
        source: input.source,
        periodMonth: input.periodMonth,
        amountCents: input.amountCents,
        units: input.units,
        bookId: input.bookId || undefined,
      },
    ],
  });
  revalidatePath("/studio/settings");
}
