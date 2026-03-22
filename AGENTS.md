# ZeroTask — Agent Guide

## What this project is

ZeroTask is a personal to-do web application built on the Inbox Zero email methodology.
Tasks land in an inbox, get processed (done, tagged, or snoozed), and move to a done folder.
The UI looks and feels like an email client — two-panel layout, keyboard shortcuts, inbox
count badge, and task threading via lineage trees.

## Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript 5, strict mode |
| Database | SQLite via Drizzle ORM + better-sqlite3 |
| Styling | Tailwind CSS |
| Validation | Zod |
| Tests | Vitest |

The app lives in `zerotask/`. All commands below are run from there unless stated otherwise.

## Setup

```bash
# All make commands are run from the workspace root (where the Makefile lives)
npm install --prefix zerotask   # install dependencies
make dev           # start dev server on http://localhost:8000
make test          # run all tests
make typecheck     # TypeScript strict check
make check         # typecheck + tests (full gate validation)
```

The SQLite database file (`zerotask.db`) is created automatically on first boot.
Tests use a separate `zerotask-test.db` file (set via `DATABASE_PATH` env var in `vitest.config.ts`).

## Before doing any work — read these files

Always read all three files completely before starting or resuming work:

1. **`SPEC.md`** — full project specification, milestones, sub-milestones, and task checklists
2. **`CONTRACTS.md`** — boundary interfaces, Zod schemas, and integration test requirements
3. **`PROGRESS.md`** — what has been completed, current sub-milestone, notes and decisions

These three files are the source of truth. The spec may have been updated since the last
session. Do not rely on memory.

## Workflow rules

- Work through **one sub-milestone at a time** (M0.1, M0.2, M1.1, …)
- Each sub-milestone ends with a `<!-- ⛔ STOP -->` marker in `SPEC.md` — stop there
- After completing a sub-milestone, **present a review** and **wait for user approval** before committing
- Only commit after the user has approved the sub-milestone

### Three-gate validation (must pass before every review)
1. `make typecheck` — zero TypeScript errors
2. Contract check — Zod schemas parse correctly (verified in tests)
3. `make test` — all integration tests pass

### Mandatory doc updates before every commit
These four files must reflect the current state at every commit. The pre-commit hook
in `.githooks/pre-commit` will warn if they are missing from the staged files.
Run `make docs-check` to see their status at any time.

| File | What to update |
|---|---|
| `SPEC.md` | Mark completed tasks `[x]` |
| `PROGRESS.md` | Mark sub-milestone done, record gate results, move Current pointer |
| `CONTRACTS.md` | Update if any boundary interface or Zod schema changed |
| `CHANGELOG.md` | Add entry under `[Unreleased]` describing what was added/changed |

Run `make docs-check` to see which files have uncommitted changes. If a file shows ✅
it is already committed and up to date — no action needed. If it shows ⚠️ it has
pending changes that should be reviewed before committing.

> If you are unsure whether CONTRACTS.md needs updating, ask: "Did I add, remove, or
> change any function signature, data schema, or API response shape?" If yes — update it.

## Project structure

```
AGENTS.md           ← this file
SPEC.md             ← specification and milestone checklists
CONTRACTS.md        ← boundary interfaces and Zod schemas
PROGRESS.md         ← progress tracker and notes
CHANGELOG.md        ← changelog
Makefile            ← make test / typecheck / check / dev / build
zerotask/
  contracts/        ← Zod schemas and TypeScript interfaces (boundary layer)
  src/
    app/            ← Next.js App Router pages and API routes
      api/tasks/    ← REST endpoints (GET/POST tasks, done, tag, snooze, followup)
    components/     ← React components
    hooks/          ← React hooks
    lib/            ← Shared utilities (api-helpers.ts)
    services/       ← Business logic (implements contracts/)
    db/             ← Drizzle schema, client, migrations
  tests/
    integration/    ← Integration tests (exercise module boundaries)
```

## Current state

See `PROGRESS.md` for the exact current sub-milestone and what has been completed.
