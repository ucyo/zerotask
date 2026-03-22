# Changelog

## [Unreleased]

### Added
- `.githooks/pre-commit` — warns when code is staged but SPEC.md / PROGRESS.md / CONTRACTS.md are not
- `make install-hooks` — activates `.githooks/` as the git hooks directory
- `make docs-check` — shows whether cornerstone docs have uncommitted changes
- `make check` now includes `docs-check` in the full gate validation

### Changed
- `AGENTS.md` — added mandatory doc-update table and `make docs-check` pointer to workflow rules
- `Makefile` — added `install-hooks`, `docs-check` targets; `check` now runs doc status too
- `PROGRESS.md` — M1 moved to Completed, Current updated to M2; added Zod v4 note and api-helpers note
- `CONTRACTS.md` — corrected Zod version from v3 to v4; added `api-helpers.ts` response contract
- `AGENTS.md` — fixed setup commands (Makefile at workspace root); added `src/lib/` to project structure

### Added
- M1.3: `src/lib/api-helpers.ts` — shared `ok()`, `badRequest()`, `notFound()`, `serverError()` response helpers
- M1.3: `app/api/tasks/route.ts` — `GET /api/tasks?view=` and `POST /api/tasks`
- M1.3: `app/api/tasks/[id]/route.ts` — `GET`, `PATCH`, `DELETE` by ID
- M1.3: `app/api/tasks/[id]/done/route.ts` — `POST` mark done
- M1.3: `app/api/tasks/[id]/tag/route.ts` — `POST` set/clear tag
- M1.3: `app/api/tasks/[id]/snooze/route.ts` — `POST` snooze until date
- M1.3: `app/api/tasks/[id]/followup/route.ts` — `POST` create follow-up linked to parent
- M1.3: `tests/integration/api.test.ts` — 19 API route tests (happy paths + validation errors)
- M1.2: `src/services/task_service.ts` — `DrizzleTaskService` implementing all 9 TaskService methods, factory + singleton exports
- M1.2: `tests/integration/task_service.test.ts` — 27 tests covering every method (create, getById, list, update, markDone, tag, snooze, delete, getTree)
- M1.1: `contracts/task.ts` — extended with `TaskSchema`, `CreateTaskInputSchema`, `UpdateTaskInputSchema`, `TaskTree`
- M1.1: `contracts/task_service.ts` — `TaskService` interface (9 methods)
- M1.1: `contracts/api.ts` — `ApiResponse<T>`, `ApiError`, request body schemas
- M1.1: `tests/integration/task_service.test.ts` — 27 todo stubs, one per TaskService method
- `AGENTS.md` — agent onboarding guide: project overview, setup, workflow rules, structure, pointer to SPEC/CONTRACTS/PROGRESS

### Added
- M0.2: `contracts/task.ts` — `TaskRowSchema` Zod contract for raw DB rows
- M0.2: `src/db/schema.ts` — Drizzle `tasks` table definition
- M0.2: `drizzle.config.ts` — Drizzle Kit config
- M0.2: `src/db/migrations/` — generated SQL migration for `tasks` table
- M0.2: `src/db/migrate.ts` — `runMigrations()` wired into DB client on first boot
- M0.2: `src/db/client.ts` — upgraded to return Drizzle ORM instance, auto-migrates on startup
- M0.2: `tests/integration/db.test.ts` — 4 integration tests: DB creation, table existence, insert/retrieve, schema validation
- `Makefile` — `make test`, `make typecheck`, `make check`, `make dev`, `make build`, `make lint`, `make test-watch`
- `tests/integration/sanity.test.ts` — placeholder tests to verify Vitest setup works
- Dev server now runs on port 8000
- M0.1: Next.js 14 app scaffolded in `zerotask/` with TypeScript strict mode, Tailwind, Drizzle ORM, better-sqlite3, Zod, Vitest
- `zerotask/src/db/client.ts` — singleton SQLite connection with WAL mode and foreign keys
- `zerotask/vitest.config.ts` — Vitest configured for node environment, serial execution, path alias

### Added
- `SPEC.md` — full project specification for ZeroTask (Inbox Zero to-do app)
- `CONTRACTS.md` — boundary contracts: Zod schemas and TypeScript interfaces for Task, TaskService, and API layer
- `PROGRESS.md` — project progress tracker, starting at M0
- `.gitignore` — ignores node_modules, .next, SQLite DB files, .pi workspace
