# 08 Community

## Purpose

Enable trusted reader feedback through suggestions, reviews, clubs, Q&A, and moderation while keeping authors in control of Version Trail resolution.

## Dependencies

- Specs 01 through 07.
- Verification and membership status.
- `@bogadoga/agents` community tools.

## DB tables

- Use `suggestions`, `reviews`, `clubs`, `club_posts`, `qa_threads`, `reading_progress`, `users`, and `events`.
- Suggestions may link to `book_versions`.

## Routes/actions

- `apps/web/src/app/community`.
- `apps/web/src/app/books/[slug]/suggest`.
- `apps/web/src/actions/community.ts`.
- `apps/web/src/actions/reviews.ts`.

## Screens

- Suggestion form with quote and chapter context.
- Review form for verified readers.
- Club room with spoiler controls.
- Author queue for accepting, declining, or discussing suggestions.

## Agent contracts

- `suggestionAgent`, `resolveSuggestionAgent`, `reviewAgent`, and `moderatePostAgent` from `packages/agents/src/agents/community-agent.ts`.
- Moderation events record why content was quarantined or removed.

## Edge cases

- Unverified users can draft but not publish trusted reviews.
- Duplicate review by the same reader is blocked by DB uniqueness.
- Spoiler posts are hidden until reader progress passes the gate.
- Author responses use warm, specific language.

## Acceptance criteria

- [ ] Suggestions and reviews require the right reader state.
- [ ] Club moderation status is enforced in UI.
- [ ] Accepted suggestions can link to a later version.
- [ ] Trust-relevant actions call `recordEvent(...)`.
- [ ] Reader and author views are mobile-first.
