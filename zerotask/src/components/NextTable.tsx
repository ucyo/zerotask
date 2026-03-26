'use client'

import { useState } from 'react'
import { Folder } from 'lucide-react'
import type { ClientNextTask, ClientTask } from '@/types/client'
import { TaskTreeModal } from './TaskTreeModal'

type Props = {
  items:      ClientNextTask[]
  selectedId: string | null
  onSelect:   (task: ClientTask) => void
  loading:    boolean
}

export function NextTable({ items, selectedId, onSelect, loading }: Props) {
  const [treeTask, setTreeTask] = useState<ClientTask | null>(null)

  if (loading) {
    return (
      <div className="divide-y divide-zinc-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse flex gap-4">
            <div className="flex-1">
              <div className="h-3 bg-zinc-200 rounded w-3/4 mb-1.5" />
              <div className="h-2 bg-zinc-100 rounded w-1/2" />
            </div>
            <div className="h-3 bg-zinc-100 rounded w-20 mt-0.5" />
            <div className="h-3 bg-zinc-100 rounded w-16 mt-0.5" />
          </div>
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        <span className="text-4xl mb-3">✨</span>
        <p className="text-sm font-medium text-zinc-600">All clear</p>
        <p className="text-xs text-zinc-400 mt-1">No next actions across any folder.</p>
      </div>
    )
  }

  return (
    <>
      <table className="w-full table-fixed border-collapse">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-zinc-200 bg-white">
            <th className="px-4 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide">
              Title
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-32">
              Folder
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-28">
              Tags
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-zinc-500 uppercase tracking-wide w-28">
              Modified
            </th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ task, folder, depth }) => {
            const selected = task.id === selectedId
            return (
              <tr
                key={task.id}
                onClick={() => onSelect(task)}
                className={`cursor-pointer border-b border-zinc-100 transition-colors duration-150
                  ${selected ? 'bg-indigo-50' : 'hover:bg-zinc-50'}`}
              >
                {/* Title + snippet */}
                <td className="px-4 py-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 group/title">
                    {/* Depth indent hint */}
                    {depth > 0 && (
                      <span className="text-zinc-300 text-xs flex-shrink-0 font-mono">
                        {'↳'.padStart(depth, ' ')}
                      </span>
                    )}
                    <p className={`text-sm font-semibold truncate leading-snug flex-1
                      ${selected ? 'text-indigo-900' : 'text-zinc-800'}`}>
                      {task.title}
                    </p>
                    <button
                      onClick={e => { e.stopPropagation(); setTreeTask(task) }}
                      title="View task thread"
                      className="flex-shrink-0 bg-zinc-100 text-zinc-500 hover:bg-indigo-100
                                 hover:text-indigo-600 transition-colors duration-100
                                 text-xs font-semibold leading-none px-2 py-1 rounded-full"
                    >
                      ↕
                    </button>
                  </div>
                  {task.description && (
                    <p className="text-xs text-zinc-400 truncate mt-0.5 leading-snug">
                      {task.description.slice(0, 80)}
                    </p>
                  )}
                </td>

                {/* Folder badge */}
                <td className="px-3 py-2.5 w-32">
                  <span className="inline-flex items-center gap-1 text-xs font-medium
                                   px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700
                                   leading-none whitespace-nowrap max-w-full truncate">
                    <Folder size={10} />
                    <span className="truncate">{folder.name}</span>
                  </span>
                </td>

                {/* Tags */}
                <td className="px-3 py-2.5 w-28">
                  {task.tags.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {task.tags.map(tag => (
                        <span key={tag}
                          className="text-xs font-medium px-1.5 py-0.5 rounded-full
                                     bg-violet-100 text-violet-700 leading-none whitespace-nowrap">
                          {tag}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-zinc-200">—</span>
                  )}
                </td>

                {/* Modified */}
                <td className="px-3 py-2.5 w-28 whitespace-nowrap">
                  <span className={`text-xs font-mono
                    ${selected ? 'text-indigo-400' : 'text-zinc-400'}`}>
                    {formatDate(task.updatedAt)}
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {treeTask && (
        <TaskTreeModal
          task={treeTask}
          onNavigate={task => { onSelect(task); setTreeTask(null) }}
          onClose={() => setTreeTask(null)}
        />
      )}
    </>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const d     = new Date(dateStr)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff  = Math.floor((d.getTime() - today.getTime()) / 86_400_000)
  const time  = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  if (diff === 0)  return time
  if (diff === -1) return `Yesterday ${time}`
  if (d.getFullYear() === new Date().getFullYear())
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })
}
