import type { Task, TaskTree, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox */
  create(input: CreateTaskInput): Task

  /** Get a single task by ID. Returns null if not found. */
  getById(id: string): Task | null

  /**
   * List tasks by view.
   * - inbox:   status='inbox' AND (snooze_until IS NULL OR snooze_until <= now)
   * - done:    status='done'
   * - snoozed: status='inbox' AND snooze_until > now, ordered by snooze_until ASC
   * inbox and done are ordered by updated_at descending (most recently modified first).
   */
  list(view: 'inbox' | 'done' | 'snoozed'): Task[]

  /** Update title, description, or due date. */
  update(id: string, input: UpdateTaskInput): Task

  /**
   * Mark a task as done.
   * Clears the 'waiting' tag if set (reference tag is kept for searchability).
   */
  markDone(id: string): Task

  /**
   * Set or clear a tag.
   * - 'waiting':   task stays in inbox (status unchanged)
   * - 'reference': task moves to done
   * - null:        clears tag (status unchanged)
   */
  tag(id: string, tag: 'waiting' | 'reference' | null): Task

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
}
