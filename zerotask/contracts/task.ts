import { z } from 'zod'

// ─── Primitives ──────────────────────────────────────────────────────────────

export const TaskStatusSchema = z.enum(['inbox', 'done'])
export type TaskStatus = z.infer<typeof TaskStatusSchema>

// ─── Tag (as returned by GET /api/tags) ──────────────────────────────────────

export const TagSchema = z.object({
  name:  z.string().min(1).max(100),
  count: z.number().int().nonnegative(),
})
export type Tag = z.infer<typeof TagSchema>

// ─── Raw DB row (snake_case, timestamps as unix ms integers) ─────────────────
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

// ─── App-level Task (camelCase, Date objects) ─────────────────────────────────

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

// ─── Input schemas ────────────────────────────────────────────────────────────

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

// ─── Lineage tree ─────────────────────────────────────────────────────────────

export type TaskTree = {
  task:     Task
  parent:   TaskTree | null
  children: TaskTree[]
}

// ─── Next view ────────────────────────────────────────────────────────────────

import type { Folder } from './folder'

export type NextTask = {
  task:   Task
  folder: Folder
  depth:  number    // distance from branch root (0 = root-level task)
}
