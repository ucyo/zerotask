'use client'

import { useEffect } from 'react'

type Props = { onClose: () => void }

const GROUPS = [
  {
    label: 'Navigation',
    shortcuts: [
      { key: 'j',   description: 'Select next task' },
      { key: 'k',   description: 'Select previous task' },
    ],
  },
  {
    label: 'Create',
    shortcuts: [
      { key: 'c',   description: 'New task (quick capture)' },
      { key: 'f',   description: 'Create follow-up for selected task' },
    ],
  },
  {
    label: 'Status',
    shortcuts: [
      { key: 'd',   description: 'Mark selected task done' },
      { key: 'w',   description: 'Tag as Waiting (toggle)' },
      { key: 'r',   description: 'Tag as Reference → moves to Done' },
    ],
  },
  {
    label: 'Schedule',
    shortcuts: [
      { key: 's',   description: 'Snooze selected task' },
    ],
  },
  {
    label: 'App',
    shortcuts: [
      { key: '?',   description: 'Show this help overlay' },
      { key: 'Esc', description: 'Close modal / dismiss' },
    ],
  },
]

export function ShortcutsHelp({ onClose }: Props) {
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if (e.key === 'Escape' || e.key === '?') onClose()
    }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-sm mx-4 overflow-hidden">

        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-700">Keyboard shortcuts</h2>
          <button
            onClick={onClose}
            className="text-gray-300 hover:text-gray-500 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Grouped shortcuts */}
        <div className="px-5 py-4 space-y-5">
          {GROUPS.map(group => (
            <div key={group.label}>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide font-mono mb-2">
                {group.label}
              </p>
              <div className="space-y-1.5">
                {group.shortcuts.map(({ key, description }) => (
                  <div key={key} className="flex items-center gap-3">
                    <kbd className="flex-shrink-0 w-8 text-center text-xs font-mono font-medium
                                   bg-gray-100 text-gray-600 rounded px-1.5 py-1 border border-gray-200">
                      {key}
                    </kbd>
                    <span className="text-sm text-gray-600">{description}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}
