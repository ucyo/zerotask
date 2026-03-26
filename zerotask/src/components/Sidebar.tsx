'use client'

import React from 'react'
import { Inbox, Clock, CheckCircle, Zap, FolderPlus, Folder, Tag, PenLine, Pencil, Trash2, Plus } from 'lucide-react'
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
    <aside className="flex flex-col w-full h-full bg-[#16151a] text-[#c4bfd4] flex-shrink-0 select-none">

      {/* App name */}
      <div className="px-4 py-4 border-b border-[#2a2736]">
        <span className="text-sm font-semibold tracking-wide font-mono">
          <span className="text-white">Zero</span><span className="text-indigo-400">Task</span>
        </span>
      </div>

      {/* Compose + New Folder buttons */}
      <div className="px-3 pt-3 space-y-1.5">
        <button
          onClick={onCompose}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md
                     bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-medium
                     shadow-sm transition-colors duration-75"
        >
          <PenLine size={14} />
          New task
        </button>
        <button
          onClick={onFolderCreate}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-md
                     border border-[#2a2736] text-[#9d98ae] hover:bg-[#211f28] hover:text-[#c4bfd4]
                     text-sm font-medium transition-colors duration-75"
        >
          <FolderPlus size={14} />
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
          icon={<Inbox size={14} />}
        />
        <NavItem
          label="Snoozed"
          count={snoozedCount}
          active={view === 'snoozed'}
          onClick={() => onViewChange('snoozed')}
          icon={<Clock size={14} />}
        />
        <NavItem
          label="Done"
          count={doneCount}
          active={view === 'done'}
          onClick={() => onViewChange('done')}
          icon={<CheckCircle size={14} />}
        />
        <NavItem
          label="Next"
          count={0}
          active={view === 'next'}
          onClick={() => onViewChange('next')}
          icon={<Zap size={14} />}
        />

        {/* Folders section */}
        <div className="pt-4 pb-1 px-3 flex items-center gap-1.5">
          <Folder size={11} className="text-[#6b6480]" />
          <span className="text-xs font-semibold uppercase tracking-wider text-[#6b6480] flex-1">
            Folders
          </span>
          <button
            onClick={onFolderCreate}
            title="New folder"
            className="p-0.5 rounded text-[#6b6480] hover:text-[#c4bfd4] hover:bg-[#211f28]
                       transition-colors duration-75"
          >
            <Plus size={13} />
          </button>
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

        {/* Tags section */}
        {tags.length > 0 && (
          <>
            <div className="pt-4 pb-1 px-3 flex items-center gap-1.5">
              <Tag size={11} className="text-[#6b6480]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6b6480]">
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
      <div className="px-4 py-3 border-t border-[#2a2736] text-xs text-[#6b6480] font-mono">
        Press <kbd className="bg-[#2e2b38] text-[#c4bfd4] rounded px-1">c</kbd> to compose
        · <kbd className="bg-[#2e2b38] text-[#c4bfd4] rounded px-1">?</kbd> for help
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
  icon?:   React.ReactNode
}) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-left
        transition-colors duration-75 border-l-2
        ${active
          ? 'bg-[#2e2b38] text-white border-indigo-400'
          : 'text-[#9d98ae] hover:bg-[#211f28] hover:text-[#c4bfd4] border-transparent'
        }
      `}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="flex-1 font-medium truncate">{label}</span>
      {count > 0 && (
        <span className={`
          text-xs font-semibold rounded-full px-2 py-0.5 leading-none flex-shrink-0
          ${active ? 'bg-indigo-500 text-white' : 'bg-[#2e2b38] text-[#9d98ae]'}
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
        border-l-2
        ${confirmingDelete
          ? 'bg-red-900/40 text-red-300 border-transparent'
          : active
            ? 'bg-[#2e2b38] text-white border-indigo-400'
            : 'text-[#9d98ae] hover:bg-[#211f28] hover:text-[#c4bfd4] border-transparent'
        }
      `}
      onClick={onClick}
    >
      <Folder size={13} className="flex-shrink-0 opacity-70" />
      <span className="flex-1 font-medium truncate">{folder.name}</span>
      {/* Confirm state: prominent red pill */}
      {confirmingDelete && (
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="flex-shrink-0 flex items-center gap-1 px-2 py-0.5 rounded-full
                     bg-red-500 text-white text-xs font-semibold animate-pulse"
          title="Click to confirm deletion"
        >
          <Trash2 size={10} /> Delete?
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
            <Pencil size={12} />
          </button>
          <button
            onClick={e => { e.stopPropagation(); onDelete() }}
            className="p-0.5 rounded hover:text-red-400"
            title="Delete folder"
          >
            <Trash2 size={12} />
          </button>
        </span>
      )}
      {/* Count — always rightmost */}
      {!confirmingDelete && count > 0 && (
        <span className={`
          text-xs font-semibold rounded-full px-1.5 py-0.5 leading-none flex-shrink-0
          ${active ? 'bg-indigo-500 text-white' : 'bg-[#2e2b38] text-[#9d98ae]'}
        `}>
          {count}
        </span>
      )}
    </div>
  )
}
