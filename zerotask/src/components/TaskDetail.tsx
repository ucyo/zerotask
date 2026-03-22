'use client'

import { useState, useEffect } from 'react'
import type { ClientTask } from '@/types/client'
import { TaskActions } from './TaskActions'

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
  const [parentTitle, setParentTitle] = useState<string | null>(null)

  // Reset fields when selected task changes
  useEffect(() => {
    setTitle(task.title)
    setDescription(task.description ?? '')
    setDueDate(toDateInput(task.dueDate))
    setSaveState('idle')
  }, [task.id]) // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch parent task title if linked
  useEffect(() => {
    if (!task.parentId) { setParentTitle(null); return }
    fetch(`/api/tasks/${task.parentId}`)
      .then(r => r.json())
      .then((data: { data?: ClientTask }) => setParentTitle(data.data?.title ?? null))
      .catch(() => setParentTitle(null))
  }, [task.parentId])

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

  return (
    <div className="h-full flex flex-col overflow-hidden">

      {/* ── Action bar ────────────────────────────────── */}
      <TaskActions task={task} onDone={onDone} onUpdate={onUpdate} />

      <div className="flex-1 overflow-y-auto p-6">

      {/* ── Top bar: tag + save indicator ─────────────── */}
      <div className="flex items-center gap-2 mb-5 min-h-[20px]">
        {task.tag === 'waiting' && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
            waiting
          </span>
        )}
        {task.tag === 'reference' && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
            reference
          </span>
        )}
        {task.status === 'done' && !task.tag && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-green-100 text-green-700">
            done
          </span>
        )}
        <span className="ml-auto text-xs font-mono text-gray-300">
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
        className="w-full text-xl font-semibold text-gray-900 bg-transparent border-0
                   outline-none focus:ring-0 placeholder-gray-300 mb-4 leading-snug"
      />

      {/* ── Description ───────────────────────────────── */}
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        onBlur={handleDescriptionBlur}
        placeholder="Add notes…"
        rows={6}
        className="w-full text-sm text-gray-600 bg-transparent border-0 outline-none
                   focus:ring-0 placeholder-gray-300 resize-none leading-relaxed mb-4"
      />

      {/* ── Metadata ──────────────────────────────────── */}
      <div className="space-y-3 border-t border-gray-100 pt-4">

        {/* Due date */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-gray-400 font-mono uppercase tracking-wide w-20">
            Due date
          </span>
          <input
            type="date"
            value={dueDate}
            onChange={e => handleDueDateChange(e.target.value)}
            className="text-sm text-gray-700 bg-transparent border-0 outline-none
                       focus:ring-0 cursor-pointer"
          />
          {dueDate && (
            <button
              onClick={() => handleDueDateChange('')}
              className="text-xs text-gray-300 hover:text-gray-500 transition-colors"
              title="Clear due date"
            >
              ✕
            </button>
          )}
        </div>

        {/* Snooze info */}
        {task.snoozeUntil && new Date(task.snoozeUntil) > new Date() && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-mono uppercase tracking-wide w-20">
              Snoozed
            </span>
            <span className="text-sm text-gray-500 flex items-center gap-1">
              🕐 Until {new Date(task.snoozeUntil).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
              })}
            </span>
          </div>
        )}

        {/* Parent task */}
        {task.parentId && parentTitle && (
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-400 font-mono uppercase tracking-wide w-20">
              Origin
            </span>
            <span className="text-sm text-blue-500 hover:underline cursor-pointer">
              ↑ {parentTitle}
            </span>
          </div>
        )}

        {/* Created */}
        <div className="flex items-center gap-3 pt-1">
          <span className="text-xs text-gray-300 font-mono uppercase tracking-wide w-20">
            Created
          </span>
          <span className="text-xs text-gray-300 font-mono">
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
    <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
      <p className="text-gray-300 text-sm select-none">No task selected</p>
      <p className="text-gray-200 text-xs select-none">Click a task to view details</p>
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toDateInput(dateStr: string | null): string {
  if (!dateStr) return ''
  return dateStr.split('T')[0] ?? ''
}
