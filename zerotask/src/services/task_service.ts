import { eq, and, or, isNull, lte, gt, asc, desc } from 'drizzle-orm'
import { randomUUID } from 'crypto'
import { getDb } from '@/db/client'
import { tasks } from '@/db/schema'
import type { TaskService } from '../../contracts/task_service'
import type { Task, TaskTree, CreateTaskInput, UpdateTaskInput, TaskTag } from '../../contracts/task'
import { CreateTaskInputSchema } from '../../contracts/task'

type DbInstance = ReturnType<typeof getDb>
type DbRow = typeof tasks.$inferSelect

// ─── Row converter ────────────────────────────────────────────────────────────

function rowToTask(row: DbRow): Task {
  return {
    id:          row.id,
    title:       row.title,
    description: row.description ?? null,
    status:      row.status as 'inbox' | 'done',
    tag:         (row.tag ?? null) as TaskTag,
    dueDate:     row.due_date     !== null ? new Date(row.due_date)     : null,
    snoozeUntil: row.snooze_until !== null ? new Date(row.snooze_until) : null,
    parentId:    row.parent_id    ?? null,
    createdAt:   new Date(row.created_at),
    updatedAt:   new Date(row.updated_at),
  }
}

// ─── Implementation ───────────────────────────────────────────────────────────

export class DrizzleTaskService implements TaskService {
  constructor(private readonly db: DbInstance) {}

  create(input: CreateTaskInput): Task {
    CreateTaskInputSchema.parse(input) // runtime validation
    const id  = randomUUID()
    const now = Date.now()

    this.db.insert(tasks).values({
      id,
      title:       input.title,
      description: input.description ?? null,
      status:      'inbox',
      tag:         null,
      due_date:    input.dueDate?.getTime() ?? null,
      snooze_until: null,
      parent_id:   input.parentId ?? null,
      created_at:  now,
      updated_at:  now,
    }).run()

    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) throw new Error('Task creation failed')
    return rowToTask(row)
  }

  getById(id: string): Task | null {
    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    return row ? rowToTask(row) : null
  }

  list(view: 'inbox' | 'done' | 'snoozed'): Task[] {
    const now = Date.now()

    if (view === 'inbox') {
      return this.db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.status, 'inbox'),
            or(isNull(tasks.snooze_until), lte(tasks.snooze_until, now))
          )
        )
        .orderBy(desc(tasks.updated_at))
        .all()
        .map(rowToTask)
    }

    if (view === 'snoozed') {
      return this.db
        .select()
        .from(tasks)
        .where(
          and(
            eq(tasks.status, 'inbox'),
            gt(tasks.snooze_until, now)
          )
        )
        .orderBy(asc(tasks.snooze_until))
        .all()
        .map(rowToTask)
    }

    return this.db
      .select()
      .from(tasks)
      .where(eq(tasks.status, 'done'))
      .orderBy(desc(tasks.updated_at))
      .all()
      .map(rowToTask)
  }

  update(id: string, input: UpdateTaskInput): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    const set: Partial<typeof tasks.$inferInsert> = { updated_at: Date.now() }
    if (input.title       !== undefined) set.title       = input.title
    if (input.description !== undefined) set.description = input.description ?? null
    if (input.dueDate     !== undefined) set.due_date    = input.dueDate?.getTime() ?? null

    this.db.update(tasks).set(set).where(eq(tasks.id, id)).run()

    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) throw new Error(`Task not found after update: ${id}`)
    return rowToTask(row)
  }

  markDone(id: string): Task {
    const task = this.getById(id)
    if (!task) throw new Error(`Task not found: ${id}`)

    const set: Partial<typeof tasks.$inferInsert> = {
      status:     'done',
      updated_at: Date.now(),
    }
    // Clear 'waiting' tag on completion; keep 'reference'
    if (task.tag === 'waiting') set.tag = null

    this.db.update(tasks).set(set).where(eq(tasks.id, id)).run()

    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) throw new Error(`Task not found after update: ${id}`)
    return rowToTask(row)
  }

  tag(id: string, tag: 'waiting' | 'reference' | null): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    const set: Partial<typeof tasks.$inferInsert> = { tag, updated_at: Date.now() }
    // Reference tag also moves the task to done
    if (tag === 'reference') set.status = 'done'

    this.db.update(tasks).set(set).where(eq(tasks.id, id)).run()

    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) throw new Error(`Task not found after update: ${id}`)
    return rowToTask(row)
  }

  snooze(id: string, until: Date): Task {
    if (!this.getById(id)) throw new Error(`Task not found: ${id}`)

    this.db.update(tasks).set({
      snooze_until: until.getTime(),
      updated_at:   Date.now(),
    }).where(eq(tasks.id, id)).run()

    const row = this.db.select().from(tasks).where(eq(tasks.id, id)).get()
    if (!row) throw new Error(`Task not found after update: ${id}`)
    return rowToTask(row)
  }

  delete(id: string): void {
    this.db.delete(tasks).where(eq(tasks.id, id)).run()
  }

  getTree(id: string): TaskTree {
    const task = this.getById(id)
    if (!task) throw new Error(`Task not found: ${id}`)

    const parent   = task.parentId ? this._ancestors(task.parentId, 0) : null
    const children = this._descendants(task.id, 0)

    return { task, parent, children }
  }

  // Walk up the parent chain (max 5 levels)
  private _ancestors(id: string, depth: number): TaskTree | null {
    if (depth >= 5) return null
    const task = this.getById(id)
    if (!task) return null
    const parent = task.parentId ? this._ancestors(task.parentId, depth + 1) : null
    return { task, parent, children: [] }
  }

  // Walk down to children recursively (max 5 levels)
  private _descendants(parentId: string, depth: number): TaskTree[] {
    if (depth >= 5) return []
    return this.db
      .select()
      .from(tasks)
      .where(eq(tasks.parent_id, parentId))
      .all()
      .map(rowToTask)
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
