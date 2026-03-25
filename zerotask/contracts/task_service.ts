import type { Task, Tag, TaskTree, NextTask, CreateTaskInput, UpdateTaskInput } from './task'

export interface TaskService {
  /** Create a new task in the inbox (or in a folder if folderId is provided).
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
