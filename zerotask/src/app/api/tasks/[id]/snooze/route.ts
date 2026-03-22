import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { SnoozeTaskBodySchema } from '../../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// POST /api/tasks/:id/snooze
export async function POST(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = SnoozeTaskBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const task = getTaskService().snooze(params.id, new Date(parsed.data.until))
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}
