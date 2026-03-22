'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ClientTask } from '@/types/client'

export type UseTasksResult = {
  tasks:   ClientTask[]
  loading: boolean
  error:   string | null
  refresh: () => void
}

export function useTasks(view: 'inbox' | 'done' | 'snoozed'): UseTasksResult {
  const [tasks,   setTasks]   = useState<ClientTask[]>([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/tasks?view=${view}`)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json() as { data: ClientTask[] }
      setTasks(json.data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [view])

  useEffect(() => { void load() }, [load])

  return { tasks, loading, error, refresh: load }
}
