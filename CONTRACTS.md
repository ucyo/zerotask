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

// Tag as returned by GET /api/tags
export const TagSchema = z.object({
  name: z.string().min(1).max(100),
  count: z.number().int().nonnegative(),
})
export type Tag = z.infer<typeof TagSchema>

// Raw DB row shape (snake_case, timestamps as unix ms integers)
// Note: tags are NOT included in TaskRow — they are joined separately and
// added as string[] when constructing the app-level Task.
export const TaskRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  folder_id: z.string().uuid().nullable(),     // null = inbox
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
  tags: z.array(z.string()),                   // user-defined tags, may be empty
  folderId: z.string().uuid().nullable(),      // null = inbox
  dueDate: z.date().nullable(),
  snoozeUntil: z.date().nullable(),
  parentId: z.string().uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Task = z.infer<typeof TaskSchema>

// Next view item — one per branch across all folders
export type NextTask = {
  task: Task
  folder: Folder        // defined below in folder schemas
  depth: number         // distance from branch root (0 = root task itself)
}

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
import type { Task, Tag, TaskTree, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox */
  create(input: CreateTaskInput): Task

  /** Get a single task by ID. Returns null if not found. */
  getById(id: string): Task | null

  /**
   * List tasks by view.
   * - inbox: status='inbox' AND (snooze_until IS NULL OR snooze_until <= now)
   * - done: status='done'
   * - snoozed: snooze_until > now, ordered by snooze_until ASC
   */
  list(view: 'inbox' | 'done' | 'snoozed'): Task[]

  /** List all tasks (any status) that have the given tag. */
  listByTag(name: string): Task[]

  /** Update title, description, or due date */
  update(id: string, input: UpdateTaskInput): Task

  /** Mark a task as done. */
  markDone(id: string): Task

  /**
   * Add a tag to a task by name. Creates the tag if it does not exist.
   * Returns the updated task with full tags list.
   */
  addTag(id: string, name: string): Task

  /**
   * Remove a tag from a task. No-op if the task does not have the tag.
   * Returns the updated task with full tags list.
   */
  removeTag(id: string, name: string): Task

  /**
   * List all tags with their task counts (number of tasks bearing that tag).
   * Ordered by count descending, then name ascending.
   */
  listTags(): Tag[]

  /**
   * List all tasks belonging to the given folder.
   * Returns tasks of any status within that folder.
   */
  listByFolder(folderId: string): Task[]

  /**
   * Move a task to a folder (folderId) or back to inbox (null).
   * Returns the updated task.
   */
  move(id: string, folderId: string | null): Task

  /**
   * Return the next undone task per branch across all folders.
   * A branch's next task is the shallowest undone task (closest to the root).
   * Excludes inbox tasks (tasks with no folder_id).
   * Ordered by folder name then depth.
   */
  listNext(): NextTask[]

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

### Folder Data Schemas

**File:** `contracts/folder.ts`

```typescript
import { z } from 'zod'

export const FolderRowSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(2000),
  created_at: z.number().int(),   // unix ms
  updated_at: z.number().int(),   // unix ms
})
export type FolderRow = z.infer<typeof FolderRowSchema>

export const FolderSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(2000),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Folder = z.infer<typeof FolderSchema>

export const CreateFolderInputSchema = z.object({
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(2000),
})
export type CreateFolderInput = z.infer<typeof CreateFolderInputSchema>

export const UpdateFolderInputSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  goal: z.string().min(1).max(2000).optional(),
})
export type UpdateFolderInput = z.infer<typeof UpdateFolderInputSchema>
```

---

### Folder Service Interface

**File:** `contracts/folder_service.ts`

```typescript
import type { Folder, CreateFolderInput, UpdateFolderInput } from './folder'

export interface FolderService {
  /** Create a new folder */
  create(input: CreateFolderInput): Folder

  /** Get a folder by ID. Returns null if not found. */
  getById(id: string): Folder | null

  /** List all folders ordered by name ascending */
  list(): Folder[]

  /** Update folder name and/or goal */
  update(id: string, input: UpdateFolderInput): Folder

  /**
   * Delete a folder. All tasks in the folder are moved back to inbox
   * (folder_id set to null) before deletion.
   */
  delete(id: string): void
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

export const AddTagBodySchema = z.object({
  name: z.string().min(1).max(100),
})
export type AddTagBody = z.infer<typeof AddTagBodySchema>

export const RemoveTagBodySchema = z.object({
  name: z.string().min(1).max(100),
})
export type RemoveTagBody = z.infer<typeof RemoveTagBodySchema>

export const CreateFolderBodySchema = z.object({
  name: z.string().min(1).max(200),
  goal: z.string().min(1).max(2000),
})
export type CreateFolderBody = z.infer<typeof CreateFolderBodySchema>

export const UpdateFolderBodySchema = z.object({
  name: z.string().min(1).max(200).optional(),
  goal: z.string().min(1).max(2000).optional(),
})
export type UpdateFolderBody = z.infer<typeof UpdateFolderBodySchema>

export const MoveTaskBodySchema = z.object({
  folderId: z.string().uuid().nullable(),   // null = move back to inbox
})
export type MoveTaskBody = z.infer<typeof MoveTaskBodySchema>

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
