# 07 Reader PWA

## Purpose

Readers can discover sealed books, maintain a shelf, read comfortably on mobile, and save progress across sessions.

## Dependencies

- Specs 01 through 05.
- `@bogadoga/ui` reading and card primitives.
- `@bogadoga/db` community reader tables.

## DB tables

- Use `shelf_items`, `reading_progress`, `reviews`, `follows`, `books`, `book_versions`, `chapters`, `pen_names`, and `events`.

## Routes/actions

- `apps/web/src/app/read`.
- `apps/web/src/app/read/[bookSlug]`.
- `apps/web/src/actions/reader.ts`.
- PWA metadata and manifest live under `apps/web/src/app`.

## Screens

- Reader home with shelf and sealed recommendations.
- Mobile chapter reader with progress controls.
- Follow pen name and save to shelf actions.

## Agent contracts

- No model calls required.
- Recommendations can be deterministic from genres and follows until a provider-backed agent exists.

## Edge cases

- Offline or flaky network keeps last known progress local until sync.
- Unpublished books cannot be opened by non-owners.
- Reader surfaces must show the same trust scores as author surfaces.

## Acceptance criteria

- [ ] Reader can add, update, and remove shelf items.
- [ ] Reading progress is saved in `reading_progress`.
- [ ] Book access respects published status.
- [ ] UI is first-class at 375px.
- [ ] Trust score and seal display match public book page.
