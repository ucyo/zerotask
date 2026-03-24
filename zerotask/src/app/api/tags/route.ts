import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { ok, serverError } from '@/lib/api-helpers'

// GET /api/tags — list all tags with task counts
export async function GET(_request: Request): Promise<NextResponse> {
  try {
    const tags = getTaskService().listTags()
    return ok(tags)
  } catch {
    return serverError()
  }
}
