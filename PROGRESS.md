# Progress

## Current: M0 - Project Setup

- [x] M0.1: completed - Next.js 14 scaffolded, all deps installed, folder structure created, DB client singleton
  - Gates: ✅ static (`tsc --noEmit` clean) | ✅ contract (n/a) | ✅ integration (no tests yet, `--passWithNoTests`)

## Notes
- Boundary strategy: TypeScript strict mode + Zod schemas + Vitest
- Stack: Next.js 14 App Router, SQLite via Drizzle ORM + better-sqlite3, Tailwind CSS
- Single-user app, no authentication
- Snooze resurface handled at query time (snooze_until <= now)
- Reference tag moves task to done; Waiting tag keeps task in inbox
- Follow-up tasks linked via parent_id forming a lineage tree
- Added `noUncheckedIndexedAccess` + `noImplicitReturns` to tsconfig for extra strictness
- Vitest config uses `fileParallelism: false` so all tests share the same SQLite file safely
- `npm test` uses `--passWithNoTests` so the gate doesn't fail on empty suites
