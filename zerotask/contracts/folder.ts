import { z } from 'zod'

// ─── Raw DB row (snake_case, timestamps as unix ms integers) ─────────────────

export const FolderRowSchema = z.object({
  id:         z.string().uuid(),
  name:       z.string().min(1).max(200),
  goal:       z.string().min(1).max(1000),
  created_at: z.number().int(),  // unix ms
  updated_at: z.number().int(),  // unix ms
})
export type FolderRow = z.infer<typeof FolderRowSchema>

// ─── App-level Folder (camelCase, dates as Date objects) ──────────────────────

export const FolderSchema = z.object({
  id:        z.string().uuid(),
  name:      z.string().min(1).max(200),
  goal:      z.string().min(1).max(1000),
  createdAt: z.date(),
  updatedAt: z.date(),
})
export type Folder = z.infer<typeof FolderSchema>

// ─── Input schemas ────────────────────────────────────────────────────────────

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
