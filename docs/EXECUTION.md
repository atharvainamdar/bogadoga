# Execution Playbook

This repo is built by AI executors in waves. Pick the next unblocked spec in `docs/specs`, read it fully, inspect the current code, and implement exactly the acceptance criteria. If the spec is wrong or incomplete, update that spec in the same change and explain why in the commit message.

## Picking Work

1. Start with the lowest-numbered spec whose dependencies are done.
2. Confirm package paths and existing APIs before editing.
3. Keep changes scoped to the spec; do not bundle unrelated refactors.
4. Preserve BogaDoga's trust invariants: no publish without Pass, no hidden score weakening, no missing ledger event, no content lock-in.

## Definition Of Done

Run these from the repository root on Windows:

```bash
npx pnpm@9 typecheck
npx pnpm@9 lint
npx pnpm@9 test
npx pnpm@9 db:seed
```

Also confirm the spec checklist is satisfied and the seeded demo flow still works: upload -> gate -> seal -> launch -> read -> suggest -> version trail.

## Never Touch Without Human Approval

- `packages/gate/src/rubric.ts` weights or thresholds.
- Ledger immutability; never update or delete rows from `events`.
- `packages/core/src/fees.ts` fee values.
- Verification requirements for trusted interactions.
- The Pass requirement for publishing in `packages/core/src/guards.ts`.

## Wave Order

1. `01-auth-verify.md`
2. `02-gate-upload.md`
3. `03-home-billing-book.md`
4. `04-publisher-pack.md`
5. `05-sites-version-stores.md`
6. `06-agency.md`
7. `07-reader-pwa.md`
8. `08-community.md`
9. `09-universe-course.md`
10. `10-imprint-royalties-byok.md`
11. `11-self-heal-evals.md`
12. `12-ops-mcp.md`

## Windows Notes

- Use `npx pnpm@9 <cmd>`; do not assume global `pnpm`.
- Cursor sandbox helper is unsupported here, so shell commands may need unsandboxed execution.
- Local SQLite data lives at `packages/db/data/bogadoga.db`; Docker is not required.
- Keep app SQL portable through Drizzle APIs. Raw SQLite SQL is acceptable only for local schema/bootstrap scripts.
