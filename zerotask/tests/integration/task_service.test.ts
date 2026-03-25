import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '@/db/client'
import { tasks, tags, taskTags, folders } from '@/db/schema'
import { createTaskService } from '@/services/task_service'
import { createFolderService } from '@/services/folder_service'

const db            = getDb()
const service       = createTaskService(db)
const folderService = createFolderService(db)

beforeEach(() => {
  db.delete(taskTags).run()
  db.delete(tags).run()
  db.delete(tasks).run()
  db.delete(folders).run()
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

function makeTask(overrides?: Partial<Parameters<typeof service.create>[0]>) {
  return service.create({ title: 'Test task', ...overrides })
}

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('TaskService', () => {

  describe('create', () => {
    it('creates a task with required fields and returns it in inbox', () => {
      const task = makeTask({ title: 'Buy milk' })
      expect(task.title).toBe('Buy milk')
      expect(task.status).toBe('inbox')
      expect(task.tags).toEqual([])
      expect(task.description).toBeNull()
      expect(task.dueDate).toBeNull()
      expect(task.parentId).toBeNull()
    })

    it('sets createdAt and updatedAt automatically', () => {
      const before = new Date()
      const task   = makeTask()
      const after  = new Date()
      expect(task.createdAt.getTime()).toBeGreaterThanOrEqual(before.getTime())
      expect(task.createdAt.getTime()).toBeLessThanOrEqual(after.getTime())
      expect(task.updatedAt.getTime()).toBe(task.createdAt.getTime())
    })

    it('links to parent task when parentId is provided', () => {
      const parent = makeTask({ title: 'Parent' })
      const child  = makeTask({ title: 'Child', parentId: parent.id })
      expect(child.parentId).toBe(parent.id)
    })

    it('rejects a task with an empty title', () => {
      expect(() => makeTask({ title: '' })).toThrow()
    })
  })

  describe('getById', () => {
    it('returns a task by ID', () => {
      const task      = makeTask({ title: 'Find me' })
      const retrieved = service.getById(task.id)
      expect(retrieved).not.toBeNull()
      expect(retrieved?.title).toBe('Find me')
    })

    it('returns null for a non-existent ID', () => {
      expect(service.getById('00000000-0000-0000-0000-000000000000')).toBeNull()
    })
  })

  describe('list', () => {
    it('returns only inbox tasks in inbox view', () => {
      makeTask({ title: 'Inbox task' })
      const done = makeTask({ title: 'Done task' })
      service.markDone(done.id)

      const inbox = service.list('inbox')
      expect(inbox).toHaveLength(1)
      expect(inbox[0]?.title).toBe('Inbox task')
    })

    it('returns only done tasks in done view', () => {
      makeTask({ title: 'Inbox task' })
      const done = makeTask({ title: 'Done task' })
      service.markDone(done.id)

      const doneList = service.list('done')
      expect(doneList).toHaveLength(1)
      expect(doneList[0]?.title).toBe('Done task')
    })

    it('excludes snoozed tasks from inbox view', () => {
      makeTask({ title: 'Active' })
      const snoozed = makeTask({ title: 'Snoozed' })
      service.snooze(snoozed.id, new Date(Date.now() + 60_000))

      const inbox = service.list('inbox')
      expect(inbox).toHaveLength(1)
      expect(inbox[0]?.title).toBe('Active')
    })

    it('includes tasks whose snooze has expired in inbox view', () => {
      const task = makeTask({ title: 'Was snoozed' })
      service.snooze(task.id, new Date(Date.now() - 1_000))

      const inbox = service.list('inbox')
      expect(inbox.some(t => t.id === task.id)).toBe(true)
    })

    it('returns only actively snoozed tasks in snoozed view', () => {
      const active  = makeTask({ title: 'Active' })
      const snoozed = makeTask({ title: 'Snoozed future' })
      const expired = makeTask({ title: 'Snooze expired' })

      service.snooze(snoozed.id, new Date(Date.now() + 60_000))
      service.snooze(expired.id, new Date(Date.now() - 1_000))

      const result = service.list('snoozed')
      expect(result.some(t => t.id === snoozed.id)).toBe(true)
      expect(result.some(t => t.id === active.id)).toBe(false)
      expect(result.some(t => t.id === expired.id)).toBe(false)
    })

    it('snoozed view is sorted by snooze_until ascending', () => {
      const later  = makeTask({ title: 'Later' })
      const sooner = makeTask({ title: 'Sooner' })

      service.snooze(later.id,  new Date(Date.now() + 120_000))
      service.snooze(sooner.id, new Date(Date.now() +  60_000))

      const result = service.list('snoozed')
      const ids    = result.map(t => t.id)
      expect(ids.indexOf(sooner.id)).toBeLessThan(ids.indexOf(later.id))
    })
  })

  describe('update', () => {
    it('updates title, description, and dueDate', () => {
      const task    = makeTask()
      const due     = new Date('2030-01-01')
      const updated = service.update(task.id, {
        title:       'Updated title',
        description: 'Some notes',
        dueDate:     due,
      })
      expect(updated.title).toBe('Updated title')
      expect(updated.description).toBe('Some notes')
      expect(updated.dueDate?.toISOString()).toBe(due.toISOString())
    })

    it('updates updatedAt timestamp', () => {
      const task   = makeTask()
      const before = Date.now()
      const updated = service.update(task.id, { title: 'New title' })
      expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(before)
    })

    it('throws for a non-existent ID', () => {
      expect(() =>
        service.update('00000000-0000-0000-0000-000000000000', { title: 'X' })
      ).toThrow()
    })
  })

  describe('markDone', () => {
    it('moves task from inbox to done', () => {
      const task = makeTask()
      expect(task.status).toBe('inbox')
      const done = service.markDone(task.id)
      expect(done.status).toBe('done')
    })

    it('preserves tags when marking done', () => {
      const task = makeTask()
      service.addTag(task.id, 'important')
      const done = service.markDone(task.id)
      expect(done.tags).toContain('important')
    })

    it('throws for a non-existent ID', () => {
      expect(() =>
        service.markDone('00000000-0000-0000-0000-000000000000')
      ).toThrow()
    })
  })

  describe('addTag', () => {
    it('adds a tag to a task', () => {
      const task   = makeTask()
      const tagged = service.addTag(task.id, 'work')
      expect(tagged.tags).toContain('work')
    })

    it('a task can have multiple tags', () => {
      const task = makeTask()
      service.addTag(task.id, 'work')
      const result = service.addTag(task.id, 'urgent')
      expect(result.tags).toContain('work')
      expect(result.tags).toContain('urgent')
    })

    it('adding the same tag twice is idempotent', () => {
      const task = makeTask()
      service.addTag(task.id, 'work')
      const result = service.addTag(task.id, 'work')
      expect(result.tags.filter(t => t === 'work')).toHaveLength(1)
    })

    it('creates the tag if it does not exist', () => {
      const task   = makeTask()
      service.addTag(task.id, 'brand-new-tag')
      const allTags = service.listTags()
      expect(allTags.some(t => t.name === 'brand-new-tag')).toBe(true)
    })

    it('throws for a non-existent task ID', () => {
      expect(() =>
        service.addTag('00000000-0000-0000-0000-000000000000', 'work')
      ).toThrow()
    })
  })

  describe('removeTag', () => {
    it('removes a tag from a task', () => {
      const task = makeTask()
      service.addTag(task.id, 'work')
      const result = service.removeTag(task.id, 'work')
      expect(result.tags).not.toContain('work')
    })

    it('removing a tag the task does not have is a no-op', () => {
      const task   = makeTask()
      service.addTag(task.id, 'work')
      const result = service.removeTag(task.id, 'nonexistent')
      expect(result.tags).toContain('work')
    })

    it('throws for a non-existent task ID', () => {
      expect(() =>
        service.removeTag('00000000-0000-0000-0000-000000000000', 'work')
      ).toThrow()
    })
  })

  describe('listTags', () => {
    it('returns all tags with counts', () => {
      const t1 = makeTask()
      const t2 = makeTask()
      service.addTag(t1.id, 'work')
      service.addTag(t2.id, 'work')
      service.addTag(t1.id, 'urgent')

      const tags = service.listTags()
      const work   = tags.find(t => t.name === 'work')
      const urgent = tags.find(t => t.name === 'urgent')
      expect(work?.count).toBe(2)
      expect(urgent?.count).toBe(1)
    })

    it('returns tags ordered by count descending, then name ascending', () => {
      const t1 = makeTask()
      const t2 = makeTask()
      service.addTag(t1.id, 'zzz')
      service.addTag(t1.id, 'aaa')
      service.addTag(t2.id, 'aaa')

      const tags = service.listTags()
      expect(tags[0]?.name).toBe('aaa')  // count 2
      expect(tags[1]?.name).toBe('zzz')  // count 1
    })

    it('returns empty array when no tags exist', () => {
      expect(service.listTags()).toEqual([])
    })
  })

  describe('listByTag', () => {
    it('returns all tasks with the given tag', () => {
      const t1 = makeTask({ title: 'Task A' })
      const t2 = makeTask({ title: 'Task B' })
      makeTask({ title: 'Task C' }) // no tag
      service.addTag(t1.id, 'work')
      service.addTag(t2.id, 'work')

      const result = service.listByTag('work')
      expect(result).toHaveLength(2)
      expect(result.map(t => t.id)).toContain(t1.id)
      expect(result.map(t => t.id)).toContain(t2.id)
    })

    it('returns tasks of any status', () => {
      const inbox = makeTask({ title: 'Inbox' })
      const done  = makeTask({ title: 'Done' })
      service.addTag(inbox.id, 'work')
      service.addTag(done.id, 'work')
      service.markDone(done.id)

      const result = service.listByTag('work')
      expect(result).toHaveLength(2)
    })

    it('returns empty array for a tag that does not exist', () => {
      expect(service.listByTag('nonexistent')).toEqual([])
    })
  })

  describe('snooze', () => {
    it('sets snooze_until — task disappears from inbox', () => {
      const task  = makeTask()
      const until = new Date(Date.now() + 60_000)
      service.snooze(task.id, until)

      const inbox = service.list('inbox')
      expect(inbox.find(t => t.id === task.id)).toBeUndefined()
    })

    it('task reappears in inbox after snooze date passes', () => {
      const task = makeTask()
      service.snooze(task.id, new Date(Date.now() - 1_000))

      const inbox = service.list('inbox')
      expect(inbox.find(t => t.id === task.id)).toBeDefined()
    })
  })

  describe('delete', () => {
    it('removes the task permanently', () => {
      const task = makeTask()
      service.delete(task.id)
      expect(service.list('inbox').find(t => t.id === task.id)).toBeUndefined()
    })

    it('deleted task is not returned by getById', () => {
      const task = makeTask()
      service.delete(task.id)
      expect(service.getById(task.id)).toBeNull()
    })

    it('removes associated task_tags when deleted', () => {
      const task = makeTask()
      service.addTag(task.id, 'work')
      service.delete(task.id)
      // tag still exists but has count 0
      const tags = service.listTags()
      const workTag = tags.find(t => t.name === 'work')
      expect(workTag?.count ?? 0).toBe(0)
    })
  })

  describe('getTree', () => {
    it('returns a single-node tree for a task with no parent or children', () => {
      const task = makeTask({ title: 'Standalone' })
      const tree = service.getTree(task.id)
      expect(tree.task.id).toBe(task.id)
      expect(tree.parent).toBeNull()
      expect(tree.children).toHaveLength(0)
    })

    it('returns the full ancestor chain', () => {
      const a = makeTask({ title: 'A' })
      const b = makeTask({ title: 'B', parentId: a.id })
      const c = makeTask({ title: 'C', parentId: b.id })

      const tree = service.getTree(c.id)
      expect(tree.task.id).toBe(c.id)
      expect(tree.parent?.task.id).toBe(b.id)
      expect(tree.parent?.parent?.task.id).toBe(a.id)
      expect(tree.parent?.parent?.parent).toBeNull()
    })

    it('returns all direct children', () => {
      const parent = makeTask({ title: 'Parent' })
      makeTask({ title: 'Child 1', parentId: parent.id })
      makeTask({ title: 'Child 2', parentId: parent.id })

      const tree = service.getTree(parent.id)
      expect(tree.children).toHaveLength(2)
    })

    it('builds a multi-level tree correctly', () => {
      const a = makeTask({ title: 'A' })
      const b = makeTask({ title: 'B', parentId: a.id })
      const c = makeTask({ title: 'C', parentId: b.id })

      const tree = service.getTree(b.id)
      expect(tree.task.id).toBe(b.id)
      expect(tree.parent?.task.id).toBe(a.id)
      expect(tree.children[0]?.task.id).toBe(c.id)
    })
  })

})

// ─── TaskService.listNext ─────────────────────────────────────────────────────

describe('TaskService.listNext', () => {
  it('returns empty array when no folder tasks exist', () => {
    makeTask({ title: 'Inbox task' })
    expect(service.listNext()).toEqual([])
  })

  it('ignores inbox tasks (no folder_id)', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    makeTask({ title: 'Inbox only' })
    const t = makeTask({ title: 'Folder task', folderId: folder.id })
    const next = service.listNext()
    expect(next).toHaveLength(1)
    expect(next[0]!.task.id).toBe(t.id)
  })

  it('returns standalone undone task at depth 0', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const t = makeTask({ title: 'Standalone', folderId: folder.id })
    const next = service.listNext()
    expect(next).toHaveLength(1)
    expect(next[0]!.task.id).toBe(t.id)
    expect(next[0]!.depth).toBe(0)
    expect(next[0]!.folder.id).toBe(folder.id)
  })

  it('stops at first undone task in a branch (does not go deeper)', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const parent = makeTask({ title: 'Parent', folderId: folder.id })
    makeTask({ title: 'Child', folderId: folder.id, parentId: parent.id })
    const next = service.listNext()
    expect(next).toHaveLength(1)
    expect(next[0]!.task.id).toBe(parent.id)
    expect(next[0]!.depth).toBe(0)
  })

  it('recurses into children when parent is done', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const parent = makeTask({ title: 'Parent', folderId: folder.id })
    service.markDone(parent.id)
    const child = makeTask({ title: 'Child', folderId: folder.id, parentId: parent.id })
    const next = service.listNext()
    expect(next).toHaveLength(1)
    expect(next[0]!.task.id).toBe(child.id)
    expect(next[0]!.depth).toBe(1)
  })

  it('returns one result per branch in a multi-branch tree', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const root = makeTask({ title: 'Root', folderId: folder.id })
    service.markDone(root.id)
    const b1 = makeTask({ title: 'Branch 1', folderId: folder.id, parentId: root.id })
    const b2 = makeTask({ title: 'Branch 2', folderId: folder.id, parentId: root.id })
    const next = service.listNext()
    expect(next).toHaveLength(2)
    const ids = next.map(n => n.task.id)
    expect(ids).toContain(b1.id)
    expect(ids).toContain(b2.id)
    expect(next.every(n => n.depth === 1)).toBe(true)
  })

  it('ignores fully-done branches', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const root = makeTask({ title: 'Root', folderId: folder.id })
    service.markDone(root.id)
    const child = makeTask({ title: 'Child', folderId: folder.id, parentId: root.id })
    service.markDone(child.id)
    expect(service.listNext()).toEqual([])
  })

  it('orders by folder name then depth', () => {
    const f1 = folderService.create({ name: 'Alpha', goal: 'G' })
    const f2 = folderService.create({ name: 'Zeta', goal: 'G' })
    makeTask({ title: 'Z task', folderId: f2.id })
    makeTask({ title: 'A task', folderId: f1.id })
    const next = service.listNext()
    expect(next[0]!.folder.name).toBe('Alpha')
    expect(next[1]!.folder.name).toBe('Zeta')
  })

  it('ignores snoozed tasks', () => {
    const folder = folderService.create({ name: 'Work', goal: 'G' })
    const t = makeTask({ title: 'Snoozed', folderId: folder.id })
    service.snooze(t.id, new Date(Date.now() + 60_000))
    expect(service.listNext()).toEqual([])
  })
})
