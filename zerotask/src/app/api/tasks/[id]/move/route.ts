import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { MoveTaskBodySchema } from '../../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// POST /api/tasks/:id/move — move task to a folder or back to inbox
export async function POST(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = MoveTaskBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const task = getTaskService().move(params.id, parsed.data.folderId)
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}
