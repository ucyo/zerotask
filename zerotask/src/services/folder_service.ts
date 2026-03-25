import { eq } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { getDb } from '@/db/client'
import { folders, tasks } from '@/db/schema'
import type { FolderService } from '../../contracts/folder_service'
import type { Folder, CreateFolderInput, UpdateFolderInput } from '../../contracts/folder'

type DbInstance = ReturnType<typeof getDb>
type DbRow      = typeof folders.$inferSelect

// ─── Row converter ────────────────────────────────────────────────────────────

function rowToFolder(row: DbRow): Folder {
  return {
    id:        row.id,
    name:      row.name,
    goal:      row.goal,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  }
}

// ─── Implementation ───────────────────────────────────────────────────────────

export class DrizzleFolderService implements FolderService {
  constructor(private readonly db: DbInstance) {}

  create(input: CreateFolderInput): Folder {
    const id  = randomUUID()
    const now = Date.now()
    this.db.insert(folders).values({
      id,
      name:       input.name,
      goal:       input.goal,
      created_at: now,
      updated_at: now,
    }).run()
    return this.getById(id)!
  }

  getById(id: string): Folder | null {
    const row = this.db.select().from(folders).where(eq(folders.id, id)).get()
    return row ? rowToFolder(row) : null
  }

  list(): Folder[] {
    return this.db
      .select()
      .from(folders)
      .orderBy(folders.name)
      .all()
      .map(rowToFolder)
  }

  update(id: string, input: UpdateFolderInput): Folder {
    if (!this.getById(id)) throw new Error(`Folder not found: ${id}`)
    const set: Partial<typeof folders.$inferInsert> = { updated_at: Date.now() }
    if (input.name !== undefined) set.name = input.name
    if (input.goal !== undefined) set.goal = input.goal
    this.db.update(folders).set(set).where(eq(folders.id, id)).run()
    return this.getById(id)!
  }

  delete(id: string): void {
    // Move all tasks in this folder back to inbox
    this.db.update(tasks)
      .set({ folder_id: null, updated_at: Date.now() })
      .where(eq(tasks.folder_id, id))
      .run()
    this.db.delete(folders).where(eq(folders.id, id)).run()
  }
}

// ─── Factory + singleton ──────────────────────────────────────────────────────

export function createFolderService(db: DbInstance): FolderService {
  return new DrizzleFolderService(db)
}

let _service: FolderService | null = null
export function getFolderService(): FolderService {
  if (!_service) _service = createFolderService(getDb())
  return _service
}
