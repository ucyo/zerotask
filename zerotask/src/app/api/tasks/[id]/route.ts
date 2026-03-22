import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { UpdateTaskBodySchema } from '../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// GET /api/tasks/:id
export async function GET(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const task = getTaskService().getById(params.id)
    if (!task) return notFound(`Task not found: ${params.id}`)
    return ok(task)
  } catch {
    return serverError()
  }
}

// PATCH /api/tasks/:id
export async function PATCH(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = UpdateTaskBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const { title, description, dueDate } = parsed.data
    const task = getTaskService().update(params.id, {
      title,
      description,
      dueDate: dueDate !== undefined
        ? (dueDate ? new Date(dueDate) : null)
        : undefined,
    })
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}

// DELETE /api/tasks/:id
export async function DELETE(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    getTaskService().delete(params.id)
    return ok(null)
  } catch {
    return serverError()
  }
}
