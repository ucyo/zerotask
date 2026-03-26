'use client'

import type { ClientTask } from '@/types/client'

type Props = {
  task:     ClientTask
  selected: boolean
  onSelect: () => void
}

export function TaskListItem({ task, selected, onSelect }: Props) {
  const overdue  = isOverdue(task.dueDate)
  const dueLbl   = formatDueDate(task.dueDate)

  return (
    <div
      onClick={onSelect}
      className={`
        px-4 py-3 cursor-pointer border-l-2 transition-colors duration-75
        ${selected
          ? 'bg-indigo-50 border-indigo-500'
          : overdue
            ? 'bg-red-50 border-red-300 hover:bg-red-100'
            : 'border-transparent hover:bg-zinc-50'
        }
      `}
    >
      {/* Title row */}
      <div className="flex items-start gap-2">
        <p className={`flex-1 text-sm font-medium truncate leading-snug
          ${selected ? 'text-indigo-900' : 'text-zinc-800'}`}>
          {task.title}
        </p>

        {/* Tag chips */}
        {task.tags.map(tag => (
          <span
            key={tag}
            className="flex-shrink-0 text-xs font-medium px-1.5 py-0.5 rounded-full
              bg-violet-100 text-violet-700 leading-none"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Description snippet */}
      {task.description && (
        <p className="text-xs text-zinc-400 truncate mt-0.5 leading-snug">
          {task.description.slice(0, 80)}
        </p>
      )}

      {/* Due date */}
      {dueLbl && (
        <p className={`text-xs mt-1 font-mono leading-none
          ${overdue ? 'text-red-500 font-semibold' : 'text-zinc-400'}`}>
          {overdue ? '⚠ ' : ''}{dueLbl}
        </p>
      )}
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate) < startOfToday()
}

function formatDueDate(dueDate: string | null): string | null {
  if (!dueDate) return null
  const d     = new Date(dueDate)
  const today = startOfToday()
  const diff  = Math.round((d.getTime() - today.getTime()) / 86_400_000)

  if (diff < 0)  return `Due ${Math.abs(diff)}d ago`
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  return `Due ${d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`
}

function startOfToday(): Date {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}
