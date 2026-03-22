# ZeroTask - Boundary Contracts

> This file defines all module boundary interfaces and data schemas.
> Implementation code in `src/` must conform to these contracts.
> Integration tests in `tests/integration/` validate conformance.

## Language & Tooling

| Aspect | Choice |
|---|---|
| **Language** | TypeScript 5, strict mode |
| **Interface enforcement** | TypeScript `interface` + strict mode (`noImplicitAny`, `strictNullChecks`) |
| **Data validation** | Zod v4 (v4.3.6 installed — API compatible with v3 for all used features) |
| **Test framework** | Vitest |
| **Static checker** | `tsc --noEmit` |

---

## Module Boundaries

### Task Data Schemas

**File:** `contracts/task.ts`

**Zod schemas:**
```typescript
import { z } from 'zod'

export const TaskStatusSchema = z.enum(['inbox', 'done'])
export type TaskStatus = z.infer<typeof TaskStatusSchema>

export const TaskTagSchema = z.enum(['waiting', 'reference']).nullable()
export type TaskTag = z.infer<typeof TaskTagSchema>

// Raw DB row shape (snake_case, timestamps as unix ms integers)
export const TaskRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  tag: TaskTagSchema,
  due_date: z.number().int().nullable(),       // unix ms
  snooze_until: z.number().int().nullable(),   // unix ms
  parent_id: z.string().uuid().nullable(),
  created_at: z.number().int(),                // unix ms
  updated_at: z.number().int(),                // unix ms
})
export type TaskRow = z.infer<typeof TaskRowSchema>

// App-level Task (camelCase, dates as Date objects)
export const TaskSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  tag: TaskTagSchema,
  dueDate: z.date().nullable(),
  snoozeUntil: z.date().nullable(),
  parentId: z.string().uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Task = z.infer<typeof TaskSchema>

// Input schemas
export const CreateTaskInputSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  dueDate: z.date().optional(),
  parentId: z.string().uuid().optional(),
})
export type CreateTaskInput = z.infer<typeof CreateTaskInputSchema>

export const UpdateTaskInputSchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(5000).nullable().optional(),
  dueDate: z.date().nullable().optional(),
})
export type UpdateTaskInput = z.infer<typeof UpdateTaskInputSchema>

// Lineage tree
export type TaskTree = {
  task: Task
  parent: TaskTree | null
  children: TaskTree[]
}
```

---

### Task Service Interface

**File:** `contracts/task_service.ts`

```typescript
import type { Task, TaskTree, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox */
  create(input: CreateTaskInput): Task

  /** Get a single task by ID. Returns null if not found. */
  getById(id: string): Task | null

  /**
   * List tasks by view.
   * - inbox: status='inbox' AND (snooze_until IS NULL OR snooze_until <= now)
   * - done: status='done'
   */
  list(view: 'inbox' | 'done' | 'snoozed'): Task[]

  /** Update title, description, or due date */
  update(id: string, input: UpdateTaskInput): Task

  /** Mark a task as done. Clears 'waiting' tag if set. */
  markDone(id: string): Task

  /**
   * Set or clear a tag.
   * - 'waiting': stays in inbox
   * - 'reference': moves task to done
   * - null: clears tag
   */
  tag(id: string, tag: 'waiting' | 'reference' | null): Task

  /** Snooze a task until the given date. Task disappears from inbox until then. */
  snooze(id: string, until: Date): Task

  /** Delete a task permanently */
  delete(id: string): void

  /**
   * Get the full lineage tree for a task.
   * Walks parent_id up for ancestors and recursively fetches children.
   * Max depth: 5 levels.
   */
  getTree(id: string): TaskTree
}
```

---

### API Response Schemas

**File:** `contracts/api.ts`

```typescript
import { z } from 'zod'

export const ApiErrorSchema = z.object({
  error: z.string(),
  details: z.unknown().optional(),
})
export type ApiError = z.infer<typeof ApiErrorSchema>

// Generic success wrapper — T is the payload shape
// Used as: ApiResponse<Task>, ApiResponse<Task[]>, etc.
export type ApiResponse<T> = {
  data: T
}

// Request body schemas for API routes

export const CreateTaskBodySchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  dueDate: z.string().datetime().optional(),  // ISO 8601
  parentId: z.string().uuid().optional(),
})
export type CreateTaskBody = z.infer<typeof CreateTaskBodySchema>

export const UpdateTaskBodySchema = z.object({
  title: z.string().min(1).max(500).optional(),
  description: z.string().max(5000).nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
})
export type UpdateTaskBody = z.infer<typeof UpdateTaskBodySchema>

export const TagTaskBodySchema = z.object({
  tag: z.enum(['waiting', 'reference']).nullable(),
})
export type TagTaskBody = z.infer<typeof TagTaskBodySchema>

export const SnoozeTaskBodySchema = z.object({
  until: z.string().datetime(),  // ISO 8601
})
export type SnoozeTaskBody = z.infer<typeof SnoozeTaskBodySchema>
```

---

### API Response Helpers

**File:** `src/lib/api-helpers.ts`

Shared utilities used by all route handlers. Not a Zod schema boundary, but a consistent response-shaping contract:

```typescript
ok(data, status?)      // 200 { data: T }
badRequest(details)    // 400 { error: 'Validation failed', details }
notFound(message)      // 404 { error: message }
serverError(message?)  // 500 { error: message }
```

---

## Three-Gate Checklist

Before presenting any sub-milestone for review, all three gates must pass:

- [ ] **Static check:** `tsc --noEmit` exits with 0 errors
- [ ] **Contract check:** All Zod schemas parse correctly (verified in integration tests)
- [ ] **Integration test:** `vitest run` — all boundary tests pass
