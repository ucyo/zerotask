import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { ok, serverError } from '@/lib/api-helpers'

// GET /api/tasks/next — shallowest undone task per branch across all folders
export async function GET(_request: Request): Promise<NextResponse> {
  try {
    const results = getTaskService().listNext()
    return ok(results)
  } catch {
    return serverError()
  }
}
