'use client'

import { useState } from 'react'
import { CheckCircle2, Bell, CornerDownLeft, Folder, CheckCheck } from 'lucide-react'
import { SnoozePopover } from './SnoozePopover'
import { FollowUpModal } from './FollowUpModal'
import { MoveFolderPopover } from './MoveFolderPopover'
import type { ClientTask } from '@/types/client'

type Props = {
  task:     ClientTask
  onDone:   () => void
  onUpdate: () => void
}

export function TaskActions({ task, onDone, onUpdate }: Props) {
  const [snoozeOpen,   setSnoozeOpen]   = useState(false)
  const [followUpOpen, setFollowUpOpen] = useState(false)
  const [moveOpen,     setMoveOpen]     = useState(false)
  const [busy,         setBusy]         = useState(false)

  async function markDone() {
    if (busy) return
    setBusy(true)
    await fetch(`/api/tasks/${task.id}/done`, { method: 'POST' })
    onDone()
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

  const isDone = task.status === 'done'

  return (
    <div className="flex items-center gap-1 px-4 py-2 border-b border-zinc-100 bg-white relative">

      {/* Mark Done */}
      {!isDone && (
        <ActionButton
          onClick={markDone}
          disabled={busy}
          title="Mark done (d)"
          className="text-green-700 hover:bg-green-50"
        >
          <CheckCircle2 size={13} /> Done
        </ActionButton>
      )}

      {/* Snooze */}
      {!isDone && (
        <div className="relative">
          <ActionButton
            onClick={() => setSnoozeOpen(o => !o)}
            disabled={busy}
            title="Snooze (s)"
            className="text-zinc-600 hover:bg-zinc-100"
          >
            <Bell size={13} /> Snooze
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
        title="Create follow-up (f)"
        className="text-zinc-600 hover:bg-violet-50 hover:text-violet-700"
      >
        <CornerDownLeft size={13} /> Follow-up
      </ActionButton>

      {/* Move to folder */}
      <div className="relative">
        <ActionButton
          onClick={() => setMoveOpen(o => !o)}
          disabled={busy}
          title="Move to folder"
          className="text-zinc-600 hover:bg-zinc-100"
        >
          <Folder size={13} /> Move
        </ActionButton>
        {moveOpen && (
          <MoveFolderPopover
            taskId={task.id}
            onMoved={onUpdate}
            onClose={() => setMoveOpen(false)}
          />
        )}
      </div>

      {/* Done badge (when in done view) */}
      {isDone && (
        <span className="flex items-center gap-1 text-xs text-green-600 font-medium px-2 py-1">
          <CheckCheck size={13} /> Completed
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
  children, onClick, disabled, title, className,
}: {
  children:  React.ReactNode
  onClick:   () => void
  disabled:  boolean
  title:     string
  className: string
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`
        flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium
        transition-colors duration-100 disabled:opacity-40 ${className}
      `}
    >
      {children}
    </button>
  )
}
