'use client'

import { useState, useEffect, useRef } from 'react'
import type { ClientTask } from '@/types/client'

type Props = {
  parentTask: ClientTask
  onCreated:  () => void
  onClose:    () => void
}

export function FollowUpModal({ parentTask, onCreated, onClose }: Props) {
  const [title,       setTitle]       = useState('')
  const [description, setDescription] = useState('')
  const [submitting,  setSubmitting]  = useState(false)
  const [error,       setError]       = useState<string | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  // Autofocus title on mount
  useEffect(() => { titleRef.current?.focus() }, [])

  // Close on Escape
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [onClose])

  async function submit() {
    if (!title.trim() || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch(`/api/tasks/${parentTask.id}/followup`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          title:       title.trim(),
          description: description.trim() || undefined,
        }),
      })
      if (!res.ok) throw new Error('Failed to create follow-up')
      onCreated()
      onClose()
    } catch {
      setError('Something went wrong. Try again.')
      setSubmitting(false)
    }
  }

  return (
    /* Backdrop */
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      {/* Dialog */}
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">

        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-0.5">
            Follow-up on
          </p>
          <p className="text-sm font-medium text-gray-700 truncate">
            {parentTask.title}
          </p>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3">
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) void submit() }}
            placeholder="Follow-up task title…"
            className="w-full text-sm text-gray-900 border border-gray-200 rounded-lg
                       px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200
                       focus:border-blue-400 placeholder-gray-300 transition"
          />
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Notes (optional)…"
            rows={3}
            className="w-full text-sm text-gray-600 border border-gray-200 rounded-lg
                       px-3 py-2 outline-none focus:ring-2 focus:ring-blue-200
                       focus:border-blue-400 placeholder-gray-300 resize-none transition"
          />
          {error && <p className="text-xs text-red-500">{error}</p>}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-sm text-gray-500 hover:text-gray-700
                       rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => void submit()}
            disabled={!title.trim() || submitting}
            className="px-4 py-1.5 text-sm font-medium text-white bg-gray-900
                       rounded-lg hover:bg-gray-700 disabled:opacity-40
                       transition-colors"
          >
            {submitting ? 'Creating…' : 'Create follow-up'}
          </button>
        </div>

      </div>
    </div>
  )
}
