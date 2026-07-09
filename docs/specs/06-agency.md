# 06 Agency

## Purpose

Give authors an agency dashboard that coordinates launch, ads, email, social, ARC, and royalty-adjacent tasks without hiding costs or ownership boundaries.

## Dependencies

- Specs 01 through 05.
- `@bogadoga/agents` marketing tools.
- `@bogadoga/core` fee and ledger types.

## DB tables

- Use `email_lists`, `subscribers`, `email_sequences`, `social_accounts`, `social_posts`, `arc_teams`, `arc_members`, `ad_campaigns`, `launch_plans`, and `events`.
- Read `books` and `pen_names`.

## Routes/actions

- `apps/web/src/app/(app)/agency`.
- `apps/web/src/actions/agency.ts`.
- Calls route through `packages/agents/src/agents/marketing-agent.ts`.

## Screens

- Agency overview by pen name.
- Launch plan, social queue, email list, ARC team, and ad campaign cards.
- Confirmation modal for billable orchestration.

## Agent contracts

- `emailSequenceAgent`, `socialBatchAgent`, `adsCampaignAgent`, and `launchCalendarAgent`.
- Ad spend accounts must belong to authors; platform spend is forbidden.

## Edge cases

- Missing social account.
- Empty email list.
- Past-due membership blocks billable automation.
- Ad budget is integer cents only.

## Acceptance criteria

- [ ] Agency actions are scoped to the author or imprint member.
- [ ] Billable actions record orchestration events.
- [ ] Ad campaign spend account remains `author`.
- [ ] Generated copy uses warm, genre-aware language.
- [ ] UI remains useful on mobile.
