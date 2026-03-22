'use client'

import { useState, useEffect, useRef } from 'react'

type Props = {
  onCreated: () => void
  onClose:   () => void
}

export function QuickCapture({ onCreated, onClose }: Props) {
  const [title,       setTitle]       = useState('')
  const [description, setDescription] = useState('')
  const [dueDate,     setDueDate]     = useState('')
  const [expanded,    setExpanded]    = useState(false)
  const [submitting,  setSubmitting]  = useState(false)
  const [error,       setError]       = useState<string | null>(null)
  const titleRef = useRef<HTMLInputElement>(null)

  useEffect(() => { titleRef.current?.focus() }, [])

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
      const body: Record<string, unknown> = { title: title.trim() }
      if (description.trim()) body['description'] = description.trim()
      if (dueDate)            body['dueDate']     = new Date(dueDate).toISOString()

      const res = await fetch('/api/tasks', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      if (!res.ok) throw new Error('Failed to create task')
      onCreated()
      onClose()
    } catch {
      setError('Something went wrong. Try again.')
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/25 backdrop-blur-sm"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg mx-4 overflow-hidden
                      border border-gray-100">

        {/* Title input — always visible */}
        <div className="px-5 pt-5 pb-3">
          <input
            ref={titleRef}
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !expanded) void submit()
            }}
            placeholder="What needs to be done?"
            className="w-full text-base text-gray-900 placeholder-gray-300
                       border-0 outline-none focus:ring-0 bg-transparent"
          />
        </div>

        {/* Expandable fields */}
        {expanded && (
          <div className="px-5 pb-3 space-y-3 border-t border-gray-50 pt-3">
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Notes (optional)…"
              rows={3}
              autoFocus
              className="w-full text-sm text-gray-600 placeholder-gray-300 border-0
                         outline-none focus:ring-0 bg-transparent resize-none"
            />
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400 font-mono">Due</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="text-sm text-gray-600 border-0 outline-none focus:ring-0
                           bg-transparent cursor-pointer"
              />
            </div>
          </div>
        )}

        {error && (
          <p className="px-5 pb-2 text-xs text-red-500">{error}</p>
        )}

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-3">
          <button
            onClick={() => setExpanded(e => !e)}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            {expanded ? '▲ Less' : '▼ Add details'}
          </button>
          <div className="flex-1" />
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-sm text-gray-400 hover:text-gray-600
                       rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => void submit()}
            disabled={!title.trim() || submitting}
            className="px-4 py-1.5 text-sm font-medium text-white bg-gray-900
                       rounded-lg hover:bg-gray-700 disabled:opacity-40 transition-colors"
          >
            {submitting ? 'Creating…' : 'Create'}
          </button>
        </div>

      </div>
    </div>
  )
}
