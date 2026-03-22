'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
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

          {/* List body — filled in M2.2 */}
          <div className="flex-1 overflow-y-auto">
            {current.error ? (
              <div className="p-4 text-sm text-red-500">{current.error}</div>
            ) : !current.loading && current.tasks.length === 0 ? (
              <div className="p-8 text-center text-gray-400 text-sm">
                {view === 'inbox' ? 'Inbox zero 🎉' : 'Nothing here yet.'}
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {current.tasks.map(task => (
                  <div
                    key={task.id}
                    onClick={() => setSelectedTask(task)}
                    className={`
                      px-4 py-3 cursor-pointer text-sm transition-colors
                      ${selectedTask?.id === task.id
                        ? 'bg-blue-50 border-l-2 border-blue-500'
                        : 'hover:bg-gray-50 border-l-2 border-transparent'
                      }
                    `}
                  >
                    <p className="font-medium text-gray-800 truncate">{task.title}</p>
                    {task.description && (
                      <p className="text-gray-400 truncate text-xs mt-0.5">
                        {task.description.slice(0, 80)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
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
