# 04 Publisher Pack

## Purpose

After a Pass, authors can generate publishing assets: cover, metadata, formatted files, and launch plan, while keeping rights exportable.

## Dependencies

- Specs 01 through 03.
- `@bogadoga/agents` publish and marketing agents.
- `@bogadoga/core` orchestration fees.

## DB tables

- Use `metadata_packs`, `format_artifacts`, `launch_plans`, `ad_campaigns`, `email_sequences`, `social_posts`, and `events`.
- Read `books`, `book_versions`, `chapters`, and `pen_names`.

## Routes/actions

- Add publisher pack screen under `apps/web/src/app/(app)/studio/books/[bookId]/publisher-pack`.
- Add server actions in `apps/web/src/actions/publisher-pack.ts`.
- Domain work calls agents in `packages/agents/src/agents/publish-agent.ts` and `marketing-agent.ts`.

## Screens

- Asset checklist with cover, metadata, formats, launch calendar, email sequence, and social batch.
- Export links for all generated files.
- Cost confirmation before billable agent work.

## Agent contracts

- Cover generation uses `getImageProvider()`.
- Metadata, formatting, email, social, ads, and launch tools come from `AGENT_REGISTRY`.
- Each billable action records an orchestration event.

## Edge cases

- Block generation for books without latest verdict `pass`.
- Failed asset generation leaves existing assets untouched.
- Export remains available even if membership later lapses.

## Acceptance criteria

- [ ] Publisher pack is unavailable until Pass.
- [ ] Generated assets are inserted in the proper DB tables.
- [ ] Rights Vault/export links exist for formatted files.
- [ ] Every billable agent action calls `recordEvent(...)` or `chargeOrchestration(...)`.
- [ ] No direct vendor calls from app code.
