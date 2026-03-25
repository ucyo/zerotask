# ZeroTask - Boundary Contracts

> This file defines all module boundary interfaces and data schemas.
> Implementation code in `src/` must conform to these contracts.
> Integration tests in `tests/integration/` validate conformance.
>
> **Keep this file in sync with the actual `contracts/` TypeScript files.**
> The TypeScript files are the authoritative source; this doc mirrors them.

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

```typescript
import { z } from 'zod'

export const TaskStatusSchema = z.enum(['inbox', 'done'])
export type TaskStatus = z.infer<typeof TaskStatusSchema>

// Tag as returned by GET /api/tags
export const TagSchema = z.object({
  name:  z.string().min(1).max(100),
  count: z.number().int().nonnegative(),
})
export type Tag = z.infer<typeof TagSchema>

// Raw DB row shape (snake_case, timestamps as unix ms integers)
// Note: tags are NOT included in TaskRow — they are joined separately and
// added as string[] when constructing the app-level Task.
export const TaskRowSchema = z.object({
  id:           z.string().uuid(),
  title:        z.string().min(1).max(500),
  description:  z.string().nullable(),
  status:       TaskStatusSchema,
  due_date:     z.number().int().nullable(),      // unix ms
  snooze_until: z.number().int().nullable(),      // unix ms
  parent_id:    z.string().uuid().nullable(),
  folder_id:    z.string().uuid().nullable(),
  created_at:   z.number().int(),                 // unix ms
  updated_at:   z.number().int(),                 // unix ms
})
export type TaskRow = z.infer<typeof TaskRowSchema>

// App-level Task (camelCase, dates as Date objects)
export const TaskSchema = z.object({
  id:           z.string().uuid(),
  title:        z.string().min(1).max(500),
  description:  z.string().nullable(),
  status:       TaskStatusSchema,
  tags:         z.array(z.string()),              // user-defined tags, may be empty
  dueDate:      z.date().nullable(),
  snoozeUntil:  z.date().nullable(),
  parentId:     z.string().uuid().nullable(),
  folderId:     z.string().uuid().nullable(),
  createdAt:    z.date(),
  updatedAt:    z.date(),
})
export type Task = z.infer<typeof TaskSchema>

// Input schemas
export const CreateTaskInputSchema = z.object({
  title:       z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  dueDate:     z.date().optional(),
  parentId:    z.string().uuid().optional(),
  folderId:    z.string().uuid().optional(),
})
export type CreateTaskInput = z.infer<typeof CreateTaskInputSchema>

export const UpdateTaskInputSchema = z.object({
  title:       z.string().min(1).max(500).optional(),
  description: z.string().max(5000).nullable().optional(),
  dueDate:     z.date().nullable().optional(),
})
export type UpdateTaskInput = z.infer<typeof UpdateTaskInputSchema>

// Lineage tree
export type TaskTree = {
  task:     Task
  parent:   TaskTree | null
  children: TaskTree[]
}

// Next view
import type { Folder } from './folder'
export type NextTask = {
  task:   Task
  folder: Folder
  depth:  number    // distance from branch root (0 = root-level task)
}
```

---

### Folder Data Schemas

**File:** `contracts/folder.ts`

```typescript
import { z } from 'zod'

export const FolderRowSchema = z.object({
  id:         z.string().uuid(),
  name:       z.string().min(1).max(200),
  goal:       z.string().min(1).max(1000),
  created_at: z.number().int(),  // unix ms
  updated_at: z.number().int(),  // unix ms
})
export type FolderRow = z.infer<typeof FolderRowSchema>

export const FolderSchema = z.object({
  id:        z.string().uuid(),
  name:      z.string().min(1).max(200),
  goal:      z.string().min(1).max(1000),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Folder = z.infer<typeof FolderSchema>

export const CreateFolderInputSchema = z.object({
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(1000),
})
export type CreateFolderInput = z.infer<typeof CreateFolderInputSchema>

export const UpdateFolderInputSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  goal: z.string().min(1).max(1000).optional(),
})
export type UpdateFolderInput = z.infer<typeof UpdateFolderInputSchema>
```

---

### Folder Service Interface

**File:** `contracts/folder_service.ts`

