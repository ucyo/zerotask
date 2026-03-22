'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { TaskList } from './TaskList'
import { TaskDetail, TaskDetailEmpty } from './TaskDetail'
import { QuickCapture } from './QuickCapture'
import { useTasks } from '@/hooks/useTasks'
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

  const inbox = useTasks('inbox')
  const done  = useTasks('done')

  const current = view === 'inbox' ? inbox : done

  function handleViewChange(next: 'inbox' | 'done') {
    setView(next)
    setSelectedTask(null)
  }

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
            {current.loading && (
              <span className="text-xs text-gray-400">loading…</span>
            )}
          </div>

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
      {/* Quick capture modal */}
      {showCapture && (
        <QuickCapture
          onCreated={() => { inbox.refresh(); done.refresh() }}
          onClose={() => setShowCapture(false)}
        />
      )}

    </div>
  )
}
