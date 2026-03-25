'use client'

import type { TagInfo } from '@/hooks/useTags'

type Props = {
  view:          'inbox' | 'done' | 'snoozed' | 'tag'
  onViewChange:  (view: 'inbox' | 'done' | 'snoozed') => void
  selectedTag:   string | null
  onTagSelect:   (name: string) => void
  tags:          TagInfo[]
  inboxCount:    number
  doneCount:     number
  snoozedCount:  number
  onCompose:     () => void
}

export function Sidebar({
  view,
  onViewChange,
  selectedTag,
  onTagSelect,
  tags,
  inboxCount,
  doneCount,
  snoozedCount,
  onCompose,
}: Props) {
  return (
    <aside className="flex flex-col w-52 h-full bg-gray-900 text-gray-300 flex-shrink-0 select-none">

      {/* App name */}
      <div className="px-4 py-4 border-b border-gray-700">
        <span className="text-white font-semibold tracking-wide text-sm font-mono">
          ZeroTask
        </span>
      </div>

      {/* Compose button */}
      <div className="px-3 pt-3">
        <button
          onClick={onCompose}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md
                     bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium
                     transition-colors duration-75"
        >
          <span className="text-base leading-none">✏</span>
          New task
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        <NavItem
          label="Inbox"
          count={inboxCount}
          active={view === 'inbox'}
          onClick={() => onViewChange('inbox')}
        />
        <NavItem
          label="Snoozed"
          count={snoozedCount}
          active={view === 'snoozed'}
          onClick={() => onViewChange('snoozed')}
          icon="🕐"
        />
        <NavItem
          label="Done"
          count={doneCount}
          active={view === 'done'}
          onClick={() => onViewChange('done')}
        />

        {/* Tags section */}
        {tags.length > 0 && (
          <>
            <div className="pt-3 pb-1 px-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Tags
              </span>
            </div>
            {tags.map(t => (
              <NavItem
                key={t.name}
                label={`#${t.name}`}
                count={t.count}
                active={view === 'tag' && selectedTag === t.name}
                onClick={() => onTagSelect(t.name)}
              />
            ))}
          </>
        )}
      </nav>

      {/* Footer hint */}
      <div className="px-4 py-3 border-t border-gray-700 text-xs text-gray-500 font-mono">
        Press <kbd className="bg-gray-700 text-gray-300 rounded px-1">c</kbd> to compose
        · <kbd className="bg-gray-700 text-gray-300 rounded px-1">?</kbd> for help
      </div>
    </aside>
  )
}

function NavItem({
  label,
  count,
  active,
  onClick,
  icon,
}: {
  label:   string
  count:   number
  active:  boolean
  onClick: () => void
  icon?:   string
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left
        transition-colors duration-75
        ${active
          ? 'bg-gray-700 text-white'
          : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
        }
      `}
    >
      {icon && <span className="text-xs">{icon}</span>}
      <span className="flex-1 font-medium truncate">{label}</span>
      {count > 0 && (
        <span className={`
          text-xs font-semibold rounded-full px-2 py-0.5 leading-none flex-shrink-0
          ${active ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'}
        `}>
          {count}
        </span>
      )}
    </button>
  )
}
