'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ClientTask } from '@/types/client'

export type UseTasksResult = {
  tasks:   ClientTask[]
  loading: boolean
  error:   string | null
  refresh: () => void
}

export function useTasks(
  view: 'inbox' | 'done' | 'snoozed' | 'tag' | 'folder',
  param?: string,   // tag name when view='tag', folderId when view='folder'
): UseTasksResult {
  const [tasks,   setTasks]   = useState<ClientTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const load = useCallback(async () => {
    // Don't fetch until we have the required param
    if ((view === 'tag' || view === 'folder') && !param) {
      setTasks([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const url = view === 'tag'
        ? `/api/tasks?tag=${encodeURIComponent(param!)}`
        : view === 'folder'
          ? `/api/tasks?folderId=${encodeURIComponent(param!)}`
          : `/api/tasks?view=${view}`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json() as { data: ClientTask[] }
      setTasks(json.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [view, param])

  useEffect(() => { void load() }, [load])

  return { tasks, loading, error, refresh: load }
}
