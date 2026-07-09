# 05 Sites, Version Trail, And Stores

## Purpose

Authors can publish warm book/pen sites, track changes through Version Trail, and prepare store pushes without bypassing the Pass gate.

## Dependencies

- Specs 01 through 04.
- `assertPublishable(...)` from `@bogadoga/core`.
- Site and publish agents from `@bogadoga/agents`.

## DB tables

- Use `sites`, `book_versions`, `chapters`, `store_pushes`, `suggestions`, and `events`.
- Read `books`, `pen_names`, `gate_runs`, and `format_artifacts`.

## Routes/actions

- `apps/web/src/app/(app)/studio/sites`.
- `apps/web/src/app/(app)/studio/books/[bookId]/versions`.
- `apps/web/src/actions/sites.ts`, `versions.ts`, and `stores.ts`.
- Public site pages can live under `apps/web/src/app/s/[slug]`.

## Screens

- Site builder with theme, slug, and live status.
- Version Trail showing version numbers, changelog, linked suggestion IDs, and publication dates.
- Store push preparation with payload preview and export mode.

## Agent contracts

- `sitePublishAgent` and `publishBookAgent` from `packages/agents/src/agents/publish-agent.ts`.
- Store helpers must record payloads and never claim a store is live without evidence.

## Edge cases

- Slug collisions.
- Store API unavailable: fall back to assisted export.
- Publishing blocked if latest gate verdict is not `pass`.
- Accepted suggestions link to new versions when resolved.

## Acceptance criteria

- [ ] `assertPublishable(...)` is called before `published` status.
- [ ] Site publish and store push actions write ledger events.
- [ ] Version Trail links suggestions to versions.
- [ ] Store payloads remain exportable.
- [ ] Public pages hide drafts and revise books from non-owners.
