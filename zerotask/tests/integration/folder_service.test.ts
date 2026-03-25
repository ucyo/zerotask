/**
 * Integration tests for FolderService and folder-related TaskService methods.
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '@/db/client'
import { tasks, tags, taskTags, folders } from '@/db/schema'
import { createFolderService } from '@/services/folder_service'
import { createTaskService } from '@/services/task_service'

const db            = getDb()
const folderService = createFolderService(db)
const taskService   = createTaskService(db)

beforeEach(() => {
  db.delete(taskTags).run()
  db.delete(tags).run()
  db.delete(tasks).run()
  db.delete(folders).run()
})

// ─── FolderService.create ─────────────────────────────────────────────────────

describe('FolderService.create', () => {
  it('creates a folder with name and goal', () => {
    const folder = folderService.create({ name: 'Work', goal: 'Ship the product' })
    expect(folder.id).toBeTruthy()
    expect(folder.name).toBe('Work')
    expect(folder.goal).toBe('Ship the product')
    expect(folder.createdAt).toBeInstanceOf(Date)
    expect(folder.updatedAt).toBeInstanceOf(Date)
  })
})

// ─── FolderService.list ───────────────────────────────────────────────────────

describe('FolderService.list', () => {
  it('returns all folders ordered by name', () => {
    folderService.create({ name: 'Zeta', goal: 'Z goal' })
    folderService.create({ name: 'Alpha', goal: 'A goal' })
    folderService.create({ name: 'Mu', goal: 'M goal' })
    const list = folderService.list()
    expect(list.map(f => f.name)).toEqual(['Alpha', 'Mu', 'Zeta'])
  })

  it('returns empty array when no folders exist', () => {
    expect(folderService.list()).toEqual([])
  })
})

// ─── FolderService.update ─────────────────────────────────────────────────────

describe('FolderService.update', () => {
  it('updates folder name and goal', () => {
    const folder = folderService.create({ name: 'Old', goal: 'Old goal' })
    const updated = folderService.update(folder.id, { name: 'New', goal: 'New goal' })
    expect(updated.name).toBe('New')
    expect(updated.goal).toBe('New goal')
    expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(folder.updatedAt.getTime())
  })

  it('can update just the name', () => {
    const folder = folderService.create({ name: 'Old', goal: 'Keep goal' })
    const updated = folderService.update(folder.id, { name: 'New' })
    expect(updated.name).toBe('New')
    expect(updated.goal).toBe('Keep goal')
  })

  it('throws on unknown folder id', () => {
    expect(() => folderService.update('00000000-0000-0000-0000-000000000000', { name: 'X' }))
      .toThrow('Folder not found')
  })
})

// ─── FolderService.delete ─────────────────────────────────────────────────────

describe('FolderService.delete', () => {
  it('deletes folder and moves its tasks back to inbox', () => {
    const folder = folderService.create({ name: 'Project', goal: 'Goal' })
    const task   = taskService.create({ title: 'Task in folder', folderId: folder.id })
    expect(task.folderId).toBe(folder.id)

    folderService.delete(folder.id)

    expect(folderService.getById(folder.id)).toBeNull()
    const refreshed = taskService.getById(task.id)
    expect(refreshed?.folderId).toBeNull()
  })

  it('is a no-op when folder has no tasks', () => {
    const folder = folderService.create({ name: 'Empty', goal: 'Nothing' })
    folderService.delete(folder.id)
    expect(folderService.getById(folder.id)).toBeNull()
  })
})

// ─── TaskService.move ─────────────────────────────────────────────────────────

describe('TaskService.move', () => {
  it('moves a task to a folder', () => {
    const folder = folderService.create({ name: 'Work', goal: 'Goal' })
    const task   = taskService.create({ title: 'Move me' })
    expect(task.folderId).toBeNull()

    const moved = taskService.move(task.id, folder.id)
    expect(moved.folderId).toBe(folder.id)
  })

  it('moves a task back to inbox (folderId null)', () => {
    const folder = folderService.create({ name: 'Work', goal: 'Goal' })
    const task   = taskService.create({ title: 'Move me', folderId: folder.id })
    const moved  = taskService.move(task.id, null)
    expect(moved.folderId).toBeNull()
  })

  it('throws on unknown task id', () => {
    expect(() => taskService.move('00000000-0000-0000-0000-000000000000', null))
      .toThrow('Task not found')
  })
})

// ─── TaskService.listByFolder ─────────────────────────────────────────────────

describe('TaskService.listByFolder', () => {
  it('returns only tasks in the given folder', () => {
    const f1 = folderService.create({ name: 'Folder 1', goal: 'G1' })
    const f2 = folderService.create({ name: 'Folder 2', goal: 'G2' })
    taskService.create({ title: 'In f1', folderId: f1.id })
    taskService.create({ title: 'In f2', folderId: f2.id })
    taskService.create({ title: 'In inbox' })

    const result = taskService.listByFolder(f1.id)
    expect(result).toHaveLength(1)
    expect(result[0]!.title).toBe('In f1')
  })

  it('excludes snoozed tasks', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    taskService.create({ title: 'Active', folderId: folder.id })
    const snoozed = taskService.create({ title: 'Snoozed', folderId: folder.id })
    taskService.snooze(snoozed.id, new Date(Date.now() + 60_000))

    const result = taskService.listByFolder(folder.id)
    expect(result).toHaveLength(1)
    expect(result[0]!.title).toBe('Active')
  })

  it('returns empty array for folder with no tasks', () => {
    const folder = folderService.create({ name: 'Empty', goal: 'Nothing' })
    expect(taskService.listByFolder(folder.id)).toEqual([])
  })
})

// ─── Inbox exclusion ──────────────────────────────────────────────────────────

describe('TaskService.list inbox excludes folder tasks', () => {
  it('excludes tasks that belong to a folder', () => {
    const folder = folderService.create({ name: 'Work', goal: 'Goal' })
    taskService.create({ title: 'In inbox' })
    taskService.create({ title: 'In folder', folderId: folder.id })

    const inbox = taskService.list('inbox')
    expect(inbox).toHaveLength(1)
    expect(inbox[0]!.title).toBe('In inbox')
  })
})

// ─── Follow-up inherits folder ────────────────────────────────────────────────

describe('Follow-up inherits folder from parent', () => {
  it('follow-up task gets parent folder_id', () => {
    const folder = folderService.create({ name: 'Work', goal: 'Goal' })
    const parent = taskService.create({ title: 'Parent', folderId: folder.id })
    const child  = taskService.create({ title: 'Follow-up', parentId: parent.id })

    expect(child.folderId).toBe(folder.id)
    expect(child.parentId).toBe(parent.id)
  })

  it('follow-up of inbox task stays in inbox (no folder)', () => {
    const parent = taskService.create({ title: 'Inbox parent' })
    const child  = taskService.create({ title: 'Follow-up', parentId: parent.id })
    expect(child.folderId).toBeNull()
  })
})
