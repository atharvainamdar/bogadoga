# AGENTS.md — how to work on BogaDoga

You are an AI executor working on BogaDoga, the trust OS for indie authors and readers.
This file tells you how to think here. Read it fully before touching code.

## Mission context (one paragraph)

BogaDoga's product is **trust**. Books pass an AI quality gate (four scores + the
BogaDoga Seal) before they can publish. Agents then run publishing, marketing, and
community. Authors pay $1/mo plus small per-action orchestration fees. Everything the
platform does is recorded as an event in an append-only ledger. If your change would
weaken the gate, hide a score, skip a ledger event, or lock in user data, stop — those
violate the company's reason to exist.

## Non-negotiables (never violate, never "temporarily" bypass)

1. **No publish without Pass.** A book cannot reach `published` status unless its
   latest gate run verdict is `pass`. Enforced in `packages/core/src/guards.ts` —
   call `assertPublishable`, never reimplement or skip it.
2. **Every billable action writes a ledger event.** Use `recordEvent(...)` from
   `@bogadoga/db` inside the same transaction as the action. The `events` table is
   append-only: no UPDATE, no DELETE, ever.
3. **Mock-first AI.** All model calls go through `getTextProvider()` /
   `getImageProvider()` from `@bogadoga/agents`. Never call an AI vendor API
   directly from app code. The mock provider must stay deterministic (same input,
   same output) so tests and seeds are reproducible.
4. **Mobile-first UI.** Every screen must be usable at 375px width before you style
   desktop. Reader surfaces get design priority equal to author surfaces.
5. **Rights stay exportable.** Any feature that stores author content must have an
   export path (Rights Vault). Never build lock-in by withholding files.
6. **Score rubric constants live in `packages/gate/src/rubric.ts` only.** Do not
   fork, inline, or override weights elsewhere. Changing weights requires the eval
   harness (`packages/gate/evals`) to pass first.
7. **Warm tone in user-facing copy.** Plain language, no jargon, no shame. "Your
   book needs another pass — here's exactly what to fix" not "REJECTED".

## How to pick up work

1. Read `docs/EXECUTION.md` for the wave order and the "pick next unblocked spec"
   protocol.
2. Read your module's spec in `docs/specs/NN-*.md`. Specs are self-contained: DB
   tables, routes, screens, agent contracts, acceptance criteria.
3. Implement exactly the spec. If the spec is wrong or incomplete, update the spec
   in the same change and say why in the commit message.

## Environment facts (this machine)

- Windows + PowerShell. The Cursor sandbox helper is unsupported here — shell
  commands need unsandboxed execution.
- No global pnpm: use `npx pnpm@9 <cmd>` (or `corepack` if the user enables it).
- Local DB is SQLite (`packages/db/data/bogadoga.db`) via better-sqlite3 — no
  Docker needed. Schema is written in Drizzle and stays Postgres-portable: don't
  use SQLite-only SQL in app code.

## Conventions

- **TypeScript strict** everywhere; no `any` unless interfacing with untyped libs.
- **IDs:** `newId("bk")` from `@bogadoga/core` — prefixed, sortable, unique
  (`bk_...` book, `pen_...` pen name, `usr_...` user, `evt_...` event, `job_...` job).
- **Money:** integer cents, always. Never floats. Fee table:
  `packages/core/src/fees.ts`.
- **Server logic:** Next.js server actions in `apps/web/src/actions/*.ts`; each
  action validates input with zod, checks auth via `requireUser()`, runs domain
  logic from packages, records events.
- **Agents:** a domain agent = typed tool with a zod input schema + `run()` in
  `packages/agents/src/agents/*.ts`, registered in `registry.ts`. The MCP server
  and the orchestrator both consume this registry — one contract, two surfaces.
- **Jobs:** long-running work goes on the `jobs` table via `enqueueJob()`; the
  worker loop (`apps/web/src/worker/index.ts`) executes with retry/backoff and a
  circuit breaker per job type.
- **UI:** Tailwind v4 + primitives from `@bogadoga/ui`. Warm palette (cream/ink/
  amber) defined in `apps/web/src/app/globals.css`. One primary CTA per screen.
  Progressive disclosure: new users see the conversational Home, power tools live
  under `/studio`.

## Definition of done (all must pass before you call a module complete)

```bash
npx pnpm@9 typecheck   # zero errors
npx pnpm@9 lint        # zero errors
npx pnpm@9 test        # all tests green (vitest)
npx pnpm@9 db:seed     # reseeds without error
```

Plus: the spec's acceptance criteria checklist is satisfied, and the seeded demo
flow (upload → gate → seal → launch → read → suggest → version trail) still works.

## What never to touch without explicit human approval

- Score rubric weights and thresholds (`packages/gate/src/rubric.ts`)
- Ledger immutability (no UPDATE/DELETE on `events`)
- The fee table values (`packages/core/src/fees.ts`)
- Verification requirements (both sides verified to interact)
- The Pass requirement for publishing
