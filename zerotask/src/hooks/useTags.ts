'use client'

import { useState, useEffect, useCallback } from 'react'

export type TagInfo = { name: string; count: number }

export function useTags() {
  const [tags,    setTags]    = useState<TagInfo[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res  = await fetch('/api/tags')
      const data = await res.json() as { data: TagInfo[] }
      setTags(data.data ?? [])
    } catch {
      // swallow — stale data is fine
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  return { tags, loading, refresh }
}
