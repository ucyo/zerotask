'use client'

import { useState, useEffect, useCallback } from 'react'
import type { ClientFolder } from '@/types/client'

export function useFolders() {
  const [folders, setFolders] = useState<ClientFolder[]>([])
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async () => {
    try {
      const res  = await fetch('/api/folders')
      const data = await res.json() as { data: ClientFolder[] }
      setFolders(data.data ?? [])
    } catch {
      // swallow — stale data is fine
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { void refresh() }, [refresh])

  return { folders, loading, refresh }
}
