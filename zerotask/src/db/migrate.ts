import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import path from 'path'
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import type * as schema from './schema'

export function runMigrations(db: BetterSQLite3Database<typeof schema>): void {
  migrate(db, {
    migrationsFolder: path.join(process.cwd(), 'src/db/migrations'),
  })
}
