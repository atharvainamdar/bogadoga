import { gateAgent } from "./gate-agent";
import {
  coverAgent,
  formatAgent,
  metadataAgent,
  publishBookAgent,
  sitePublishAgent,
} from "./publish-agent";
import {
  adsCampaignAgent,
  arcBatchAgent,
  emailSequenceAgent,
  launchCalendarAgent,
  socialBatchAgent,
} from "./marketing-agent";
import {
  moderatePostAgent,
  resolveSuggestionAgent,
  reviewAgent,
  suggestionAgent,
} from "./community-agent";
import { courseAgent, universeAgent, workbookAgent } from "./studio-agent";
import { storePushAgent } from "./store-agent";
import { versionPublishAgent } from "./version-agent";
import {
  byokSaveAgent,
  cogsBudgetAgent,
  imprintCreateAgent,
  royaltyImportAgent,
} from "./ops-agent";
import type { AnyAgentTool } from "./types";

/** Single registry consumed by the orchestrator and the MCP A2A surface. */
export const AGENT_REGISTRY: AnyAgentTool[] = [
  gateAgent,
  coverAgent,
  metadataAgent,
  formatAgent,
  sitePublishAgent,
  publishBookAgent,
  storePushAgent,
  versionPublishAgent,
  emailSequenceAgent,
  socialBatchAgent,
  adsCampaignAgent,
  launchCalendarAgent,
  arcBatchAgent,
  suggestionAgent,
  resolveSuggestionAgent,
  reviewAgent,
  moderatePostAgent,
  universeAgent,
  courseAgent,
  workbookAgent,
  byokSaveAgent,
  imprintCreateAgent,
  royaltyImportAgent,
  cogsBudgetAgent,
];

export function getAgent(name: string): AnyAgentTool | undefined {
  return AGENT_REGISTRY.find((a) => a.name === name);
}

export function listAgents(): Array<{ name: string; description: string }> {
  return AGENT_REGISTRY.map((a) => ({ name: a.name, description: a.description }));
}
