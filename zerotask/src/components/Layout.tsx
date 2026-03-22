'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { TaskList } from './TaskList'
import { TaskDetail, TaskDetailEmpty } from './TaskDetail'
import { QuickCapture } from './QuickCapture'
import { FollowUpModal } from './FollowUpModal'
import { SnoozePopover } from './SnoozePopover'
import { ShortcutsHelp } from './ShortcutsHelp'
import { useTasks } from '@/hooks/useTasks'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import type { ClientTask } from '@/types/client'

export type LayoutState = {
  view:           'inbox' | 'done'
  selectedTask:   ClientTask | null
  setView:        (v: 'inbox' | 'done') => void
  setSelectedTask:(t: ClientTask | null) => void
  refresh:        () => void
  tasks:          ClientTask[]
  loading:        boolean
}

export function Layout() {
  const [view,          setView]          = useState<'inbox' | 'done'>('inbox')
  const [selectedTask,  setSelectedTask]  = useState<ClientTask | null>(null)
  const [showCapture,   setShowCapture]   = useState(false)
  const [showSnooze,      setShowSnooze]      = useState(false)
  const [showFollowUp,    setShowFollowUp]    = useState(false)
  const [showHelp,        setShowHelp]        = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const inbox = useTasks('inbox')
  const done  = useTasks('done')

  const current = view === 'inbox' ? inbox : done

  function handleViewChange(next: 'inbox' | 'done') {
    setView(next)
    setSelectedTask(null)
  }

  // ── Dynamic page title ───────────────────────────────────────────────────────
  useEffect(() => {
    const n = inbox.tasks.length
    document.title = n > 0 ? `ZeroTask — Inbox (${n})` : 'ZeroTask — Inbox'
  }, [inbox.tasks.length])

  // Tasks that have returned from snooze (snoozeUntil is in the past but set)
  const resurfaced = view === 'inbox'
    ? inbox.tasks.filter(t => t.snoozeUntil !== null && new Date(t.snoozeUntil) <= new Date())
    : []
  const showBanner = resurfaced.length > 0 && !bannerDismissed

  // ── Keyboard shortcut actions ────────────────────────────────────────────────

  function navigate(dir: 'up' | 'down') {
    const list = current.tasks
    if (list.length === 0) return
    const idx  = selectedTask ? list.findIndex(t => t.id === selectedTask.id) : -1
    const next = dir === 'down'
      ? Math.min(idx + 1, list.length - 1)
      : Math.max(idx - 1, 0)
    setSelectedTask(list[next] ?? null)
  }

  async function kbdMarkDone() {
    if (!selectedTask) return
    await fetch(`/api/tasks/${selectedTask.id}/done`, { method: 'POST' })
    setSelectedTask(null)
    inbox.refresh(); done.refresh()
  }

  async function kbdToggleWaiting() {
    if (!selectedTask) return
    const tag = selectedTask.tag === 'waiting' ? null : 'waiting'
    await fetch(`/api/tasks/${selectedTask.id}/tag`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag }),
    })
    inbox.refresh(); done.refresh()
  }

  async function kbdReference() {
    if (!selectedTask) return
    await fetch(`/api/tasks/${selectedTask.id}/tag`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tag: 'reference' }),
    })
    inbox.refresh(); done.refresh()
  }

  useKeyboardShortcuts({
    c: () => setShowCapture(true),
    d: () => void kbdMarkDone(),
    w: () => void kbdToggleWaiting(),
    r: () => void kbdReference(),
    s: () => { if (selectedTask) setShowSnooze(true) },
    f: () => { if (selectedTask) setShowFollowUp(true) },
    j: () => navigate('down'),
    k: () => navigate('up'),
    '?': () => setShowHelp(true),
  })

  return (
    <div className="flex h-screen overflow-hidden bg-white">

      {/* ── Sidebar ─────────────────────────────────── */}
      <Sidebar
        view={view}
        onViewChange={handleViewChange}
        inboxCount={inbox.tasks.length}
        doneCount={done.tasks.length}
        onCompose={() => setShowCapture(true)}
      />

      {/* ── Right side: list on top, detail below ────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Task list panel */}
        <div className="flex flex-col border-b border-gray-200 overflow-hidden" style={{ flex: '0 0 40%' }}>
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2 flex-shrink-0">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              {view === 'inbox' ? 'Inbox' : 'Done'}
            </h2>
            <span className={`ml-1 text-xs text-gray-400 font-mono transition-opacity duration-200
                             ${current.loading ? 'opacity-100' : 'opacity-0'}`}>
              ↻
            </span>
          </div>

          {/* Resurface banner */}
          {showBanner && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border-b border-amber-100 text-xs text-amber-700">
              <span>🔔</span>
              <span className="flex-1">
                {resurfaced.length === 1
                  ? '1 task returned from snooze'
                  : `${resurfaced.length} tasks returned from snooze`}
              </span>
              <button
                onClick={() => setBannerDismissed(true)}
                className="text-amber-400 hover:text-amber-600 font-medium"
              >
                ✕
              </button>
            </div>
          )}

          {/* Task list */}
          <div className="flex-1 overflow-y-auto">
            <TaskList
              tasks={current.tasks}
              selectedId={selectedTask?.id ?? null}
              onSelect={setSelectedTask}
              loading={current.loading}
              error={current.error}
              view={view}
            />
          </div>
        </div>

        {/* ── Detail panel ─────────────────────────────── */}
        <div className="flex-1 overflow-hidden bg-white">
          {selectedTask ? (
            <TaskDetail
              task={selectedTask}
              onUpdate={() => { inbox.refresh(); done.refresh() }}
              onDone={() => { setSelectedTask(null); inbox.refresh(); done.refresh() }}
              onNavigate={(task) => setSelectedTask(task)}
            />
          ) : (
            <TaskDetailEmpty />
          )}
        </div>

      </div>
      {/* Quick capture */}
      {showCapture && (
        <QuickCapture
          onCreated={() => { inbox.refresh(); done.refresh() }}
          onClose={() => setShowCapture(false)}
        />
      )}

      {/* Snooze modal (keyboard shortcut) */}
      {showSnooze && selectedTask && (
        <SnoozePopover
          modal
          onSnooze={async (until) => {
            await fetch(`/api/tasks/${selectedTask.id}/snooze`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ until: until.toISOString() }),
            })
            inbox.refresh(); done.refresh()
          }}
          onClose={() => setShowSnooze(false)}
        />
      )}

      {/* Follow-up modal (keyboard shortcut) */}
      {showFollowUp && selectedTask && (
        <FollowUpModal
          parentTask={selectedTask}
          onCreated={() => { inbox.refresh(); done.refresh() }}
          onClose={() => setShowFollowUp(false)}
        />
      )}

      {/* Shortcuts help */}
      {showHelp && <ShortcutsHelp onClose={() => setShowHelp(false)} />}

    </div>
  )
}
