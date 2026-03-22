import { NextResponse } from 'next/server'
import { getTaskService } from '@/services/task_service'
import { CreateTaskBodySchema } from '../../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// POST /api/tasks/:id/followup — create a follow-up task linked to parent
export async function POST(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parent = getTaskService().getById(params.id)
    if (!parent) return notFound(`Task not found: ${params.id}`)

    const parsed = CreateTaskBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())

    const { title, description, dueDate } = parsed.data
    const task = getTaskService().create({
      title,
      description,
      dueDate:  dueDate ? new Date(dueDate) : undefined,
      parentId: params.id,
    })
    return ok(task, 201)
  } catch {
    return serverError()
  }
}
