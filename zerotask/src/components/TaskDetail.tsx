'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { Clock, Folder, ClipboardList } from 'lucide-react'
import type { ClientTask } from '@/types/client'
import { TaskActions } from './TaskActions'
import { useTags } from '@/hooks/useTags'
import { useFolders } from '@/hooks/useFolders'

type Props = {
  task:     ClientTask
  onUpdate: () => void
  onDone:   () => void
}

type SaveState = 'idle' | 'saving' | 'saved' | 'error'

export function TaskDetail({ task, onUpdate, onDone }: Props) {
  const [title,       setTitle]       = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [dueDate,     setDueDate]     = useState(toDateInput(task.dueDate))
  const [saveState,   setSaveState]   = useState<SaveState>('idle')

  // Tag editor state
  const [tagInput,   setTagInput]   = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const tagInputRef = useRef<HTMLInputElement>(null)
  const { tags: allTags, refresh: refreshTags } = useTags()
  const { folders } = useFolders()
  const currentFolder = task.folderId
    ? (folders.find(f => f.id === task.folderId) ?? null)
    : null

  // Reset fields when selected task changes
  useEffect(() => {
    setTitle(task.title)
    setDescription(task.description ?? '')
    setDueDate(toDateInput(task.dueDate))
    setSaveState('idle')
    setTagInput('')
    setShowSuggest(false)
  }, [task.id]) // eslint-disable-line react-hooks/exhaustive-deps


  async function patch(body: Record<string, unknown>) {
    setSaveState('saving')
    try {
      await fetch(`/api/tasks/${task.id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      })
      setSaveState('saved')
      onUpdate()
      setTimeout(() => setSaveState('idle'), 1500)
    } catch {
      setSaveState('error')
    }
  }

  function handleTitleBlur() {
    if (title.trim() === task.title) return
    void patch({ title: title.trim() || task.title })
  }

  function handleDescriptionBlur() {
    const val = description.trim() || null
    if (val === task.description) return
    void patch({ description: val })
  }

  function handleDueDateChange(val: string) {
    setDueDate(val)
    void patch({ dueDate: val ? new Date(val).toISOString() : null })
  }

  // ── Tag helpers ─────────────────────────────────────────────────────────────

  const addTag = useCallback(async (name: string) => {
    const trimmed = name.trim().toLowerCase()
    if (!trimmed) return
    if (task.tags.includes(trimmed)) {
      setTagInput('')
      setShowSuggest(false)
      return
    }
    try {
      await fetch(`/api/tasks/${task.id}/tags`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name: trimmed }),
      })
      setTagInput('')
      setShowSuggest(false)
      onUpdate()
      void refreshTags()
    } catch { /* swallow */ }
  }, [task.id, task.tags, onUpdate, refreshTags])

  const removeTag = useCallback(async (name: string) => {
    try {
      await fetch(`/api/tasks/${task.id}/tags`, {
        method:  'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ name }),
      })
      onUpdate()
      void refreshTags()
    } catch { /* swallow */ }
  }, [task.id, onUpdate, refreshTags])

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault()
      const val = tagInput.trim()
      if (val) void addTag(val)
    } else if (e.key === 'Escape') {
      setTagInput('')
      setShowSuggest(false)
    } else if (e.key === 'Backspace' && tagInput === '' && task.tags.length > 0) {
      void removeTag(task.tags[task.tags.length - 1]!)
    }
  }

  // Filtered suggestions — exclude already-applied tags
  const suggestions = allTags
    .map(t => t.name)
    .filter(n => !task.tags.includes(n) && n.includes(tagInput.trim().toLowerCase()))
    .slice(0, 6)

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* ── Action bar ────────────────────────────────── */}
      <TaskActions task={task} onDone={onDone} onUpdate={onUpdate} />

      <div className="flex-1 overflow-y-auto p-6">

      {/* ── Top bar: status + save indicator ─────────── */}
      <div className="flex items-center gap-2 mb-4 min-h-[20px]">
        {task.status === 'done' && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700">
            done
          </span>
        )}
        <span className="ml-auto text-xs font-mono text-zinc-300">
          {saveState === 'saving' && 'Saving…'}
          {saveState === 'saved'  && '✓ Saved'}
          {saveState === 'error'  && '⚠ Error saving'}
        </span>
      </div>

      {/* ── Title ─────────────────────────────────────── */}
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        onBlur={handleTitleBlur}
        placeholder="Task title"
        className="w-full text-xl font-semibold text-zinc-900 bg-transparent border-0
                   outline-none focus:ring-0 placeholder-zinc-300 mb-4 leading-snug"
      />

      {/* ── Description ───────────────────────────────── */}
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        onBlur={handleDescriptionBlur}
        placeholder="Add notes…"
        rows={6}
        className="w-full text-sm text-zinc-600 bg-transparent border-0 outline-none
                   focus:ring-0 placeholder-zinc-300 resize-none leading-relaxed mb-4"
      />

      {/* ── Metadata ──────────────────────────────────── */}
      <div className="space-y-3 border-t border-zinc-100 pt-4">

        {/* Tags */}
        <div className="flex items-start gap-3">
          <span className="text-xs text-zinc-400 font-mono uppercase tracking-wide w-20 pt-1">
            Tags
          </span>

          <div className="flex-1 relative">
            {/* Chip row + input */}
            <div
              className="flex flex-wrap gap-1.5 items-center min-h-[28px] cursor-text"
              onClick={() => tagInputRef.current?.focus()}
            >
              {task.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 text-xs font-medium
                             px-2 py-0.5 rounded-full bg-violet-100 text-violet-700"
                >
                  {tag}
                  <button
                    onClick={e => { e.stopPropagation(); void removeTag(tag) }}
                    className="text-violet-400 hover:text-violet-700 leading-none"
                    title={`Remove ${tag}`}
                  >
                    ×
                  </button>
                </span>
              ))}

              <input
                ref={tagInputRef}
                type="text"
                value={tagInput}
                onChange={e => {
                  setTagInput(e.target.value)
                  setShowSuggest(e.target.value.trim().length > 0)
                }}
                onFocus={() => setShowSuggest(tagInput.trim().length > 0)}
                onBlur={() => setTimeout(() => setShowSuggest(false), 150)}
                onKeyDown={handleTagKeyDown}
                placeholder={task.tags.length === 0 ? 'Add tag…' : ''}
                className="flex-1 min-w-[80px] text-xs text-zinc-600 bg-transparent
                           border-0 outline-none focus:ring-0 placeholder-zinc-300"
              />
            </div>

            {/* Autocomplete dropdown */}
            {showSuggest && suggestions.length > 0 && (
              <ul className="absolute z-10 left-0 mt-1 w-48 bg-white border border-zinc-200
                             rounded-lg shadow-md overflow-hidden text-xs">
                {suggestions.map(s => (
                  <li key={s}>
                    <button
                      onMouseDown={e => { e.preventDefault(); void addTag(s) }}
                      className="w-full text-left px-3 py-1.5 hover:bg-violet-50
                                 text-zinc-700 hover:text-violet-700 transition-colors"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Due date */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 font-mono uppercase tracking-wide w-20">
            Due date
          </span>
          <input
            type="date"
            value={dueDate}
            onChange={e => handleDueDateChange(e.target.value)}
            className="text-sm text-zinc-700 bg-transparent border-0 outline-none
                       focus:ring-0 cursor-pointer"
          />
          {dueDate && (
            <button
              onClick={() => handleDueDateChange('')}
              className="text-xs text-zinc-300 hover:text-zinc-500 transition-colors"
              title="Clear due date"
            >
              ✕
            </button>
          )}
        </div>

        {/* Snooze info */}
        {task.snoozeUntil && new Date(task.snoozeUntil) > new Date() && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-zinc-400 font-mono uppercase tracking-wide w-20">
              Snoozed
            </span>
            <span className="text-sm text-zinc-500 flex items-center gap-1">
              <Clock size={13} /> Until {new Date(task.snoozeUntil).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
              })}
            </span>
          </div>
        )}

        {/* Folder */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-zinc-400 font-mono uppercase tracking-wide w-20">
            Folder
          </span>
          <span className="text-xs text-zinc-500 flex items-center gap-1">
            {currentFolder
              ? <><Folder size={13} />{currentFolder.name}</>
              : <span className="text-zinc-300">Inbox</span>
            }
          </span>
        </div>

        {/* Created */}
        <div className="flex items-center gap-3 pt-1">
          <span className="text-xs text-zinc-300 font-mono uppercase tracking-wide w-20">
            Created
          </span>
          <span className="text-xs text-zinc-300 font-mono">
            {new Date(task.createdAt).toLocaleDateString('en-GB', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          </span>
        </div>

      </div>
      </div> {/* end scrollable content */}
    </div>
  )
}

export function TaskDetailEmpty() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 text-center px-8">
      <ClipboardList size={40} className="text-zinc-200" strokeWidth={1.25} />
      <div className="space-y-1">
        <p className="text-zinc-500 text-sm font-medium select-none">Nothing selected</p>
        <p className="text-zinc-400 text-xs select-none leading-relaxed">
          Pick a task from the list, or press{' '}
          <kbd className="bg-zinc-100 text-zinc-500 rounded px-1 py-0.5 font-mono text-[10px]">c</kbd>
          {' '}to create one
        </p>
      </div>
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDateInput(dateStr: string | null): string {
  if (!dateStr) return ''
  return dateStr.split('T')[0] ?? ''
}
