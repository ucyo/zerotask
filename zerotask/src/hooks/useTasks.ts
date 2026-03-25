'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ClientTask } from '@/types/client'

export type UseTasksResult = {
  tasks:   ClientTask[]
  loading: boolean
  error:   string | null
  refresh: () => void
}

export function useTasks(view: 'inbox' | 'done' | 'snoozed' | 'tag', tag?: string): UseTasksResult {
  const [tasks,   setTasks]   = useState<ClientTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const load = useCallback(async () => {
    // Don't fetch until we have a tag name when in tag view
    if (view === 'tag' && !tag) {
      setTasks([])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const url = view === 'tag'
        ? `/api/tasks?tag=${encodeURIComponent(tag!)}`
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
  }, [view, tag])

  useEffect(() => { void load() }, [load])

  return { tasks, loading, error, refresh: load }
}
