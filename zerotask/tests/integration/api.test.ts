/**
 * Integration tests for API route handlers.
 * Imports handlers directly and calls them with standard Request objects.
 * All requests hit the test DB (DATABASE_PATH set in vitest.config.ts).
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '@/db/client'
import { tasks, tags, taskTags } from '@/db/schema'

// Route handlers
import { GET as listTasks, POST as createTask }   from '@/app/api/tasks/route'
import { GET as getTask, PATCH as updateTask, DELETE as deleteTask } from '@/app/api/tasks/[id]/route'
import { POST as markDone }    from '@/app/api/tasks/[id]/done/route'
import { POST as addTag, DELETE as removeTag } from '@/app/api/tasks/[id]/tags/route'
import { POST as snoozeTask }  from '@/app/api/tasks/[id]/snooze/route'
import { POST as createFollowup } from '@/app/api/tasks/[id]/followup/route'
import { GET as listTagsRoute } from '@/app/api/tags/route'

const db = getDb()
const BASE = 'http://localhost:8000'

beforeEach(() => {
  db.delete(taskTags).run()
  db.delete(tags).run()
  db.delete(tasks).run()
})

// ─── Helpers ──────────────────────────────────────────────────────────────────

function req(path: string, init?: RequestInit) {
  return new Request(`${BASE}${path}`, init)
}

function jsonReq(path: string, method: string, body: unknown) {
  return req(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

async function json(res: Response) {
  return res.json() as Promise<Record<string, unknown>>
}

// ─── POST /api/tasks ─────────────────────────────────────────────────────────

describe('POST /api/tasks', () => {
  it('creates a task and returns 201', async () => {
    const res = await createTask(req('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Write tests' }),
    }))
    expect(res.status).toBe(201)
    const body = await json(res)
    const data = body['data'] as Record<string, unknown>
    expect(data['title']).toBe('Write tests')
    expect(data['status']).toBe('inbox')
    expect(data['tags']).toEqual([])
  })

  it('returns 400 for missing title', async () => {
    const res = await createTask(jsonReq('/api/tasks', 'POST', {}))
    expect(res.status).toBe(400)
  })

  it('returns 400 for empty title', async () => {
    const res = await createTask(jsonReq('/api/tasks', 'POST', { title: '' }))
    expect(res.status).toBe(400)
  })
})

// ─── GET /api/tasks ───────────────────────────────────────────────────────────

describe('GET /api/tasks', () => {
  it('returns inbox tasks by default', async () => {
    await createTask(jsonReq('/api/tasks', 'POST', { title: 'Task A' }))
    const res = await listTasks(req('/api/tasks?view=inbox'))
    expect(res.status).toBe(200)
    const body = await json(res)
    expect(Array.isArray(body['data'])).toBe(true)
    expect((body['data'] as unknown[]).length).toBe(1)
  })

  it('returns snoozed tasks when view=snoozed', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Will be snoozed' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const until = new Date(Date.now() + 60_000).toISOString()
    await snoozeTask(
      jsonReq(`/api/tasks/${created.id}/snooze`, 'POST', { until }),
      { params: { id: created.id } }
    )

    const res  = await listTasks(req('/api/tasks?view=snoozed'))
    const body = await res.json() as { data: { id: string }[] }
    expect(body.data.some(t => t.id === created.id)).toBe(true)
  })

  it('returns done tasks when view=done', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Done task' }))
    const created = ((await createRes.json()) as { data: { id: string } }).data
    await markDone(req(`/api/tasks/${created.id}/done`, { method: 'POST' }), { params: { id: created.id } })

    const res = await listTasks(req('/api/tasks?view=done'))
    const body = await json(res)
    expect((body['data'] as unknown[]).length).toBe(1)
  })

  it('returns tasks filtered by tag when ?tag= is provided', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Tagged task' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }
    await createTask(jsonReq('/api/tasks', 'POST', { title: 'Untagged task' }))

    await addTag(jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: 'work' }), { params: { id: created.id } })

    const res  = await listTasks(req('/api/tasks?tag=work'))
    const body = await res.json() as { data: { id: string }[] }
    expect(body.data).toHaveLength(1)
    expect(body.data[0]?.id).toBe(created.id)
  })
})

// ─── GET /api/tasks/:id ───────────────────────────────────────────────────────

describe('GET /api/tasks/:id', () => {
  it('returns a task by id', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Find me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string; title: string } }

    const res = await getTask(req(`/api/tasks/${created.id}`), { params: { id: created.id } })
    expect(res.status).toBe(200)
    const body = await json(res)
    expect((body['data'] as Record<string, unknown>)['title']).toBe('Find me')
  })

  it('returns 404 for unknown id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await getTask(req(`/api/tasks/${id}`), { params: { id } })
    expect(res.status).toBe(404)
  })
})

// ─── PATCH /api/tasks/:id ─────────────────────────────────────────────────────

describe('PATCH /api/tasks/:id', () => {
  it('updates a task title', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Old title' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await updateTask(
      jsonReq(`/api/tasks/${created.id}`, 'PATCH', { title: 'New title' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(200)
    const body = await json(res)
    expect((body['data'] as Record<string, unknown>)['title']).toBe('New title')
  })

  it('returns 404 for unknown id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await updateTask(
      jsonReq(`/api/tasks/${id}`, 'PATCH', { title: 'X' }),
      { params: { id } }
    )
    expect(res.status).toBe(404)
  })
})

// ─── DELETE /api/tasks/:id ────────────────────────────────────────────────────

describe('DELETE /api/tasks/:id', () => {
  it('deletes a task', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Bye' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await deleteTask(req(`/api/tasks/${created.id}`, { method: 'DELETE' }), { params: { id: created.id } })
    expect(res.status).toBe(200)

    const getRes = await getTask(req(`/api/tasks/${created.id}`), { params: { id: created.id } })
    expect(getRes.status).toBe(404)
  })
})

// ─── POST /api/tasks/:id/done ─────────────────────────────────────────────────

describe('POST /api/tasks/:id/done', () => {
  it('marks a task as done', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Finish me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await markDone(req(`/api/tasks/${created.id}/done`, { method: 'POST' }), { params: { id: created.id } })
    expect(res.status).toBe(200)
    const body = await json(res)
    expect((body['data'] as Record<string, unknown>)['status']).toBe('done')
  })

  it('returns 404 for unknown id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await markDone(req(`/api/tasks/${id}/done`, { method: 'POST' }), { params: { id } })
    expect(res.status).toBe(404)
  })
})

// ─── POST /api/tasks/:id/tags ─────────────────────────────────────────────────

describe('POST /api/tasks/:id/tags', () => {
  it('adds a tag to a task', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Tag me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await addTag(
      jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: 'work' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(200)
    const body = await json(res)
    const data = body['data'] as Record<string, unknown>
    expect(data['tags']).toContain('work')
  })

  it('task can have multiple tags', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Multi-tag' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    await addTag(jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: 'work' }), { params: { id: created.id } })
    const res = await addTag(jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: 'urgent' }), { params: { id: created.id } })

    const body = await json(res)
    const tags = (body['data'] as Record<string, unknown>)['tags'] as string[]
    expect(tags).toContain('work')
    expect(tags).toContain('urgent')
  })

  it('returns 400 for empty tag name', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'X' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await addTag(
      jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: '' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(400)
  })

  it('returns 404 for unknown task id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await addTag(
      jsonReq(`/api/tasks/${id}/tags`, 'POST', { name: 'work' }),
      { params: { id } }
    )
    expect(res.status).toBe(404)
  })
})

// ─── DELETE /api/tasks/:id/tags ───────────────────────────────────────────────

describe('DELETE /api/tasks/:id/tags', () => {
  it('removes a tag from a task', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Tag me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    await addTag(jsonReq(`/api/tasks/${created.id}/tags`, 'POST', { name: 'work' }), { params: { id: created.id } })

    const res = await removeTag(
      jsonReq(`/api/tasks/${created.id}/tags`, 'DELETE', { name: 'work' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(200)
    const body = await json(res)
    const tags = (body['data'] as Record<string, unknown>)['tags'] as string[]
    expect(tags).not.toContain('work')
  })

  it('returns 404 for unknown task id', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await removeTag(
      jsonReq(`/api/tasks/${id}/tags`, 'DELETE', { name: 'work' }),
      { params: { id } }
    )
    expect(res.status).toBe(404)
  })
})

// ─── GET /api/tags ────────────────────────────────────────────────────────────

describe('GET /api/tags', () => {
  it('returns all tags with counts', async () => {
    const r1 = await createTask(jsonReq('/api/tasks', 'POST', { title: 'T1' }))
    const r2 = await createTask(jsonReq('/api/tasks', 'POST', { title: 'T2' }))
    const { data: t1 } = (await r1.json()) as { data: { id: string } }
    const { data: t2 } = (await r2.json()) as { data: { id: string } }

    await addTag(jsonReq(`/api/tasks/${t1.id}/tags`, 'POST', { name: 'work' }), { params: { id: t1.id } })
    await addTag(jsonReq(`/api/tasks/${t2.id}/tags`, 'POST', { name: 'work' }), { params: { id: t2.id } })
    await addTag(jsonReq(`/api/tasks/${t1.id}/tags`, 'POST', { name: 'urgent' }), { params: { id: t1.id } })

    const res  = await listTagsRoute(req('/api/tags'))
    const body = await res.json() as { data: { name: string; count: number }[] }
    expect(res.status).toBe(200)

    const work   = body.data.find(t => t.name === 'work')
    const urgent = body.data.find(t => t.name === 'urgent')
    expect(work?.count).toBe(2)
    expect(urgent?.count).toBe(1)
  })

  it('returns empty array when no tags exist', async () => {
    const res  = await listTagsRoute(req('/api/tags'))
    const body = await res.json() as { data: unknown[] }
    expect(body.data).toEqual([])
  })
})

// ─── POST /api/tasks/:id/snooze ───────────────────────────────────────────────

describe('POST /api/tasks/:id/snooze', () => {
  it('snoozes a task — disappears from inbox', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Snooze me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const until = new Date(Date.now() + 60_000).toISOString()
    const res = await snoozeTask(
      jsonReq(`/api/tasks/${created.id}/snooze`, 'POST', { until }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(200)

    const listRes  = await listTasks(req('/api/tasks?view=inbox'))
    const listBody = await listRes.json() as { data: unknown[] }
    expect(listBody.data).toHaveLength(0)
  })

  it('returns 400 for invalid date', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'X' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await snoozeTask(
      jsonReq(`/api/tasks/${created.id}/snooze`, 'POST', { until: 'not-a-date' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(400)
  })
})

// ─── POST /api/tasks/:id/followup ────────────────────────────────────────────

describe('POST /api/tasks/:id/followup', () => {
  it('creates a follow-up task linked to parent', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Parent task' }))
    const { data: parent } = (await createRes.json()) as { data: { id: string } }

    const res = await createFollowup(
      jsonReq(`/api/tasks/${parent.id}/followup`, 'POST', { title: 'Follow up on this' }),
      { params: { id: parent.id } }
    )
    expect(res.status).toBe(201)
    const body = await json(res)
    const data = body['data'] as Record<string, unknown>
    expect(data['parentId']).toBe(parent.id)
    expect(data['status']).toBe('inbox')
  })

  it('returns 404 if parent does not exist', async () => {
    const id  = '00000000-0000-0000-0000-000000000000'
    const res = await createFollowup(
      jsonReq(`/api/tasks/${id}/followup`, 'POST', { title: 'Orphan' }),
      { params: { id } }
    )
    expect(res.status).toBe(404)
  })
})
