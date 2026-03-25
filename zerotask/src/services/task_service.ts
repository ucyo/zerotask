import { eq, and, or, isNull, lte, gt, asc, desc, inArray, sql, isNotNull } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { getDb } from '@/db/client'
import { tasks, tags, taskTags } from '@/db/schema'
import type { TaskService } from '../../contracts/task_service'
import type { Task, Tag, TaskTree, CreateTaskInput, UpdateTaskInput } from '../../contracts/task'
import { CreateTaskInputSchema } from '../../contracts/task'

type DbInstance  = ReturnType<typeof getDb>
type DbRow       = typeof tasks.$inferSelect

// ─── Row converter ────────────────────────────────────────────────────────────

function rowToTask(row: DbRow, tagNames: string[]): Task {
  return {
    id:          row.id,
    title:       row.title,
    description: row.description ?? null,
    status:      row.status as 'inbox' | 'done',
    tags:        tagNames,
    dueDate:     row.due_date     !== null ? new Date(row.due_date)     : null,
    snoozeUntil: row.snooze_until !== null ? new Date(row.snooze_until) : null,
    parentId:    row.parent_id    ?? null,
    folderId:    row.folder_id    ?? null,
    createdAt:   new Date(row.created_at),
    updatedAt:   new Date(row.updated_at),
  }
}

// ─── Implementation ───────────────────────────────────────────────────────────

export class DrizzleTaskService implements TaskService {
  constructor(private readonly db: DbInstance) {}

  // Fetch tags for a single task
  private tagsFor(taskId: string): string[] {
    return this.db
      .select({ name: tags.name })
      .from(taskTags)
      .innerJoin(tags, eq(tags.id, taskTags.tag_id))
      .where(eq(taskTags.task_id, taskId))
      .all()
      .map(r => r.name)
  }

  // Fetch tags for multiple tasks — returns a map of taskId → string[]
  private tagsForMany(taskIds: string[]): Map<string, string[]> {
    if (taskIds.length === 0) return new Map()
    const rows = this.db
      .select({ taskId: taskTags.task_id, name: tags.name })
      .from(taskTags)
      .innerJoin(tags, eq(tags.id, taskTags.tag_id))
      .where(inArray(taskTags.task_id, taskIds))
      .all()
    const map = new Map<string, string[]>()
    for (const row of rows) {
      const arr = map.get(row.taskId) ?? []
      arr.push(row.name)
      map.set(row.taskId, arr)
    }
    return map
  }

  create(input: CreateTaskInput): Task {
    CreateTaskInputSchema.parse(input)
    const id  = randomUUID()
    const now = Date.now()

    // Inherit folder_id from parent if not explicitly provided
    let folderId = input.folderId ?? null
    if (!folderId && input.parentId) {
      const parent = this.db.select({ folder_id: tasks.folder_id })
        .from(tasks).where(eq(tasks.id, input.parentId)).get()
      folderId = parent?.folder_id ?? null
    }

    this.db.insert(tasks).values({
      id,
      title:        input.title,
      description:  input.description ?? null,
      status:       'inbox',
      due_date:     input.dueDate?.getTime() ?? null,
      snooze_until: null,
      parent_id:    input.parentId ?? null,
      folder_id:    folderId,
      created_at:   now,
      updated_at:   now,
    }).run()

    return this.getById(id)!
  }

