# BogaDoga Architecture

BogaDoga is a TypeScript monorepo for a trust-first publishing platform. The product boundary is simple: books must pass the quality gate before publishing, billable or trust-relevant actions write ledger events, model access is routed through provider registries, and agents operate from typed contracts.

## Monorepo Shape

- `apps/web` is the Next.js application surface for authors, readers, operators, and server actions.
- `packages/core` owns IDs, fees, password helpers, event types, publish guards, and shared invariants.
- `packages/db` owns the Drizzle schema, SQLite client, jobs, seed data, and the append-only event ledger writer.
- `packages/gate` owns the public rubric, heuristic analysis, and verdict calculation.
- `packages/agents` owns provider registries, deterministic mocks, agent contracts, and orchestration.
- `packages/ui` owns reusable warm, mobile-first React primitives.

## Trust Ledger

The `events` table in `packages/db/src/schema/ops.ts` is append-only. Billable actions and trust-relevant milestones call `recordEvent(...)` from `@bogadoga/db` in the same transaction or unit of work as the action. Events are used for billing, audits, agent traces, Version Trail context, and operational review.

## Gate And Publishing

Publishing is guarded by `assertPublishable(...)` from `@bogadoga/core`. A book cannot reach `published` unless its latest gate verdict is `pass`. Rubric constants live only in `packages/gate/src/rubric.ts`; changing thresholds or weights requires explicit human approval and passing evals.

## Provider Registry

All model access flows through `getTextProvider()`, `getImageProvider()`, and `getVerificationProvider()` in `packages/agents/src/providers/registry.ts`. The default path is deterministic mock output so local tests, seeds, and demos remain reproducible. Vendor adapters plug in behind the registry; app code never calls vendors directly.

## Agent Registry And MCP

Typed agent tools live under `packages/agents/src/agents`. `AGENT_REGISTRY` is the single source for the orchestrator and future MCP/A2A surface. Each agent owns a zod input schema plus `run()` implementation, records events for trust or billable work, and uses package APIs instead of reaching around domain boundaries.

```mermaid
flowchart TD
  Web[apps/web\nNext.js UI and actions] --> Core[packages/core\nIDs, guards, fees]
  Web --> Db[packages/db\nDrizzle schema and ledger]
  Web --> Agents[packages/agents\norchestrator and tools]
  Web --> Ui[packages/ui\nwarm React primitives]
  Agents --> Gate[packages/gate\nrubric and verdicts]
  Agents --> Providers[Provider registry\nmock, OpenAI, Anthropic, image]
  Agents --> Db
  Gate --> Core
  Db --> Ledger[(append-only events)]
  Agents --> MCP[MCP/A2A surface]
```

## Wave Order

1. Auth, membership, and verification.
2. Upload, gate, scores, and seal.
3. Conversational home, billing, and public book page.
4. Publisher pack: cover, metadata, formatting, launch.
5. Sites, Version Trail, and store pushes.
6. Agency automation.
7. Reader PWA.
8. Community and suggestions.
9. Universe and course generation.
10. Imprints, royalties, and BYOK.
11. Self-heal controls and evals.
12. MCP/A2A operations.
