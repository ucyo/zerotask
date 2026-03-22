'use client'

import { useState } from 'react'
import { SnoozePopover } from './SnoozePopover'
import { FollowUpModal } from './FollowUpModal'
import type { ClientTask } from '@/types/client'

type Props = {
  task:     ClientTask
  onDone:   () => void
  onUpdate: () => void
}

export function TaskActions({ task, onDone, onUpdate }: Props) {
  const [snoozeOpen,   setSnoozeOpen]   = useState(false)
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [busy,         setBusy]         = useState(false)

  async function markDone() {
    if (busy) return
    setBusy(true)
    await fetch(`/api/tasks/${task.id}/done`, { method: 'POST' })
    onDone()   // clears selection + refreshes
    setBusy(false)
  }

  async function setTag(tag: 'waiting' | 'reference' | null) {
    if (busy) return
    setBusy(true)
    await fetch(`/api/tasks/${task.id}/tag`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ tag }),
    })
    onUpdate()
    setBusy(false)
  }

  async function snooze(until: Date) {
    if (busy) return
    setBusy(true)
    await fetch(`/api/tasks/${task.id}/snooze`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ until: until.toISOString() }),
    })
    onUpdate()
    setBusy(false)
  }

  const isDone    = task.status === 'done'
  const isWaiting = task.tag === 'waiting'

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-gray-100 bg-white relative">

      {/* Mark Done */}
      {!isDone && (
        <ActionButton
          onClick={markDone}
          disabled={busy}
          active={false}
          title="Mark done (e)"
          className="text-green-700 hover:bg-green-50"
        >
          ✓ Done
        </ActionButton>
      )}

      {/* Waiting — toggles */}
      {!isDone && (
        <ActionButton
          onClick={() => setTag(isWaiting ? null : 'waiting')}
          disabled={busy}
          active={isWaiting}
          title="Tag as waiting (w)"
          className={isWaiting
            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
            : 'text-gray-600 hover:bg-amber-50 hover:text-amber-700'
          }
        >
          ⏳ Waiting
        </ActionButton>
      )}

      {/* Reference */}
      {!isDone && (
        <ActionButton
          onClick={() => setTag('reference')}
          disabled={busy}
          active={false}
          title="Tag as reference — moves to done (f)"
          className="text-gray-600 hover:bg-blue-50 hover:text-blue-700"
        >
          📌 Reference
        </ActionButton>
      )}

      {/* Snooze */}
      {!isDone && (
        <div className="relative">
          <ActionButton
            onClick={() => setSnoozeOpen(o => !o)}
            disabled={busy}
            active={snoozeOpen}
            title="Snooze (s)"
            className="text-gray-600 hover:bg-gray-100"
          >
            🔔 Snooze
          </ActionButton>
          {snoozeOpen && (
            <SnoozePopover
              onSnooze={snooze}
              onClose={() => setSnoozeOpen(false)}
            />
          )}
        </div>
      )}

      {/* Follow-up */}
      <ActionButton
        onClick={() => setFollowUpOpen(true)}
        disabled={busy}
        active={false}
        title="Create follow-up (r)"
        className="text-gray-600 hover:bg-purple-50 hover:text-purple-700"
      >
        ↩ Follow-up
      </ActionButton>

      {/* Done badge (when in done view) */}
      {isDone && (
        <span className="text-xs text-green-600 font-medium px-2 py-1">
          ✓ Completed
        </span>
      )}

      {/* Follow-up modal */}
      {followUpOpen && (
        <FollowUpModal
          parentTask={task}
          onCreated={() => onUpdate()}
          onClose={() => setFollowUpOpen(false)}
        />
      )}

    </div>
  )
}

// ─── Shared button ────────────────────────────────────────────────────────────

function ActionButton({
  children, onClick, disabled, active, title, className,
}: {
  children:  React.ReactNode
  onClick:   () => void
  disabled:  boolean
  active:    boolean
  title:     string
  className: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium
        transition-colors duration-75 disabled:opacity-40
        ${active ? '' : ''} ${className}
      `}
    >
      {children}
    </button>
  )
}
