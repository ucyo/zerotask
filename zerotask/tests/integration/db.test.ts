import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import fs from 'fs'
import path from 'path'
import { eq } from 'drizzle-orm'

const TEST_DB_PATH = process.env['DATABASE_PATH']!

describe('Database — setup and basic operations', () => {
  beforeAll(() => {
    // Start clean — remove leftover test DB from any previous run
    for (const ext of ['', '-shm', '-wal']) {
      const f = TEST_DB_PATH + ext
      if (fs.existsSync(f)) fs.unlinkSync(f)
    }
  })

  afterAll(() => {
    // Clean up test DB after the suite
    for (const ext of ['', '-shm', '-wal']) {
      const f = TEST_DB_PATH + ext
      if (fs.existsSync(f)) fs.unlinkSync(f)
    }
  })

  it('creates the database file on first connection', async () => {
    const { getDb } = await import('@/db/client')
    getDb()
    expect(fs.existsSync(TEST_DB_PATH)).toBe(true)
  })

  it('creates the tasks table via migrations', async () => {
    const { getDb } = await import('@/db/client')
    const { tasks } = await import('@/db/schema')
    const db = getDb()
    // Will throw if the table doesn't exist
    const rows = db.select().from(tasks).all()
    expect(Array.isArray(rows)).toBe(true)
    expect(rows).toHaveLength(0)
  })

  it('inserts and retrieves a task row', async () => {
    const { getDb } = await import('@/db/client')
    const { tasks } = await import('@/db/schema')
    const { TaskRowSchema } = await import('../../contracts/task')
    const db = getDb()

    const now = Date.now()
    const testRow = {
      id: '123e4567-e89b-12d3-a456-426614174000',
      title: 'Buy oat milk',
      description: null,
      status: 'inbox' as const,
      tag: null,
      due_date: null,
      snooze_until: null,
      parent_id: null,
      created_at: now,
      updated_at: now,
    }

    db.insert(tasks).values(testRow).run()

    const retrieved = db
      .select()
      .from(tasks)
      .where(eq(tasks.id, testRow.id))
      .get()

    expect(retrieved).toBeDefined()

    // Validate the retrieved row against our Zod contract
    const parsed = TaskRowSchema.parse(retrieved)
    expect(parsed.title).toBe('Buy oat milk')
    expect(parsed.status).toBe('inbox')
    expect(parsed.tag).toBeNull()
    expect(parsed.parent_id).toBeNull()
  })

  it('enforces the TaskRow Zod schema — rejects invalid data', async () => {
    const { TaskRowSchema } = await import('../../contracts/task')
    expect(() =>
      TaskRowSchema.parse({ id: 'not-a-uuid', title: '' })
    ).toThrow()
  })
})