```typescript
import type { Folder, CreateFolderInput, UpdateFolderInput } from './folder'

export interface FolderService {
  /** Create a new folder. */
  create(input: CreateFolderInput): Folder

  /** Get a single folder by ID. Returns null if not found. */
  getById(id: string): Folder | null

  /** List all folders ordered by name ascending. */
  list(): Folder[]

  /** Update folder name and/or goal. */
  update(id: string, input: UpdateFolderInput): Folder

  /**
   * Delete a folder by ID.
   * All tasks in the folder have their folder_id set to null (moved back to inbox).
   */
  delete(id: string): void
}
```

---

### Task Service Interface

**File:** `contracts/task_service.ts`

```typescript
import type { Task, Tag, TaskTree, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox (or in a folder if folderId provided).
   *  If parentId is set and folderId is not, inherits folderId from parent. */
  create(input: CreateTaskInput): Task

  /** Get a single task by ID. Returns null if not found. */
  getById(id: string): Task | null

  /**
   * List tasks by view.
   * - inbox:   status='inbox' AND folder_id IS NULL
   *            AND (snooze_until IS NULL OR snooze_until <= now)
   *            ordered by updated_at DESC
   * - done:    status='done', ordered by updated_at DESC
   * - snoozed: status='inbox' AND snooze_until > now, ordered by snooze_until ASC
   */
  list(view: 'inbox' | 'done' | 'snoozed'): Task[]

  /** List all tasks (any status) that have the given tag. */
  listByTag(name: string): Task[]

  /**
   * List tasks in a folder that are not snoozed (snooze_until IS NULL OR <= now).
   * Ordered by updated_at DESC.
   */
  listByFolder(folderId: string): Task[]

  /** Move a task to a folder (or back to inbox if folderId is null). */
  move(id: string, folderId: string | null): Task

  /** Update title, description, or due date. */
  update(id: string, input: UpdateTaskInput): Task

  /** Mark a task as done. */
  markDone(id: string): Task

  /**
   * Add a tag to a task by name. Creates the tag if it does not exist.
   * Returns the updated task with the full tags list.
   */
  addTag(id: string, name: string): Task

  /**
   * Remove a tag from a task. No-op if the task does not have that tag.
   * Returns the updated task with the full tags list.
   */
  removeTag(id: string, name: string): Task

  /**
   * List all tags with their task counts.
   * Ordered by count descending, then name ascending.
   */
  listTags(): Tag[]

  /**
   * Snooze a task until the given date.
   * Task disappears from inbox list until snooze_until <= now.
   */
  snooze(id: string, until: Date): Task

  /** Permanently delete a task. */
  delete(id: string): void

  /**
   * Get the full lineage tree for a task.
   * Walks parent_id upward for ancestors and recursively fetches children.
   * Capped at 5 levels deep in each direction.
   */
  getTree(id: string): TaskTree

  /**
   * Return the "next" undone task per branch across all folders.
   * Algorithm per folder: build task forest from parent_id relationships;
   * walk each branch depth-first — if the current task is undone, it is the
   * next task for that branch (stop); if done, recurse into children.
   * Snoozed and inbox tasks are excluded. Fully-done branches produce no result.
   * Ordered by folder name ASC, then depth ASC.
   */
  listNext(): NextTask[]
}
```

---

### API Response Schemas

**File:** `contracts/api.ts`

