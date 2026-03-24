import type { Task, Tag, TaskTree, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox */
  create(input: CreateTaskInput): Task

  /** Get a single task by ID. Returns null if not found. */
  getById(id: string): Task | null

  /**
   * List tasks by view.
   * - inbox:   status='inbox' AND (snooze_until IS NULL OR snooze_until <= now)
   *            AND folder_id IS NULL — ordered by updated_at DESC
   * - done:    status='done', ordered by updated_at DESC
   * - snoozed: status='inbox' AND snooze_until > now, ordered by snooze_until ASC
   */
  list(view: 'inbox' | 'done' | 'snoozed'): Task[]

  /** List all tasks (any status) that have the given tag. */
  listByTag(name: string): Task[]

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
}
