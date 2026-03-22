# Progress

## Completed: M0 - Project Setup

- [x] M0.1: completed - Next.js 14 scaffolded, all deps installed, folder structure created, DB client singleton
  - Gates: ✅ static | ✅ contract (n/a) | ✅ integration (no tests yet)
- [x] M0.2: completed - Drizzle schema, migrations generated, DB client upgraded, integration tests
  - Gates: ✅ static (`tsc --noEmit` clean) | ✅ contract (TaskRowSchema validates) | ✅ integration (6/6 pass)

## Current: M1 - Database & Core API

- [x] M1.1: completed - TaskService interface, full Task/Input schemas, API body schemas, 27 test stubs
  - Gates: ✅ static | ✅ contract | ✅ integration (6 pass, 27 todo)
- [x] M1.2: completed - DrizzleTaskService implementation, all 27 stubs replaced with passing tests
  - Gates: ✅ static | ✅ contract | ✅ integration (33/33 pass)
- [x] M1.3: completed - all 7 API route handlers, 19 API integration tests
  - Gates: ✅ static | ✅ contract | ✅ integration (52/52 pass)
  - Deviation: `NextRequest` → `Request` in handlers (no Next.js-specific features used)

## Notes
- Boundary strategy: TypeScript strict mode + Zod schemas + Vitest
- Stack: Next.js 14 App Router, SQLite via Drizzle ORM + better-sqlite3, Tailwind CSS
- Single-user app, no authentication
- Snooze resurface handled at query time (snooze_until <= now)
- Reference tag moves task to done; Waiting tag keeps task in inbox
- Follow-up tasks linked via parent_id forming a lineage tree
- Tests use `DATABASE_PATH=zerotask-test.db` (set in vitest.config.ts) — never touches zerotask.db
- `drizzle-kit generate` produced `src/db/migrations/0000_conscious_payback.sql`
- DB client singleton uses `ReturnType<typeof drizzle<typeof schema>>` to avoid explicit type import
