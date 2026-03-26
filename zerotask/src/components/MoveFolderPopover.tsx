'use client'

import { useEffect, useRef } from 'react'
import { Inbox, Folder } from 'lucide-react'
import { useFolders } from '@/hooks/useFolders'

type Props = {
  taskId:   string
  onMoved:  () => void
  onClose:  () => void
}

export function MoveFolderPopover({ taskId, onMoved, onClose }: Props) {
  const { folders, loading } = useFolders()
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  // Close on Escape
  useEffect(() => {
    function handler(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  async function move(folderId: string | null) {
    await fetch(`/api/tasks/${taskId}/move`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ folderId }),
    })
    onMoved()
    onClose()
  }

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 mt-1 z-20 w-52 bg-white border border-zinc-200
                 rounded-lg shadow-md overflow-hidden text-xs"
    >
      {loading ? (
        <div className="px-3 py-2 text-zinc-400">Loading…</div>
      ) : (
        <ul>
          {/* Inbox option */}
          <li>
            <button
              onMouseDown={e => { e.preventDefault(); void move(null) }}
              className="w-full text-left px-3 py-2 hover:bg-indigo-50 text-zinc-700
                         hover:text-indigo-700 transition-colors flex items-center gap-2"
            >
              <Inbox size={12} /> Inbox
            </button>
          </li>
          {folders.length > 0 && (
            <li className="border-t border-zinc-100" />
          )}
          {folders.map(f => (
            <li key={f.id}>
              <button
                onMouseDown={e => { e.preventDefault(); void move(f.id) }}
                className="w-full text-left px-3 py-2 hover:bg-indigo-50 text-zinc-700
                           hover:text-indigo-700 transition-colors flex items-center gap-2"
              >
                <Folder size={12} />
                <span className="truncate">{f.name}</span>
              </button>
            </li>
          ))}
          {folders.length === 0 && (
            <li className="px-3 py-2 text-zinc-400 italic">No folders yet</li>
          )}
        </ul>
      )}
    </div>
  )
}
