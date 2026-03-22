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

export const TagTaskBodySchema = z.object({
  tag: z.enum(['waiting', 'reference']).nullable(),
})
export type TagTaskBody = z.infer<typeof TagTaskBodySchema>

export const SnoozeTaskBodySchema = z.object({
  until: z.string().datetime(), // ISO 8601
})
export type SnoozeTaskBody = z.infer<typeof SnoozeTaskBodySchema>
