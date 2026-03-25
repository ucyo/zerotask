import { NextResponse } from 'next/server'
import { getFolderService } from '@/services/folder_service'
import { CreateFolderBodySchema } from '../../../../contracts/api'
import { ok, badRequest, serverError } from '@/lib/api-helpers'

// GET /api/folders — list all folders
export async function GET(_request: Request): Promise<NextResponse> {
  try {
    const list = getFolderService().list()
    return ok(list)
  } catch {
    return serverError()
  }
}

// POST /api/folders — create a folder
export async function POST(request: Request): Promise<NextResponse> {
  try {
    const parsed = CreateFolderBodySchema.safeParse(await request.json())
    if (!parsed.success) return badRequest(parsed.error.format())
    const folder = getFolderService().create(parsed.data)
    return ok(folder, 201)
  } catch {
    return serverError()
  }
}
