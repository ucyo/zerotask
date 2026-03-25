import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { CreateTaskBodySchema } from '../../../../contracts/api'
import { ok, badRequest, serverError } from '@/lib/api-helpers'

// GET /api/tasks?view=inbox|done|snoozed  or  ?tag=<name>  or  ?folderId=<id>
export async function GET(request: Request): Promise<NextResponse> {
  try {
    const url         = new URL(request.url)
    const tagParam    = url.searchParams.get('tag')
    const folderParam = url.searchParams.get('folderId')

    if (tagParam) {
      const tasks = getTaskService().listByTag(tagParam)
      return ok(tasks)
    }

    if (folderParam) {
      const tasks = getTaskService().listByFolder(folderParam)
      return ok(tasks)
    }

    const viewParam = url.searchParams.get('view')
    const view: 'inbox' | 'done' | 'snoozed' =
      viewParam === 'done'    ? 'done'    :
      viewParam === 'snoozed' ? 'snoozed' : 'inbox'
    const tasks = getTaskService().list(view)
    return ok(tasks)
  } catch {
    return serverError()
  }
}

// POST /api/tasks
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const parsed = CreateTaskBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const { title, description, dueDate, parentId } = parsed.data
    const task = getTaskService().create({
      title,
      description,
      dueDate:  dueDate  ? new Date(dueDate)  : undefined,
      parentId: parentId ?? undefined,
    })
    return ok(task, 201)
  } catch {
    return serverError()
  }
}
