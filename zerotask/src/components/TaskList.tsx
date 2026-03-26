'use client'

import type { ClientTask } from '@/types/client'
import { TaskListItem } from './TaskListItem'

type Props = {
  tasks:      ClientTask[]
  selectedId: string | null
  onSelect:   (task: ClientTask) => void
  loading:    boolean
  error:      string | null
  view:       'inbox' | 'done'
}

export function TaskList({ tasks, selectedId, onSelect, loading, error, view }: Props) {
  if (error) {
    return (
      <div className="p-4 text-sm text-red-500">{error}</div>
    )
  }

  if (loading) {
    return (
      <div className="divide-y divide-zinc-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse">
            <div className="h-3 bg-zinc-200 rounded w-3/4 mb-2" />
            <div className="h-2 bg-zinc-100 rounded w-1/2" />
          </div>
        ))}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        {view === 'inbox' ? (
          <>
            <span className="text-4xl mb-3">🎉</span>
            <p className="text-sm font-medium text-zinc-600">Inbox zero</p>
            <p className="text-xs text-zinc-400 mt-1">Nothing left to process.</p>
          </>
        ) : (
          <>
            <span className="text-4xl mb-3">📭</span>
            <p className="text-sm text-zinc-400">Nothing done yet.</p>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="divide-y divide-zinc-100">
      {tasks.map(task => (
        <TaskListItem
          key={task.id}
          task={task}
          selected={task.id === selectedId}
          onSelect={() => onSelect(task)}
        />
      ))}
    </div>
  )
}
