# 12 Ops MCP And A2A

## Purpose

Expose safe operational and agent-to-agent surfaces so external tools can inspect, trigger, and audit BogaDoga work without bypassing domain rules.

## Dependencies

- Specs 01 through 11.
- `AGENT_REGISTRY` in `packages/agents/src/agents/registry.ts`.
- `@bogadoga/db` ledger and jobs.

## DB tables

- Use `events`, `jobs`, `incidents`, `circuits`, and the domain tables touched by each agent.

## Routes/actions

- MCP server package or route under `apps/web/src/app/api/mcp` if hosted in the web app.
- Admin actions in `apps/web/src/actions/ops.ts`.
- Shared contracts exported from `packages/agents`.

## Screens

- Ops panel listing agents, job health, recent ledger events, and incidents.
- Token or local-dev connection instructions for MCP clients.

## Agent contracts

- MCP exposes `listAgents`, agent schemas, safe job enqueue, job status, and ledger read endpoints.
- Agent execution must call the same typed tools from `AGENT_REGISTRY`.
- MCP cannot update rubric constants, delete events, force publish, or write secrets.

## Edge cases

- Unknown agent name returns a typed error.
- Invalid input is rejected by zod before a job is enqueued.
- Remote tools are read-mostly unless explicitly authorized.
- All agent-triggered billable actions write events.

## Acceptance criteria

- [ ] MCP lists registered agents from `AGENT_REGISTRY`.
- [ ] MCP job enqueue validates input and permissions.
- [ ] Ledger read endpoint is append-only/read-only.
- [ ] Force publish and rubric mutation are impossible through MCP.
- [ ] Ops UI shows enough status for a cold executor to debug failures.
