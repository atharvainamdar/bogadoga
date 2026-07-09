# 03 Home, Billing, And Book Page

## Purpose

Ship the warm conversational home, membership billing surface, and public book page that explains trust signals without jargon.

## Dependencies

- Specs 01 and 02.
- `@bogadoga/ui` primitives.
- `@bogadoga/core` fee helpers.

## DB tables

- Read `users`, `books`, `pen_names`, `gate_runs`, `sites`, `reviews`, and `events`.
- Future billing rows are represented by ledger events until a processor integration is added.

## Routes/actions

- `apps/web/src/app/page.tsx` for conversational home.
- `apps/web/src/app/(app)/billing/page.tsx` for membership and orchestration charges.
- `apps/web/src/app/books/[slug]/page.tsx` for public book page.
- `apps/web/src/actions/billing.ts` for membership state changes.

## Screens

- Home shows "What do you want to make today?" and one primary CTA.
- Billing shows $1/mo membership and recent ledger events.
- Book page shows title, pen name, seal status, scores, description, and reader actions.

## Agent contracts

- No AI calls required.
- If chat assistance is added, it must route through `packages/agents/src/orchestrator.ts`.

## Edge cases

- Guest users see read-only public trust info.
- Past-due members cannot start billable orchestration.
- Unpublished books are not public unless owned by the current author.

## Acceptance criteria

- [ ] Public book pages never show `published` content unless `status = published`.
- [ ] Billing state and ledger events are visible to the current user.
- [ ] Warm copy avoids shame language for unpaid or revise states.
- [ ] UI is mobile-first at 375px.
- [ ] `recordEvent(...)` is used for membership changes.
