'use client'

import type { ClientTask } from '@/types/client'

type Props = {
  task:       ClientTask
  selected:   boolean
  onSelect:   () => void
  onOpenTree: () => void
}

export function TaskTableRow({ task, selected, onSelect, onOpenTree }: Props) {
  const overdue = isOverdue(task.dueDate)

  return (
    <tr
      onClick={onSelect}
      className={`
        cursor-pointer border-b border-gray-100 transition-colors duration-75
        ${selected
          ? 'bg-blue-50'
          : overdue
            ? 'bg-red-50 hover:bg-red-100'
            : 'hover:bg-gray-50'
        }
      `}
    >
      {/* Title + description snippet */}
      <td className="px-4 py-2.5 min-w-0">
        <div className="flex items-center gap-1.5 group/title">
          <p className={`text-sm font-medium truncate leading-snug flex-1
            ${selected ? 'text-blue-900' : 'text-gray-800'}`}>
            {task.title}
          </p>
          {/* Thread button */}
          <button
            onClick={e => { e.stopPropagation(); onOpenTree() }}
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

      {/* Tag */}
      <td className="px-3 py-2.5 w-24 whitespace-nowrap">
        {task.tag === 'waiting' && (
          <span className="text-xs font-medium px-1.5 py-0.5 rounded-full
                           bg-amber-100 text-amber-700 leading-none">
            waiting
          </span>
        )}
        {task.tag === 'reference' && (
          <span className="text-xs font-medium px-1.5 py-0.5 rounded-full
                           bg-blue-100 text-blue-700 leading-none">
            ref
          </span>
        )}
        {!task.tag && (
          <span className="text-xs text-gray-200">—</span>
        )}
      </td>

      {/* Created */}
      <td className="px-3 py-2.5 w-28 whitespace-nowrap">
        <span className="text-xs text-gray-400 font-mono">
          {formatDate(task.createdAt)}
        </span>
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

  if (d.getFullYear() === new Date().getFullYear()) {
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })
}

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(dueDate) < today
}
