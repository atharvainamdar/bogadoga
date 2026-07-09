import { describe, expect, it } from "vitest";
import { AGENT_REGISTRY, getAgent, listAgents } from "./registry";

describe("agent registry", () => {
  it("registers unique tool names", () => {
    const names = AGENT_REGISTRY.map((a) => a.name);
    expect(new Set(names).size).toBe(names.length);
    expect(names.length).toBeGreaterThanOrEqual(20);
  });

  it("exposes gate, publish, marketing, community, studio, ops tools", () => {
    const listed = listAgents().map((a) => a.name);
    for (const required of [
      "gate.run",
      "publish.cover",
      "publish.store_push",
      "publish.version",
      "marketing.launch_calendar",
      "marketing.arc_batch",
      "community.suggest",
      "studio.universe",
      "studio.course",
      "ops.byok_save",
      "ops.imprint_create",
    ]) {
      expect(listed).toContain(required);
      expect(getAgent(required)).toBeDefined();
    }
  });
});
