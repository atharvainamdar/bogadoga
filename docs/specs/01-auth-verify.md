# 01 Auth And Verification

## Purpose

Create the identity foundation: users can sign up, sign in, hold a $1/mo membership state, and reach email or identity verification before trusted interactions.

## Dependencies

- `@bogadoga/core` password helpers and IDs.
- `@bogadoga/db` identity tables.

## DB tables

- Use `users`, `sessions`, `pen_names`, `imprints`, and `imprint_members` in `packages/db/src/schema/identity.ts`.
- Ledger milestones use `events` from `packages/db/src/schema/ops.ts`.

## Routes/actions

- Add auth screens under `apps/web/src/app/(auth)`.
- Add account and verification screens under `apps/web/src/app/(app)/account`.
- Add server actions in `apps/web/src/actions/auth.ts` and `apps/web/src/actions/verification.ts`.
- Use `hashPassword(...)`, `verifyPassword(...)`, and `newId(...)` from `@bogadoga/core`.

## Screens

- Sign up, sign in, sign out.
- Account profile, membership state, verification prompt.
- Pen-name setup with privacy explanation.

## Agent contracts

- Verification adapters must go through `getVerificationProvider()` in `packages/agents/src/providers/registry.ts`.
- No direct Stripe Identity or vendor calls from `apps/web`.

## Edge cases

- Duplicate email.
- Expired sessions.
- Member without verification cannot post trusted suggestions or reviews.
- Pen privacy mode defaults on and legal names are never rendered publicly.

## Acceptance criteria

- [ ] Users can sign up and sign in with hashed passwords.
- [ ] Sessions are stored in `sessions` and scoped to the current user.
- [ ] Membership and verification status are visible in account UI.
- [ ] Verification changes call `recordEvent(...)`.
- [ ] UI works at 375px width.
