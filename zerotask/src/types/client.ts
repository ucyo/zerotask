/**
 * Client-side task type — mirrors Task from contracts/task.ts
 * but with dates as ISO strings (as returned by the JSON API).
 */
export type ClientTask = {
  id:          string
  title:       string
  description: string | null
  status:      'inbox' | 'done'
  tags:        string[]         // user-defined tags, may be empty
  dueDate:     string | null   // ISO 8601 or null
  snoozeUntil: string | null   // ISO 8601 or null
  parentId:    string | null
  folderId:    string | null
  createdAt:   string          // ISO 8601
  updatedAt:   string          // ISO 8601
}

export type ClientFolder = {
  id:        string
  name:      string
  goal:      string
  createdAt: string  // ISO 8601
  updatedAt: string  // ISO 8601
}

export type ClientNextTask = {
  task:   ClientTask
  folder: ClientFolder
  depth:  number
}

/**
 * Recursive lineage tree — mirrors TaskTree from contracts/task.ts
 * but using ClientTask (dates as strings).
 */
export type ClientTaskTree = {
  task:     ClientTask
  parent:   ClientTaskTree | null
  children: ClientTaskTree[]
}
