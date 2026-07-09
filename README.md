# BogaDoga

**Trusted books. Warm agents. Real humans.**

BogaDoga is an AI-native trust OS for independent authors and readers. AI agents
quality-gate books (the **BogaDoga Seal**), run publishing and marketing end to end,
and host a warm, verified reading community — $1 to join, small orchestration fees
per action, BYOK for expensive media.

Company: **BogaDoga Ltd** · UK company 16680732 · [bogadoga.com](https://bogadoga.com)

## Quick start

```bash
npx pnpm@9 install        # install workspace deps
npx pnpm@9 db:push        # create the local SQLite database
npx pnpm@9 db:seed        # seed demo authors, readers, books, gate runs
npx pnpm@9 dev            # start the web app (http://localhost:3000)
```

Demo logins after seeding (password `bogadoga` for all):

| Email | Role |
|---|---|
| `maya@example.com` | Author (2 pen names, sealed books) |
| `sam@example.com` | Author (book in Revise state) |
| `rhea@example.com` | Verified reader |

## Repository map

| Path | What it is |
|---|---|
| `apps/web` | Next.js app — warm OS, Studio, reader PWA, public sites, API + MCP |
| `packages/core` | Domain types, event taxonomy, orchestration fee table |
| `packages/db` | Drizzle schema (SQLite local / Postgres-ready), client, seed |
| `packages/gate` | Quality gate: heuristics + LLM rubric + eval harness |
| `packages/agents` | Provider registry (mock/openai/anthropic/byok), orchestrator, domain agents |
| `packages/ui` | Shared warm design-system primitives |
| `docs/` | Architecture, execution playbook, per-module specs |

## For AI executors

Read `AGENTS.md` first, then `docs/EXECUTION.md`. Every module has a self-contained
spec in `docs/specs/`. Do not start coding without reading the spec for your module.

## AI providers

The app runs fully offline on the deterministic `mock` provider. To use real models:

```
BOGADOGA_AI_PROVIDER=openai   OPENAI_API_KEY=sk-...
BOGADOGA_AI_PROVIDER=anthropic ANTHROPIC_API_KEY=sk-ant-...
```

Payments run on a mock ledger by default; set `STRIPE_SECRET_KEY` to go live.
