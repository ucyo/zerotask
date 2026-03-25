import type { Folder, CreateFolderInput, UpdateFolderInput } from './folder'

export interface FolderService {
  /** Create a new folder. */
  create(input: CreateFolderInput): Folder

  /** Get a single folder by ID. Returns null if not found. */
  getById(id: string): Folder | null

  /** List all folders ordered by name ascending. */
  list(): Folder[]

  /** Update folder name and/or goal. */
  update(id: string, input: UpdateFolderInput): Folder

  /**
   * Delete a folder by ID.
   * All tasks in the folder have their folder_id set to null (moved back to inbox).
   */
  delete(id: string): void
}
