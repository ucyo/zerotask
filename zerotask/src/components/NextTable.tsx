'use client'

import { useState } from 'react'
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
      <div className="divide-y divide-gray-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse flex gap-4">
            <div className="flex-1">
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-1.5" />
              <div className="h-2 bg-gray-100 rounded w-1/2" />
            </div>
            <div className="h-3 bg-gray-100 rounded w-20 mt-0.5" />
            <div className="h-3 bg-gray-100 rounded w-16 mt-0.5" />
          </div>
        ))}
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        <span className="text-4xl mb-3">✨</span>
        <p className="text-sm font-medium text-gray-600">All clear</p>
        <p className="text-xs text-gray-400 mt-1">No next actions across any folder.</p>
      </div>
    )
  }

  return (
    <>
      <table className="w-full table-fixed border-collapse">
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-gray-200 bg-white">
            <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
              Title
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-32">
              Folder
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">
              Tags
            </th>
            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide w-28">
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
                className={`cursor-pointer border-b border-gray-100 transition-colors duration-75
                  ${selected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
              >
                {/* Title + snippet */}
                <td className="px-4 py-2.5 min-w-0">
                  <div className="flex items-center gap-1.5 group/title">
                    {/* Depth indent hint */}
                    {depth > 0 && (
                      <span className="text-gray-300 text-xs flex-shrink-0 font-mono">
                        {'↳'.padStart(depth, ' ')}
                      </span>
                    )}
                    <p className={`text-sm font-medium truncate leading-snug flex-1
                      ${selected ? 'text-blue-900' : 'text-gray-800'}`}>
                      {task.title}
                    </p>
                    <button
                      onClick={e => { e.stopPropagation(); setTreeTask(task) }}
                      title="View task thread"
                      className="flex-shrink-0 bg-gray-100 text-gray-500 hover:bg-blue-100
                                 hover:text-blue-600 transition-colors duration-100
                                 text-xs font-semibold leading-none px-2 py-1 rounded-full"
                    >
                      ↕
                    </button>
                  </div>
                  {task.description && (
                    <p className="text-xs text-gray-400 truncate mt-0.5 leading-snug">
                      {task.description.slice(0, 80)}
                    </p>
                  )}
                </td>

                {/* Folder badge */}
                <td className="px-3 py-2.5 w-32">
                  <span className="inline-flex items-center gap-1 text-xs font-medium
                                   px-1.5 py-0.5 rounded-full bg-blue-100 text-blue-700
                                   leading-none whitespace-nowrap max-w-full truncate">
                    <span className="text-[10px]">📁</span>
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
                    <span className="text-xs text-gray-200">—</span>
                  )}
                </td>

                {/* Modified */}
                <td className="px-3 py-2.5 w-28 whitespace-nowrap">
                  <span className={`text-xs font-mono
                    ${selected ? 'text-blue-400' : 'text-gray-400'}`}>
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
