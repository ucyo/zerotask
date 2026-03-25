'use client'

import type { TagInfo } from '@/hooks/useTags'
import type { ClientFolder } from '@/types/client'

type Props = {
  view:             'inbox' | 'done' | 'snoozed' | 'tag' | 'folder' | 'next'
  onViewChange:     (view: 'inbox' | 'done' | 'snoozed' | 'next') => void
  selectedTag:      string | null
  onTagSelect:      (name: string) => void
  tags:             TagInfo[]
  selectedFolderId:  string | null
  onFolderSelect:   (folder: ClientFolder) => void
  onFolderEdit:     (folder: ClientFolder) => void
  onFolderDelete:   (folder: ClientFolder) => void
  onFolderCreate:   () => void
  folders:          ClientFolder[]
  folderTaskCounts:  Record<string, number>
  deleteConfirmId:   string | null
  inboxCount:       number
  doneCount:        number
  snoozedCount:     number
  onCompose:        () => void
}

export function Sidebar({
  view,
  onViewChange,
  selectedTag,
  onTagSelect,
  tags,
  selectedFolderId,
  onFolderSelect,
  onFolderEdit,
  onFolderDelete,
  onFolderCreate,
  folders,
  folderTaskCounts,
  deleteConfirmId,
  inboxCount,
  doneCount,
  snoozedCount,
  onCompose,
}: Props) {
  return (
    <aside className="flex flex-col w-full h-full bg-gray-900 text-gray-300 flex-shrink-0 select-none">

      {/* App name */}
      <div className="px-4 py-4 border-b border-gray-700">
        <span className="text-white font-semibold tracking-wide text-sm font-mono">
          ZeroTask
        </span>
      </div>

      {/* Compose + New Folder buttons */}
      <div className="px-3 pt-3 space-y-1.5">
        <button
          onClick={onCompose}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md
                     bg-blue-500 hover:bg-blue-400 text-white text-sm font-medium
                     transition-colors duration-75"
        >
          <span className="text-base leading-none">✏</span>
          New task
        </button>
        <button
          onClick={onFolderCreate}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md
                     border border-gray-700 text-gray-400 hover:bg-gray-800 hover:text-gray-200
                     text-sm font-medium transition-colors duration-75"
        >
          <span className="text-xs leading-none">📁</span>
          New folder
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
        <NavItem
          label="Next"
          count={0}
          active={view === 'next'}
          onClick={() => onViewChange('next')}
          icon="⚡"
        />

        {/* Folders section */}
        {folders.length > 0 && (
          <>
            <div className="pt-3 pb-1 px-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-600">
                Folders
              </span>
            </div>
            {folders.map(f => (
              <FolderNavItem
                key={f.id}
                folder={f}
                count={folderTaskCounts[f.id] ?? 0}
                active={view === 'folder' && selectedFolderId === f.id}
                confirmingDelete={deleteConfirmId === f.id}
                onClick={() => onFolderSelect(f)}
                onEdit={() => onFolderEdit(f)}
                onDelete={() => onFolderDelete(f)}
              />
            ))}
          </>
        )}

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

// ─── NavItem ──────────────────────────────────────────────────────────────────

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

// ─── FolderNavItem ────────────────────────────────────────────────────────────

function FolderNavItem({
  folder,
  count,
  active,
  confirmingDelete,
  onClick,
  onEdit,
  onDelete,
}: {
  folder:           ClientFolder
  count:            number
  active:           boolean
  confirmingDelete: boolean
  onClick:          () => void
  onEdit:           () => void
  onDelete:         () => void
}) {
  return (
    <div
      className={`
        group w-full flex items-center gap-1 px-3 py-2 rounded-md text-sm
        transition-colors duration-75 cursor-pointer
        ${confirmingDelete
          ? 'bg-red-900/40 text-red-300'
          : active
            ? 'bg-gray-700 text-white'
            : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
        }
      `}
      onClick={onClick}
    >
      <span className="text-xs leading-none flex-shrink-0">📁</span>
      <span className="flex-1 font-medium truncate">{folder.name}</span>
      {/* Confirm state: prominent red pill */}
      {confirmingDelete && (
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full
                     bg-red-500 text-white text-xs font-semibold animate-pulse"
          title="Click to confirm deletion"
        >
          🗑 Delete?
        </button>
      )}
      {/* Edit / delete icons — only visible on hover, hidden while confirming */}
      {!confirmingDelete && (
        <span className="flex-shrink-0 flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={e => { e.stopPropagation(); onEdit() }}
            className="p-0.5 rounded hover:text-white"
            title="Edit folder"
          >
            ✏
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete() }}
            className="p-0.5 rounded hover:text-red-400"
            title="Delete folder"
          >
            🗑
          </button>
        </span>
      )}
      {/* Count — always rightmost */}
      {!confirmingDelete && count > 0 && (
        <span className={`
          text-xs font-semibold rounded-full px-1.5 py-0.5 leading-none flex-shrink-0
          ${active ? 'bg-blue-500 text-white' : 'bg-gray-700 text-gray-300'}
        `}>
          {count}
        </span>
      )}
    </div>
  )
}
