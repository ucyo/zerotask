/**
 * Integration tests for API route handlers.
 * Imports handlers directly and calls them with standard Request objects.
 * All requests hit the test DB (DATABASE_PATH set in vitest.config.ts).
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { getDb } from '@/db/client'
import { tasks } from '@/db/schema'

// Route handlers
import { GET as listTasks, POST as createTask }   from '@/app/api/tasks/route'
import { GET as getTask, PATCH as updateTask, DELETE as deleteTask } from '@/app/api/tasks/[id]/route'
import { POST as markDone }    from '@/app/api/tasks/[id]/done/route'
import { POST as tagTask }     from '@/app/api/tasks/[id]/tag/route'
import { POST as snoozeTask }  from '@/app/api/tasks/[id]/snooze/route'
import { POST as createFollowup } from '@/app/api/tasks/[id]/followup/route'

const db = getDb()
const BASE = 'http://localhost:8000'

beforeEach(() => {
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
    // Create and mark done via service layer
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Done task' }))
    const created = ((await createRes.json()) as { data: { id: string } }).data
    await markDone(req(`/api/tasks/${created.id}/done`, { method: 'POST' }), { params: { id: created.id } })

    const res = await listTasks(req('/api/tasks?view=done'))
    const body = await json(res)
    expect((body['data'] as unknown[]).length).toBe(1)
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

// ─── POST /api/tasks/:id/tag ──────────────────────────────────────────────────

describe('POST /api/tasks/:id/tag', () => {
  it('sets waiting tag — task stays inbox', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Tag me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await tagTask(
      jsonReq(`/api/tasks/${created.id}/tag`, 'POST', { tag: 'waiting' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(200)
    const body = await json(res)
    const data = body['data'] as Record<string, unknown>
    expect(data['tag']).toBe('waiting')
    expect(data['status']).toBe('inbox')
  })

  it('sets reference tag — task moves to done', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'Ref me' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await tagTask(
      jsonReq(`/api/tasks/${created.id}/tag`, 'POST', { tag: 'reference' }),
      { params: { id: created.id } }
    )
    const body = await json(res)
    const data = body['data'] as Record<string, unknown>
    expect(data['tag']).toBe('reference')
    expect(data['status']).toBe('done')
  })

  it('returns 400 for invalid tag value', async () => {
    const createRes = await createTask(jsonReq('/api/tasks', 'POST', { title: 'X' }))
    const { data: created } = (await createRes.json()) as { data: { id: string } }

    const res = await tagTask(
      jsonReq(`/api/tasks/${created.id}/tag`, 'POST', { tag: 'invalid' }),
      { params: { id: created.id } }
    )
    expect(res.status).toBe(400)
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

    const listRes = await listTasks(req('/api/tasks?view=inbox'))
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
