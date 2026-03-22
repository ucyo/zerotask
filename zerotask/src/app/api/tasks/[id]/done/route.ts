import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { ok, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// POST /api/tasks/:id/done
export async function POST(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const task = getTaskService().markDone(params.id)
    return ok(task)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}
