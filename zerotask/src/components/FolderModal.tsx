'use client'

import { useState, useEffect, useRef } from 'react'
import type { ClientFolder } from '@/types/client'

type Props = {
  folder?:   ClientFolder        // if provided → edit mode; otherwise → create mode
  onSaved:   (folder: ClientFolder) => void
  onClose:   () => void
}

export function FolderModal({ folder, onSaved, onClose }: Props) {
  const [name,    setName]    = useState(folder?.name ?? '')
  const [goal,    setGoal]    = useState(folder?.goal ?? '')
  const [saving,  setSaving]  = useState(false)
  const [error,   setError]   = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)

  useEffect(() => { nameRef.current?.focus() }, [])

  // Close on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !goal.trim()) return
    setSaving(true)
    setError(null)
    try {
      const url    = folder ? `/api/folders/${folder.id}` : '/api/folders'
      const method = folder ? 'PATCH' : 'POST'
      const res    = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), goal: goal.trim() }),
      })
      if (!res.ok) { setError('Failed to save folder'); return }
      const data = await res.json() as { data: ClientFolder }
      onSaved(data.data)
    } catch {
      setError('Failed to save folder')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />

      {/* Modal */}
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md mx-4 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-5">
          {folder ? 'Edit folder' : 'New folder'}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              ref={nameRef}
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Work, Personal, Side project"
              maxLength={200}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2
                         outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-300"
            />
          </div>

          {/* Goal */}
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">
              Goal <span className="text-red-400">*</span>
            </label>
            <textarea
              value={goal}
              onChange={e => setGoal(e.target.value)}
              placeholder="What are you trying to achieve with this folder?"
              rows={3}
              maxLength={1000}
              className="w-full text-sm border border-gray-200 rounded-lg px-3 py-2
                         outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                         placeholder-gray-300 resize-none"
            />
          </div>

          {error && (
            <p className="text-xs text-red-500">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700
                         rounded-lg hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim() || !goal.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-500
                         hover:bg-blue-400 rounded-lg transition-colors disabled:opacity-50
                         disabled:cursor-not-allowed"
            >
              {saving ? 'Saving…' : folder ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
