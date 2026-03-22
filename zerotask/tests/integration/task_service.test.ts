/**
 * Integration tests for TaskService.
 *
 * Stubs defined in M1.1 — implementations filled in M1.2 once the service exists.
 * Each test exercises one method of the TaskService boundary contract.
 */
import { describe, it } from 'vitest'

describe('TaskService', () => {

  describe('create', () => {
    it.todo('creates a task with required fields and returns it in inbox')
    it.todo('sets createdAt and updatedAt automatically')
    it.todo('links to parent task when parentId is provided')
    it.todo('rejects a task with an empty title')
  })

  describe('getById', () => {
    it.todo('returns a task by ID')
    it.todo('returns null for a non-existent ID')
  })

  describe('list', () => {
    it.todo('returns only inbox tasks in inbox view')
    it.todo('returns only done tasks in done view')
    it.todo('excludes snoozed tasks from inbox view')
    it.todo('includes tasks whose snooze has expired in inbox view')
  })

  describe('update', () => {
    it.todo('updates title, description, and dueDate')
    it.todo('updates updatedAt timestamp')
    it.todo('throws for a non-existent ID')
  })

  describe('markDone', () => {
    it.todo('moves task from inbox to done')
    it.todo('clears the waiting tag when marking done')
    it.todo('keeps the reference tag when marking done')
  })

  describe('tag', () => {
    it.todo('sets waiting tag — task stays in inbox')
    it.todo('sets reference tag — task moves to done')
    it.todo('clears tag when null is passed')
  })

  describe('snooze', () => {
    it.todo('sets snooze_until — task disappears from inbox')
    it.todo('task reappears in inbox after snooze date passes')
  })

  describe('delete', () => {
    it.todo('removes the task permanently')
    it.todo('deleted task is not returned by getById')
  })

  describe('getTree', () => {
    it.todo('returns a single-node tree for a task with no parent or children')
    it.todo('returns the full ancestor chain')
    it.todo('returns all direct children')
    it.todo('builds a multi-level tree correctly')
  })

})
