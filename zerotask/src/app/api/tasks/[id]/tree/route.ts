import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { ok, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// GET /api/tasks/:id/tree
export async function GET(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const tree = getTaskService().getTree(params.id)
    return ok(tree)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Task not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}
