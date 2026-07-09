# 11 Self-Heal And Evals

## Purpose

Add operational safeguards: job retries, circuit breakers, incidents, COGS guards, and gate evals that protect trust and cost discipline.

## Dependencies

- Specs 01 through 10.
- `@bogadoga/db` jobs and ops schema.
- `@bogadoga/gate` eval harness.

## DB tables

- Use `jobs`, `circuits`, `incidents`, `cogs_counters`, `gate_runs`, and `events`.

## Routes/actions

- Worker loop in `apps/web/src/worker/index.ts`.
- Operator screens under `apps/web/src/app/(app)/ops`.
- Server actions in `apps/web/src/actions/ops.ts`.
- Gate evals live in `packages/gate/evals`.

## Screens

- Jobs queue with retry/dead state.
- Circuit breaker dashboard.
- Incident list with resolution notes.
- COGS counter and pause state.

## Agent contracts

- Worker executes registered agents from `AGENT_REGISTRY`.
- Dead jobs and circuit changes write events and incidents.
- Evals must run before any rubric change proposal.

## Edge cases

- Repeated provider failure opens circuit and stops non-essential jobs.
- COGS budget exceeded pauses image/social/email work but not trust-critical gate work.
- Manual retry is permissioned to operators.

## Acceptance criteria

- [ ] Job retry and backoff work.
- [ ] Circuit breaker state is persisted per job type.
- [ ] Incidents are created for dead jobs and open circuits.
- [ ] COGS guard pauses non-essential jobs.
- [ ] Gate eval command exists and must pass before rubric changes.