  getById(id: string): Task | null {
    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) return null
    return rowToTask(row, this.tagsFor(id))
  }

  list(view: 'inbox' | 'done' | 'snoozed'): Task[] {
    const now = Date.now()
    let rows: DbRow[]

    if (view === 'inbox') {
      rows = this.db
        .select()
        .from(tasks)
        .where(and(
          eq(tasks.status, 'inbox'),
          isNull(tasks.folder_id),
          or(isNull(tasks.snooze_until), lte(tasks.snooze_until, now))
        ))
        .orderBy(desc(tasks.updated_at))
        .all()
    } else if (view === 'snoozed') {
      rows = this.db
        .select()
        .from(tasks)
        .where(and(
          eq(tasks.status, 'inbox'),
          gt(tasks.snooze_until, now)
        ))
        .orderBy(asc(tasks.snooze_until))
        .all()
    } else {
      rows = this.db
        .select()
        .from(tasks)
        .where(eq(tasks.status, 'done'))
        .orderBy(desc(tasks.updated_at))
        .all()
    }

    const tagsMap = this.tagsForMany(rows.map(r => r.id))
    return rows.map(r => rowToTask(r, tagsMap.get(r.id) ?? []))
  }

  listByFolder(folderId: string): Task[] {
    const now = Date.now()
    const rows = this.db
      .select()
      .from(tasks)
      .where(and(
        eq(tasks.folder_id, folderId),
        or(isNull(tasks.snooze_until), lte(tasks.snooze_until, now))
      ))
      .orderBy(desc(tasks.updated_at))
      .all()
    const tagsMap = this.tagsForMany(rows.map(r => r.id))
    return rows.map(r => rowToTask(r, tagsMap.get(r.id) ?? []))
  }

  move(id: string, folderId: string | null): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)
    this.db.update(tasks)
      .set({ folder_id: folderId, updated_at: Date.now() })
      .where(eq(tasks.id, id))
      .run()
    return this.getById(id)!
  }

  listByTag(name: string): Task[] {
    const tagRow = this.db.select().from(tags).where(eq(tags.name, name)).get()
    if (!tagRow) return []

    const taskIds = this.db
      .select({ taskId: taskTags.task_id })
      .from(taskTags)
      .where(eq(taskTags.tag_id, tagRow.id))
      .all()
      .map(r => r.taskId)

    if (taskIds.length === 0) return []

    const rows = this.db
      .select()
      .from(tasks)
      .where(inArray(tasks.id, taskIds))
      .all()

    const tagsMap = this.tagsForMany(taskIds)
    return rows.map(r => rowToTask(r, tagsMap.get(r.id) ?? []))
  }

  update(id: string, input: UpdateTaskInput): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    const set: Partial<typeof tasks.$inferInsert> = { updated_at: Date.now() }
    if (input.title       !== undefined) set.title       = input.title
    if (input.description !== undefined) set.description = input.description ?? null
    if (input.dueDate     !== undefined) set.due_date    = input.dueDate?.getTime() ?? null

    this.db.update(tasks).set(set).where(eq(tasks.id, id)).run()
    return this.getById(id)!
  }

  markDone(id: string): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)
    this.db.update(tasks).set({ status: 'done', updated_at: Date.now() }).where(eq(tasks.id, id)).run()
    return this.getById(id)!
  }

  addTag(id: string, name: string): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    // Find or create the tag by name
    this.db.insert(tags).values({ id: randomUUID(), name }).onConflictDoNothing().run()
    const tagRow = this.db.select().from(tags).where(eq(tags.name, name)).get()!

    // Link tag to task (ignore duplicate)
    this.db.insert(taskTags).values({ task_id: id, tag_id: tagRow.id }).onConflictDoNothing().run()

    // Bump updated_at on task
    this.db.update(tasks).set({ updated_at: Date.now() }).where(eq(tasks.id, id)).run()

    return this.getById(id)!
  }

  removeTag(id: string, name: string): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    const tagRow = this.db.select().from(tags).where(eq(tags.name, name)).get()
    if (tagRow) {
      this.db.delete(taskTags)
        .where(and(eq(taskTags.task_id, id), eq(taskTags.tag_id, tagRow.id)))
        .run()
    }

    this.db.update(tasks).set({ updated_at: Date.now() }).where(eq(tasks.id, id)).run()
    return this.getById(id)!
  }

  listTags(): Tag[] {
    return this.db
      .select({
        name:  tags.name,
        count: sql<number>`count(${taskTags.task_id})`.as('count'),
      })
      .from(tags)
      .leftJoin(taskTags, eq(tags.id, taskTags.tag_id))
      .groupBy(tags.id)
      .orderBy(desc(sql<number>`count(${taskTags.task_id})`), asc(tags.name))
      .all()
  }

  snooze(id: string, until: Date): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)
    this.db.update(tasks).set({ snooze_until: until.getTime(), updated_at: Date.now() }).where(eq(tasks.id, id)).run()
    return this.getById(id)!
  }

  delete(id: string): void {
    // SQLite FK constraints are off by default — clean up task_tags manually
    this.db.delete(taskTags).where(eq(taskTags.task_id, id)).run()
    this.db.delete(tasks).where(eq(tasks.id, id)).run()
  }

  getTree(id: string): TaskTree {
    const task = this.getById(id)
    if (!task) throw new Error(`Task not found: ${id}`)
    const parent   = task.parentId ? this._ancestors(task.parentId, 0) : null
    const children = this._descendants(task.id, 0)
    return { task, parent, children }
  }

  private _ancestors(id: string, depth: number): TaskTree | null {
    if (depth >= 5) return null
    const task = this.getById(id)
    if (!task) return null
    const parent = task.parentId ? this._ancestors(task.parentId, depth + 1) : null
    return { task, parent, children: [] }
  }

  private _descendants(parentId: string, depth: number): TaskTree[] {
    if (depth >= 5) return []
    const rows = this.db
      .select()
      .from(tasks)
      .where(eq(tasks.parent_id, parentId))
      .all()

    const tagsMap = this.tagsForMany(rows.map(r => r.id))
    return rows
      .map(r => rowToTask(r, tagsMap.get(r.id) ?? []))
      .map(child => ({
        task:     child,
        parent:   null,
        children: this._descendants(child.id, depth + 1),
      }))
  }
}

// ─── Factory + singleton ──────────────────────────────────────────────────────

export function createTaskService(db: DbInstance): TaskService {
  return new DrizzleTaskService(db)
}

let _service: TaskService | null = null
export function getTaskService(): TaskService {
  if (!_service) _service = createTaskService(getDb())
  return _service
}
