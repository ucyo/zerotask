import { z } from 'zod'

export const TaskStatusSchema = z.enum(['inbox', 'done'])
export type TaskStatus = z.infer<typeof TaskStatusSchema>

export const TaskTagSchema = z.enum(['waiting', 'reference']).nullable()
export type TaskTag = z.infer<typeof TaskTagSchema>

// Raw DB row shape — snake_case, timestamps as unix ms integers
export const TaskRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(500),
  description: z.string().nullable(),
  status: TaskStatusSchema,
  tag: z.enum(['waiting', 'reference']).nullable(),
  due_date: z.number().int().nullable(),      // unix ms
  snooze_until: z.number().int().nullable(),  // unix ms
  parent_id: z.string().uuid().nullable(),
  created_at: z.number().int(),               // unix ms
  updated_at: z.number().int(),               // unix ms
})
export type TaskRow = z.infer<typeof TaskRowSchema>
