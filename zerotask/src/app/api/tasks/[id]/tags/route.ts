import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { AddTagBodySchema, RemoveTagBodySchema } from '../../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// POST /api/tasks/:id/tags — add a tag to a task
export async function POST(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = AddTagBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const task = getTaskService().addTag(params.id, parsed.data.name)
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}

// DELETE /api/tasks/:id/tags — remove a tag from a task
export async function DELETE(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = RemoveTagBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const task = getTaskService().removeTag(params.id, parsed.data.name)
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}
