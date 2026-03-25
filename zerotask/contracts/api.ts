import { z } from 'zod'

// ─── Generic response wrapper ─────────────────────────────────────────────────

export type ApiResponse<T> = { data: T }

export const ApiErrorSchema = z.object({
  error:   z.string(),
  details: z.unknown().optional(),
})
export type ApiError = z.infer<typeof ApiErrorSchema>

// ─── Request body schemas (used in API route handlers) ────────────────────────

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
