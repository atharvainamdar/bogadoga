# 02 Gate And Upload

## Purpose

Authors can upload a manuscript, run the BogaDoga quality gate, see all four score surfaces, and receive a concrete revise checklist or the BogaDoga Seal.

## Dependencies

- Spec 01 auth and verified author account.
- `@bogadoga/gate` rubric and gate runner.
- `@bogadoga/agents` gate agent and provider registry.

## DB tables

- Use `books`, `book_versions`, `chapters`, and `gate_runs` in `packages/db/src/schema/books.ts`.
- Use `events` for upload and gate milestones.

## Routes/actions

- Add upload and gate screens under `apps/web/src/app/(app)/studio/books`.
- Add `apps/web/src/actions/books.ts` and `apps/web/src/actions/gate.ts`.
- Server actions validate with zod, require the current user, and insert book/version/chapter rows.
- Gate runs call the existing `gateAgent` in `packages/agents/src/agents/gate-agent.ts` or shared package functions.

## Screens

- Manuscript upload form.
- Gate running state.
- Gate result with AI likelihood, predicted quality, live reader score placeholder, composite, rubric caveat, and checklist.
- Seal panel for Pass.

## Agent contracts

- All model review uses `getQualityReviewer()` from `packages/agents/src/providers/registry.ts`.
- Mock provider remains deterministic.

## Edge cases

- Empty manuscript.
- Duplicate book slug.
- Gate provider failure leaves book in `draft` or `revise`, not `published`.
- Revise checklist uses warm copy and chapter references.

## Acceptance criteria

- [ ] Upload creates a book, version, and chapters.
- [ ] Gate creates a `gate_runs` row and updates latest verdict fields.
- [ ] Pass displays the BogaDoga Seal; Revise and Reject never hide scores.
- [ ] Trust-relevant actions call `recordEvent(...)`.
- [ ] No rubric constants are forked outside `packages/gate/src/rubric.ts`.
