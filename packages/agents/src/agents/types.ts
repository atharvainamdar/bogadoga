import type { z } from "zod";

/**
 * A domain agent = typed tool with a zod input schema + run().
 * The orchestrator and the MCP server both consume this contract.
 */
export interface AgentTool<TInput = unknown, TOutput = unknown> {
  name: string;
  description: string;
  inputSchema: z.ZodType<TInput>;
  run(input: TInput): Promise<TOutput>;
}

export type AnyAgentTool = AgentTool<never, unknown> | AgentTool<any, any>;
