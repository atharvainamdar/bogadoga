# 10 Imprint, Royalties, And BYOK

## Purpose

Support collaborative imprints, royalty tracking, and bring-your-own-key providers without weakening privacy, fee clarity, or rights export.

## Dependencies

- Specs 01 through 09.
- `@bogadoga/core` money and ID conventions.
- Provider registry in `@bogadoga/agents`.

## DB tables

- Use `imprints`, `imprint_members`, `byok_keys`, `royalty_entries`, `pen_names`, `books`, and `events`.

## Routes/actions

- `apps/web/src/app/(app)/imprints`.
- `apps/web/src/app/(app)/royalties`.
- `apps/web/src/app/(app)/settings/byok`.
- `apps/web/src/actions/imprints.ts`, `royalties.ts`, and `byok.ts`.

## Screens

- Imprint members with roles.
- Royalty ledger by pen name, book, source, period, units, and cents.
- BYOK settings with provider, label, created date, and revoke action.

## Agent contracts

- BYOK keys can be passed only into `getTextProvider(...)` or future provider registry hooks.
- App code never imports vendor clients directly.

## Edge cases

- Only imprint owners manage members.
- Money is integer cents; no floats.
- BYOK secrets are never rendered after creation.
- Royalty imports are additive and auditable.

## Acceptance criteria

- [ ] Imprint role checks gate all collaborative actions.
- [ ] Royalty entries use cents and month strings.
- [ ] BYOK routes through provider registry only.
- [ ] Secret values are obfuscated at rest and hidden in UI.
- [ ] Ledger events record key trust and billing changes.
