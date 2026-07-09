# NN Feature Name

## Purpose

Explain the user outcome and the trust invariant this work protects.

## Dependencies

- Previous specs or packages required before implementation.

## DB tables

- Tables in `packages/db/src/schema/*` used or added by this spec.

## Routes/actions

- Next.js routes in `apps/web/src/app`.
- Server actions in `apps/web/src/actions`.
- Domain functions in `packages/*`.

## Screens

- Mobile-first screens and primary CTAs.

## Agent contracts

- Agent tools in `packages/agents/src/agents`.
- Provider registry calls in `packages/agents/src/providers/registry.ts`.

## Edge cases

- Failure states, trust constraints, billing boundaries, and export needs.

## Acceptance criteria

- [ ] Critical invariant is enforced.
- [ ] Server actions validate input and require the right user.
- [ ] Trust or billable actions call `recordEvent(...)`.
- [ ] UI is usable at 375px width.
- [ ] `npx pnpm@9 typecheck`, `lint`, `test`, and `db:seed` pass.
