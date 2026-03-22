# Changelog

## [Unreleased]

### Added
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