```typescript
import { z } from 'zod'

export type ApiResponse<T> = { data: T }

export const ApiErrorSchema = z.object({
  error:   z.string(),
  details: z.unknown().optional(),
})
export type ApiError = z.infer<typeof ApiErrorSchema>

export const CreateTaskBodySchema = z.object({
  title:       z.string().min(1).max(500),
  description: z.string().max(5000).optional(),
  dueDate:     z.string().datetime().optional(), // ISO 8601
  parentId:    z.string().uuid().optional(),
})
export type CreateTaskBody = z.infer<typeof CreateTaskBodySchema>

export const UpdateTaskBodySchema = z.object({
  title:       z.string().min(1).max(500).optional(),
  description: z.string().max(5000).nullable().optional(),
  dueDate:     z.string().datetime().nullable().optional(),
})
export type UpdateTaskBody = z.infer<typeof UpdateTaskBodySchema>

export const AddTagBodySchema = z.object({
  name: z.string().min(1).max(100),
})
export type AddTagBody = z.infer<typeof AddTagBodySchema>

export const RemoveTagBodySchema = z.object({
  name: z.string().min(1).max(100),
})
export type RemoveTagBody = z.infer<typeof RemoveTagBodySchema>

export const SnoozeTaskBodySchema = z.object({
  until: z.string().datetime(), // ISO 8601
})
export type SnoozeTaskBody = z.infer<typeof SnoozeTaskBodySchema>

export const CreateFolderBodySchema = z.object({
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(1000),
})
export type CreateFolderBody = z.infer<typeof CreateFolderBodySchema>

export const UpdateFolderBodySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  goal: z.string().min(1).max(1000).optional(),
})
export type UpdateFolderBody = z.infer<typeof UpdateFolderBodySchema>

export const MoveTaskBodySchema = z.object({
  folderId: z.string().uuid().nullable(),
})
export type MoveTaskBody = z.infer<typeof MoveTaskBodySchema>
```

---

### API Response Helpers

**File:** `src/lib/api-helpers.ts`

```typescript
ok(data, status?)      // { data: T }  — status defaults to 200
badRequest(details)    // 400 { error: 'Validation failed', details }
notFound(message)      // 404 { error: message }
serverError(message?)  // 500 { error: message }
```

#### DELETE idempotency note

`DELETE /api/tasks/:id` returns `ok(null)` whether or not the task existed. This is intentional — idempotent by design, no information disclosure.

---

## API Routes

| Method | Path | Body schema | Success | Error |
|---|---|---|---|---|
| `GET` | `/api/tasks?view=inbox\|done\|snoozed` | — | 200 `Task[]` | 500 |
| `GET` | `/api/tasks?tag=<name>` | — | 200 `Task[]` | 500 |
| `GET` | `/api/tasks?folderId=<id>` | — | 200 `Task[]` | 500 |
| `POST` | `/api/tasks` | `CreateTaskBodySchema` | 201 `Task` | 400, 500 |
| `GET` | `/api/tasks/:id` | — | 200 `Task` | 404, 500 |
| `PATCH` | `/api/tasks/:id` | `UpdateTaskBodySchema` | 200 `Task` | 400, 404, 500 |
| `DELETE` | `/api/tasks/:id` | — | 200 `null` | 500 |
| `POST` | `/api/tasks/:id/done` | — | 200 `Task` | 404, 500 |
| `POST` | `/api/tasks/:id/tags` | `AddTagBodySchema` | 200 `Task` | 400, 404, 500 |
| `DELETE` | `/api/tasks/:id/tags` | `RemoveTagBodySchema` | 200 `Task` | 400, 404, 500 |
| `POST` | `/api/tasks/:id/snooze` | `SnoozeTaskBodySchema` | 200 `Task` | 400, 404, 500 |
| `POST` | `/api/tasks/:id/followup` | `CreateTaskBodySchema` | 201 `Task` | 400, 404, 500 |
| `POST` | `/api/tasks/:id/move` | `MoveTaskBodySchema` | 200 `Task` | 400, 404, 500 |
| `GET` | `/api/tasks/:id/tree` | — | 200 `TaskTree` | 404, 500 |
| `GET` | `/api/tags` | — | 200 `Tag[]` | 500 |
| `GET` | `/api/folders` | — | 200 `Folder[]` | 500 |
| `POST` | `/api/folders` | `CreateFolderBodySchema` | 201 `Folder` | 400, 500 |
| `GET` | `/api/folders/:id` | — | 200 `Folder` | 404, 500 |
| `PATCH` | `/api/folders/:id` | `UpdateFolderBodySchema` | 200 `Folder` | 400, 404, 500 |
| `DELETE` | `/api/folders/:id` | — | 200 `null` | 500 |
| `GET` | `/api/tasks/next` | — | 200 `NextTask[]` | 500 |

---

## Three-Gate Checklist

Before presenting any sub-milestone for review, all three gates must pass:

- [ ] **Static check:** `tsc --noEmit` exits with 0 errors
- [ ] **Contract check:** All Zod schemas parse correctly (verified in integration tests)
- [ ] **Integration test:** `vitest run` — all boundary tests pass
