import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '@/db/client'
import { tasks, tags, taskTags } from '@/db/schema'
import { createTaskService } from '@/services/task_service'
import { GET as getTree } from '@/app/api/tasks/[id]/tree/route'

const db      = getDb()
const service = createTaskService(db)

beforeEach(() => {
  db.delete(taskTags).run()
  db.delete(tags).run()
  db.delete(tasks).run()
})

describe('GET /api/tasks/:id/tree', () => {

  it('returns a single-node tree for a standalone task', async () => {
    const task = service.create({ title: 'Standalone' })
    const res  = await getTree(new Request(`http://localhost/api/tasks/${task.id}/tree`), { params: { id: task.id } })
    expect(res.status).toBe(200)
    const { data } = await res.json() as { data: { task: { id: string }; parent: null; children: [] } }
    expect(data.task.id).toBe(task.id)
    expect(data.parent).toBeNull()
    expect(data.children).toHaveLength(0)
  })

  it('returns the full ancestor chain for a 3-level lineage', async () => {
    const a = service.create({ title: 'A — root' })
    const b = service.create({ title: 'B — child of A', parentId: a.id })
    const c = service.create({ title: 'C — child of B', parentId: b.id })

    const res = await getTree(
      new Request(`http://localhost/api/tasks/${c.id}/tree`),
      { params: { id: c.id } }
    )
    const { data } = await res.json() as {
      data: {
        task:   { id: string }
        parent: { task: { id: string }; parent: { task: { id: string }; parent: null } }
        children: []
      }
    }

    expect(data.task.id).toBe(c.id)
    expect(data.parent.task.id).toBe(b.id)
    expect(data.parent.parent.task.id).toBe(a.id)
    expect(data.parent.parent.parent).toBeNull()
    expect(data.children).toHaveLength(0)
  })

  it('returns children for a parent task', async () => {
    const parent = service.create({ title: 'Parent' })
    service.create({ title: 'Child 1', parentId: parent.id })
    service.create({ title: 'Child 2', parentId: parent.id })

    const res = await getTree(
      new Request(`http://localhost/api/tasks/${parent.id}/tree`),
      { params: { id: parent.id } }
    )
    const { data } = await res.json() as { data: { children: { task: { title: string } }[] } }
    expect(data.children).toHaveLength(2)
  })

  it('builds a multi-level tree correctly for a middle node', async () => {
    const a = service.create({ title: 'A' })
    const b = service.create({ title: 'B', parentId: a.id })
    const c = service.create({ title: 'C', parentId: b.id })

    const res = await getTree(
      new Request(`http://localhost/api/tasks/${b.id}/tree`),
      { params: { id: b.id } }
    )
    const { data } = await res.json() as {
      data: {
        task:     { id: string }
        parent:   { task: { id: string } }
        children: { task: { id: string } }[]
      }
    }
    expect(data.task.id).toBe(b.id)
    expect(data.parent.task.id).toBe(a.id)
    expect(data.children[0]?.task.id).toBe(c.id)
  })

  it('returns 404 for an unknown task id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await getTree(new Request(`http://localhost/api/tasks/${id}/tree`), { params: { id } })
    expect(res.status).toBe(404)
  })

})
