# 09 Universe And Course

## Purpose

Help authors turn sealed books into reader-safe universe pages and optional courses while preserving spoilers and rights export.

## Dependencies

- Specs 01 through 08.
- `@bogadoga/agents` studio tools.
- `@bogadoga/db` studio schema.

## DB tables

- Use `universes`, `universe_entries`, `courses`, `course_lessons`, `content_artifacts`, `books`, `pen_names`, and `events`.

## Routes/actions

- `apps/web/src/app/(app)/studio/universe`.
- `apps/web/src/app/(app)/studio/courses`.
- Public universe pages under `apps/web/src/app/universe/[slug]`.
- `apps/web/src/actions/studio.ts`.

## Screens

- Universe builder with characters, places, timeline, glossary, lore, and theories.
- Course builder with modules, lessons, exercises, and quiz preview.
- Spoiler gate controls per entry.

## Agent contracts

- `universeAgent`, `courseAgent`, and `workbookAgent` from `packages/agents/src/agents/studio-agent.ts`.
- Text generation uses provider registry; mock output remains deterministic.

## Edge cases

- Universe entry hides if reader progress is below `spoilerGateChapter`.
- Reader theories are marked non-canon until author approval.
- Course export is available to the author.
- Nonfiction courses require careful claims copy and no fake credentials.

## Acceptance criteria

- [ ] Universe and course generation requires book ownership.
- [ ] Generated artifacts are stored and exportable.
- [ ] Spoiler gates respect reading progress.
- [ ] Billable agent actions write ledger events.
- [ ] Public pages do not expose unpublished book content.
