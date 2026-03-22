import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import path from 'path'
import * as schema from './schema'
import { runMigrations } from './migrate'

const DB_PATH =
  process.env['DATABASE_PATH'] ?? path.join(process.cwd(), 'zerotask.db')

type DbInstance = ReturnType<typeof drizzle<typeof schema>>

let _db: DbInstance | null = null

export function getDb(): DbInstance {
  if (!_db) {
    const sqlite = new Database(DB_PATH)
    sqlite.pragma('journal_mode = WAL')
    sqlite.pragma('foreign_keys = ON')
    _db = drizzle(sqlite, { schema })
    runMigrations(_db)
  }
  return _db
}
