'use client'

import { Clock, Folder } from 'lucide-react'
import type { ClientTask } from '@/types/client'

type Props = {
  task:        ClientTask
  selected:    boolean
  onSelect:    () => void
  folderName?: string | null
}

export function SnoozedListItem({ task, selected, onSelect, folderName }: Props) {
  const snoozeUntil = task.snoozeUntil ?? ''
  const label       = formatResurface(snoozeUntil)
  const urgency     = urgencyClass(snoozeUntil)

  return (
    <div
      onClick={onSelect}
      className={`
        px-4 py-3 cursor-pointer border-l-2 transition-colors duration-150
        ${selected
          ? 'bg-indigo-50 border-indigo-500'
          : 'border-transparent hover:bg-zinc-50'
        }
      `}
    >
      {/* Resurface date — primary, prominent */}
      <div className={`flex items-center gap-1.5 text-sm font-semibold ${urgency} mb-1`}>
        <Clock size={13} />
        <span>{label}</span>
      </div>

      {/* Task title — secondary */}
      <p className={`text-sm truncate leading-snug
        ${selected ? 'text-indigo-900 font-medium' : 'text-zinc-700'}`}>
        {task.title}
      </p>

      {/* Description snippet */}
      {task.description && (
        <p className="text-xs text-zinc-400 truncate mt-0.5">
          {task.description.slice(0, 80)}
        </p>
      )}

      {/* Tag chips + folder badge */}
      {(task.tags.length > 0 || folderName) && (
        <div className="flex flex-wrap gap-1 mt-1">
          {task.tags.map(tag => (
            <span
              key={tag}
              className="text-xs font-medium px-1.5 py-0.5 rounded-full
                         bg-violet-100 text-violet-700 leading-none"
            >
              {tag}
            </span>
          ))}
          {folderName && (
            <span className="text-xs font-medium px-1.5 py-0.5 rounded-full
                             bg-indigo-100 text-indigo-700 leading-none
                             flex items-center gap-0.5">
              <Folder size={10} />{folderName}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function urgencyClass(snoozeUntil: string): string {
  const days = daysUntil(snoozeUntil)
  if (days <= 1) return 'text-orange-600'
  if (days <= 3) return 'text-amber-500'
  if (days <= 7) return 'text-yellow-600'
  return 'text-gray-500'
}

function formatResurface(snoozeUntil: string): string {
  if (!snoozeUntil) return 'Unknown'
  const d    = new Date(snoozeUntil)
  const days = daysUntil(snoozeUntil)
  const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

  let day: string
  if (days === 0)      day = 'Today'
  else if (days === 1) day = 'Tomorrow'
  else                 day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })

  return `${day} at ${time}`
}

function daysUntil(snoozeUntil: string): number {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return Math.max(0, Math.round((new Date(snoozeUntil).getTime() - today.getTime()) / 86_400_000))
}
