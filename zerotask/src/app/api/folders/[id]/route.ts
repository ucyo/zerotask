import { NextResponse } from 'next/server'
import { getFolderService } from '@/services/folder_service'
import { UpdateFolderBodySchema } from '../../../../../contracts/api'
import { ok, badRequest, notFound, serverError } from '@/lib/api-helpers'

type Params = { params: { id: string } }

// GET /api/folders/:id
export async function GET(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const folder = getFolderService().getById(params.id)
    if (!folder) return notFound(`Folder not found: ${params.id}`)
    return ok(folder)
  } catch {
    return serverError()
  }
}

// PATCH /api/folders/:id
export async function PATCH(
  request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    const parsed = UpdateFolderBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())
    const folder = getFolderService().update(params.id, parsed.data)
    return ok(folder)
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('Folder not found')) {
      return notFound(e.message)
    }
    return serverError()
  }
}

// DELETE /api/folders/:id — tasks in folder move back to inbox
export async function DELETE(
  _request: Request,
  { params }: Params
): Promise<NextResponse> {
  try {
    getFolderService().delete(params.id)
    return ok(null)
  } catch {
    return serverError()
  }
}
