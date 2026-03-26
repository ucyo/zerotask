'use client'

import { useState } from 'react'
import { CheckCircle2, Inbox } from 'lucide-react'
import type { ClientTask } from '@/types/client'
import { TaskTableRow } from './TaskTableRow'
import { TaskTreeModal } from './TaskTreeModal'

type Props = {
  tasks:         ClientTask[]
  selectedId:    string | null
  onSelect:      (task: ClientTask) => void
  onNavigate:    (task: ClientTask) => void
  loading:       boolean
  error:         string | null
  view:          'inbox' | 'done' | 'tag'
  renderHeader?: () => React.ReactNode
}

const DEFAULT_HEADER = (
  <tr className="border-b border-zinc-200 bg-white">
    <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">
      Title
    </th>
    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-24">
      Tag
    </th>
    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-28">
      Created
    </th>
    <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-28">
      Modified
    </th>
  </tr>
)

export function TaskTable({
  tasks, selectedId, onSelect, onNavigate, loading, error, view, renderHeader,
}: Props) {
  const [treeTask, setTreeTask] = useState<ClientTask | null>(null)
  // ── Loading ───────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="divide-y divide-zinc-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse flex gap-4">
            <div className="flex-1">
              <div className="h-3 bg-zinc-200 rounded w-3/4 mb-1.5" />
              <div className="h-2 bg-zinc-100 rounded w-1/2" />
            </div>
            <div className="h-3 bg-zinc-100 rounded w-16 mt-0.5" />
            <div className="h-3 bg-zinc-100 rounded w-16 mt-0.5" />
          </div>
        ))}
      </div>
    )
  }

  // ── Error ─────────────────────────────────────────────────────────────────
  if (error) {
    return <div className="p-4 text-sm text-red-500">{error}</div>
  }

  // ── Empty ─────────────────────────────────────────────────────────────────
  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center gap-3">
        {view === 'inbox' ? (
          <>
            <CheckCircle2 size={36} className="text-zinc-200" strokeWidth={1.25} />
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-500">Inbox zero</p>
              <p className="text-xs text-zinc-400">Nothing left to process. Nice work.</p>
            </div>
          </>
        ) : (
          <>
            <Inbox size={36} className="text-zinc-200" strokeWidth={1.25} />
            <div className="space-y-1">
              <p className="text-sm font-medium text-zinc-500">Nothing here yet</p>
              <p className="text-xs text-zinc-400">Tasks you complete will appear here.</p>
            </div>
          </>
        )}
      </div>
    )
  }

  // ── Table ─────────────────────────────────────────────────────────────────
  return (
    <>
    <table className="w-full table-fixed border-collapse">
      <thead className="sticky top-0 z-10">
        {renderHeader ? renderHeader() : DEFAULT_HEADER}
      </thead>
      <tbody>
        {tasks.map(task => (
          <TaskTableRow
            key={task.id}
            task={task}
            selected={task.id === selectedId}
            onSelect={() => onSelect(task)}
            onOpenTree={() => setTreeTask(task)}
          />
        ))}
      </tbody>
    </table>

    {treeTask && (
      <TaskTreeModal
        task={treeTask}
        onNavigate={task => { onNavigate(task); setTreeTask(null) }}
        onClose={() => setTreeTask(null)}
      />
    )}
  </>
  )
}
