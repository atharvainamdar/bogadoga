import { AGENT_REGISTRY, getAgent, listAgents } from "@bogadoga/agents";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { enqueueJob, events, getDb, jobs } from "@bogadoga/db";

const requestSchema = z.object({
  jsonrpc: z.literal("2.0").optional(),
  id: z.union([z.string(), z.number()]).optional(),
  method: z.enum(["tools/list", "tools/call", "jobs/enqueue", "jobs/status", "ledger/read"]),
  params: z
    .object({
      name: z.string().optional(),
      input: z.record(z.unknown()).optional(),
      type: z.string().optional(),
      payload: z.record(z.unknown()).optional(),
      jobId: z.string().optional(),
      userId: z.string().optional(),
      limit: z.number().int().min(1).max(100).optional(),
    })
    .optional(),
});

export async function GET(): Promise<Response> {
  return Response.json({
    tools: listAgents(),
    methods: ["tools/list", "tools/call", "jobs/enqueue", "jobs/status", "ledger/read"],
  });
}

export async function POST(request: Request): Promise<Response> {
  const body = requestSchema.parse(await request.json());
  const id = body.id ?? null;

  if (body.method === "tools/list") {
    return Response.json({
      jsonrpc: "2.0",
      id,
      result: {
        tools: AGENT_REGISTRY.map((agent) => ({
          name: agent.name,
          description: agent.description,
        })),
      },
    });
  }

  if (body.method === "tools/call") {
    const name = body.params?.name;
    if (!name) return Response.json({ jsonrpc: "2.0", id, error: "Missing tool name" }, { status: 400 });
    const agent = getAgent(name);
    if (!agent) return Response.json({ jsonrpc: "2.0", id, error: "Tool not found" }, { status: 404 });
    const input = agent.inputSchema.parse(body.params?.input ?? {});
    const result = await agent.run(input as never);
    return Response.json({ jsonrpc: "2.0", id, result });
  }

  if (body.method === "jobs/enqueue") {
    const type = body.params?.type;
    if (!type) return Response.json({ jsonrpc: "2.0", id, error: "Missing job type" }, { status: 400 });
    const jobId = enqueueJob(getDb(), type, body.params?.payload ?? {});
    return Response.json({ jsonrpc: "2.0", id, result: { jobId, type } });
  }

  if (body.method === "jobs/status") {
    const jobId = body.params?.jobId;
    if (!jobId) return Response.json({ jsonrpc: "2.0", id, error: "Missing jobId" }, { status: 400 });
    const job = getDb().select().from(jobs).where(eq(jobs.id, jobId)).all()[0];
    if (!job) return Response.json({ jsonrpc: "2.0", id, error: "Job not found" }, { status: 404 });
    return Response.json({ jsonrpc: "2.0", id, result: job });
  }

  if (body.method === "ledger/read") {
    const userId = body.params?.userId;
    if (!userId) return Response.json({ jsonrpc: "2.0", id, error: "Missing userId" }, { status: 400 });
    const limit = body.params?.limit ?? 30;
    const rows = getDb()
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .all()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
    return Response.json({ jsonrpc: "2.0", id, result: { events: rows } });
  }

  return Response.json({ jsonrpc: "2.0", id, error: "Unknown method" }, { status: 400 });
}
