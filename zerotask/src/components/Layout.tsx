'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { TaskList } from './TaskList'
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
  const [view, setView]               = useState<'inbox' | 'done'>('inbox')
  const [selectedTask, setSelectedTask] = useState<ClientTask | null>(null)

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
        <div className="flex-1 flex flex-col overflow-y-auto bg-gray-50">
          {selectedTask ? (
            <div className="p-8">
              <h1 className="text-xl font-semibold text-gray-900">{selectedTask.title}</h1>
              {selectedTask.description && (
                <p className="mt-2 text-gray-600 text-sm">{selectedTask.description}</p>
              )}
              <p className="mt-4 text-xs text-gray-400 font-mono">
                Detail pane — coming in M3
              </p>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <p className="text-gray-400 text-sm select-none">
                Select a task to view details
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  )
}
