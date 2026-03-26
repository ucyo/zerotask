'use client'

import { useEffect, useRef, useState } from 'react'

type Props = {
  onSnooze: (until: Date) => void
  onClose:  () => void
  modal?:   boolean   // render as a centered modal overlay (for keyboard shortcut)
}

export function SnoozePopover({ onSnooze, onClose, modal = false }: Props) {
  const ref                     = useRef<HTMLDivElement>(null)
  const [custom, setCustom]     = useState('')

  // Close on outside click (popover mode)
  useEffect(() => {
    if (modal) return
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose()
    }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [onClose, modal])

  // Close on Escape
  useEffect(() => {
    function handle(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [onClose])

  function pick(d: Date) { onSnooze(d); onClose() }

  const panel = (
    <div
      ref={ref}
      className={modal
        ? 'bg-white rounded-xl shadow-xl p-4 w-64 text-sm'
        : 'absolute top-full mt-1 left-0 z-50 bg-white border border-zinc-200 rounded-lg shadow-lg p-3 w-52 text-sm'
      }
    >
      <p className="text-xs text-zinc-400 font-mono uppercase tracking-wide mb-2">
        Snooze until…
      </p>

      <div className="space-y-1">
        <QuickOption label="Later today"  onClick={() => pick(hoursFromNow(3))} />
        <QuickOption label="Tomorrow 9am" onClick={() => pick(tomorrowAt(9))} />
        <QuickOption label="In 3 days"    onClick={() => pick(daysFromNow(3))} />
        <QuickOption label="Next week"    onClick={() => pick(daysFromNow(7))} />
      </div>

      <div className="mt-3 pt-3 border-t border-zinc-100">
        <label className="text-xs text-zinc-400 block mb-1">Custom date</label>
        <div className="flex gap-1">
          <input
            type="date"
            value={custom}
            onChange={e => setCustom(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            className="flex-1 text-xs border border-zinc-200 rounded px-2 py-1 outline-none"
          />
          <button
            onClick={() => { if (custom) pick(new Date(custom)) }}
            disabled={!custom}
            className="text-xs bg-zinc-800 text-white rounded px-2 py-1
                       disabled:opacity-30 hover:bg-zinc-700 transition-colors"
          >
            Set
          </button>
        </div>
      </div>
    </div>
  )

  if (modal) {
    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm"
        onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
      >
        {panel}
      </div>
    )
  }

  return panel
}

function QuickOption({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left px-2 py-1.5 rounded text-zinc-700 text-sm
                 hover:bg-zinc-50 transition-colors"
    >
      {label}
    </button>
  )
}

// ─── Date helpers ─────────────────────────────────────────────────────────────

function hoursFromNow(h: number): Date {
  return new Date(Date.now() + h * 3_600_000)
}

function tomorrowAt(hour: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  d.setHours(hour, 0, 0, 0)
  return d
}

function daysFromNow(n: number): Date {
  const d = new Date()
  d.setDate(d.getDate() + n)
  d.setHours(9, 0, 0, 0)
  return d
}
