'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { Bell, LayoutList, GitFork, Menu, X, ChevronLeft } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { TaskTable } from './TaskTable'
import { SortableHeader, type SortCol, type SortDir } from './SortableHeader'
import { SnoozedListItem } from './SnoozedListItem'
import { TaskDetail, TaskDetailEmpty } from './TaskDetail'
import { QuickCapture } from './QuickCapture'
import { FollowUpModal } from './FollowUpModal'
import { SnoozePopover } from './SnoozePopover'
import { ShortcutsHelp } from './ShortcutsHelp'
import { FolderModal } from './FolderModal'
import { FolderGraph } from './FolderGraph'
import { NextTable } from './NextTable'
import { useTasks } from '@/hooks/useTasks'
import { useTags } from '@/hooks/useTags'
import { useFolders } from '@/hooks/useFolders'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useDragResize } from '@/hooks/useDragResize'
import type { ClientTask, ClientFolder, ClientNextTask } from '@/types/client'

type View = 'inbox' | 'done' | 'snoozed' | 'tag' | 'folder' | 'next'

export function Layout() {
  const [view,              setView]              = useState<View>('inbox')
  const [selectedTag,       setSelectedTag]       = useState<string | null>(null)
  const [selectedFolderId,  setSelectedFolderId]  = useState<string | null>(null)
  const [selectedTask,      setSelectedTask]      = useState<ClientTask | null>(null)
  const [showCapture,       setShowCapture]       = useState(false)
  const [showSnooze,        setShowSnooze]        = useState(false)
  const [showFollowUp,      setShowFollowUp]      = useState(false)
  const [showHelp,          setShowHelp]          = useState(false)
  const [bannerDismissed,   setBannerDismissed]   = useState(false)
  const [sortCol,           setSortCol]           = useState<SortCol>('updatedAt')
  const [sortDir,           setSortDir]           = useState<SortDir>('desc')
  const [folderView,        setFolderView]        = useState<'table' | 'graph'>('table')

  // Resizable panels
  const [sidebarWidth,  onSidebarMouseDown] = useDragResize(208, 160, 480)
  const [listHeight,    onListMouseDown]    = useDragResize(320, 150, 700)

  // Mobile state
  const [sidebarOpen,    setSidebarOpen]    = useState(false)
  const [isMobileLayout, setIsMobileLayout] = useState(false)

  useEffect(() => {
    const mql = window.matchMedia('(max-width: 767px)')
    setIsMobileLayout(mql.matches)
    const handler = (e: MediaQueryListEvent) => {
      setIsMobileLayout(e.matches)
      if (!e.matches) setSidebarOpen(false)
    }
    mql.addEventListener('change', handler)
    return () => mql.removeEventListener('change', handler)
  }, [])

  // On mobile, close sidebar when view changes
  function handleViewChangeMobile(next: 'inbox' | 'done' | 'snoozed' | 'next') {
    handleViewChange(next)
    setSidebarOpen(false)
  }
  function handleTagSelectMobile(name: string) {
    handleTagSelect(name)
    setSidebarOpen(false)
  }
  function handleFolderSelectMobile(folder: ClientFolder) {
    handleFolderSelect(folder)
    setSidebarOpen(false)
  }

  // Folder modal state
  const [folderModalOpen,   setFolderModalOpen]   = useState(false)
  const [editingFolder,     setEditingFolder]     = useState<ClientFolder | undefined>()
  const [deleteConfirmId,   setDeleteConfirmId]   = useState<string | null>(null)

  // Folder task counts (folderId → count)
  const [folderTaskCounts, setFolderTaskCounts] = useState<Record<string, number>>({})

  const inbox       = useTasks('inbox')
  const done        = useTasks('done')
  const snoozed     = useTasks('snoozed')
  const tagTasks    = useTasks('tag',    selectedTag      ?? undefined)
  const folderTasks = useTasks('folder', selectedFolderId ?? undefined)

  const [nextItems,   setNextItems]   = useState<ClientNextTask[]>([])
  const [nextLoading, setNextLoading] = useState(false)

  const { tags,    refresh: refreshTags }    = useTags()
  const { folders, refresh: refreshFolders } = useFolders()



  const current = view === 'inbox'   ? inbox
                : view === 'done'    ? done
                : view === 'snoozed' ? snoozed
                : view === 'tag'     ? tagTasks
                : folderTasks

  // Derived: currently selected folder object
  const selectedFolder = folders.find(f => f.id === selectedFolderId) ?? null

  // ── Folder task counts ───────────────────────────────────────────────────────

  const refreshFolderCounts = useCallback(async (folderList: ClientFolder[]) => {
    if (folderList.length === 0) { setFolderTaskCounts({}); return }
    const results = await Promise.all(
      folderList.map(f =>
        fetch(`/api/tasks?folderId=${f.id}`)
          .then(r => r.json() as Promise<{ data: unknown[] }>)
          .then(j => [f.id, j.data?.length ?? 0] as [string, number])
          .catch(() => [f.id, 0] as [string, number])
      )
    )
    setFolderTaskCounts(Object.fromEntries(results))
  }, [])

  useEffect(() => { void refreshFolderCounts(folders) }, [folders, refreshFolderCounts])

  const refreshNext = useCallback(async () => {
    setNextLoading(true)
    try {
      const res  = await fetch('/api/tasks/next')
      const data = await res.json() as { data: ClientNextTask[] }
      setNextItems(data.data ?? [])
    } catch { /* swallow */ } finally {
      setNextLoading(false)
    }
  }, [])

  // Fetch next items whenever we enter the next view
  const prevView = useRef<View>('inbox')
  useEffect(() => {
    if (view === 'next' && prevView.current !== 'next') void refreshNext()
    prevView.current = view
  }, [view, refreshNext])

  // ── View navigation ──────────────────────────────────────────────────────────

  function handleViewChange(next: 'inbox' | 'done' | 'snoozed' | 'next') {
    setView(next)
    setSelectedTag(null)
    setSelectedFolderId(null)
    setSelectedTask(null)
    setFolderView('table')
  }

  function handleTagSelect(name: string) {
    setView('tag')
    setSelectedTag(name)
    setSelectedFolderId(null)
    setSelectedTask(null)
    setFolderView('table')
  }

  function handleFolderSelect(folder: ClientFolder) {
    if (selectedFolderId !== folder.id) setFolderView('table')
    setView('folder')
    setSelectedFolderId(folder.id)
    setSelectedTag(null)
    setSelectedTask(null)
  }

  // ── Folder CRUD ──────────────────────────────────────────────────────────────

  function handleFolderCreate() {
    setEditingFolder(undefined)
    setFolderModalOpen(true)
  }

  function handleFolderEdit(folder: ClientFolder) {
    setEditingFolder(folder)
    setFolderModalOpen(true)
  }

  async function handleFolderDelete(folder: ClientFolder) {
    if (deleteConfirmId === folder.id) {
      // Second click — confirmed
      await fetch(`/api/folders/${folder.id}`, { method: 'DELETE' })
      setDeleteConfirmId(null)
      if (selectedFolderId === folder.id) {
        setView('inbox')
        setSelectedFolderId(null)
        setSelectedTask(null)
      }
      await refreshFolders()
      inbox.refresh()   // tasks moved back to inbox
    } else {
      // First click — arm the confirm
      setDeleteConfirmId(folder.id)
      setTimeout(() => setDeleteConfirmId(null), 3000)
    }
  }

  function handleFolderSaved(saved: ClientFolder) {
    setFolderModalOpen(false)
    setEditingFolder(undefined)
    void refreshFolders()
    // If we just edited the currently selected folder, stay in folder view
  }

  // ── Dynamic page title ───────────────────────────────────────────────────────
  useEffect(() => {
    if (view === 'inbox') {
      const n = inbox.tasks.length
      document.title = n > 0 ? `ZeroTask — Inbox (${n})` : 'ZeroTask — Inbox'
    } else if (view === 'snoozed') {
      const n = snoozed.tasks.length
      document.title = n > 0 ? `ZeroTask — Snoozed (${n})` : 'ZeroTask — Snoozed'
    } else if (view === 'tag' && selectedTag) {
      const n = tagTasks.tasks.length
      document.title = n > 0 ? `ZeroTask — #${selectedTag} (${n})` : `ZeroTask — #${selectedTag}`
    } else if (view === 'next') {
      document.title = 'ZeroTask — Next'
    } else if (view === 'folder' && selectedFolder) {
      const n = folderTasks.tasks.length
      document.title = n > 0
        ? `ZeroTask — ${selectedFolder.name} (${n})`
        : `ZeroTask — ${selectedFolder.name}`
    } else {
      document.title = 'ZeroTask — Done'
    }
  }, [view, selectedTag, selectedFolder, inbox.tasks.length, snoozed.tasks.length,
      tagTasks.tasks.length, folderTasks.tasks.length])

  // Tasks that have returned from snooze (snoozeUntil is in the past but set)
  const resurfaced = view === 'inbox'
    ? inbox.tasks.filter(t => t.snoozeUntil !== null && new Date(t.snoozeUntil) <= new Date())
    : []
  const showBanner = resurfaced.length > 0 && !bannerDismissed

  // ── Keyboard shortcuts ───────────────────────────────────────────────────────

  function navigate(dir: 'up' | 'down') {
    const list = current.tasks
    if (list.length === 0) return
    const idx  = selectedTask ? list.findIndex(t => t.id === selectedTask.id) : -1
    const next = dir === 'down'
      ? Math.min(idx + 1, list.length - 1)
      : Math.max(idx - 1, 0)
    setSelectedTask(list[next] ?? null)
  }

  function refreshAll() {
    inbox.refresh()
    done.refresh()
    snoozed.refresh()
    tagTasks.refresh()
    folderTasks.refresh()
    void refreshTags()
    void refreshFolders()
    if (view === 'next') void refreshNext()
  }

  function handleSort(col: SortCol) {
    if (col === sortCol) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortCol(col)
      setSortDir('desc')
    }
  }

  function sortedTasks(tasks: ClientTask[]): ClientTask[] {
    return [...tasks].sort((a, b) => {
      let av: string, bv: string
      if (sortCol === 'title') {
        av = a.title.toLowerCase(); bv = b.title.toLowerCase()
      } else if (sortCol === 'createdAt') {
        av = a.createdAt; bv = b.createdAt
      } else {
        av = a.updatedAt; bv = b.updatedAt
      }
      const cmp = av < bv ? -1 : av > bv ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
  }

  async function kbdMarkDone() {
    if (!selectedTask) return
    await fetch(`/api/tasks/${selectedTask.id}/done`, { method: 'POST' })
    setSelectedTask(null)
    refreshAll()
  }

  useKeyboardShortcuts({
    c: () => setShowCapture(true),
    d: () => void kbdMarkDone(),
    s: () => { if (selectedTask) setShowSnooze(true) },
    f: () => { if (selectedTask) setShowFollowUp(true) },
    j: () => navigate('down'),
    k: () => navigate('up'),
    '?': () => setShowHelp(true),
  })

  // ── View heading ─────────────────────────────────────────────────────────────
  const viewHeading =
    view === 'inbox'    ? 'Inbox'
    : view === 'snoozed'  ? 'Snoozed'
    : view === 'next'     ? 'Next'
    : view === 'tag'      ? `#${selectedTag}`
    : view === 'folder'   ? (selectedFolder?.name ?? 'Folder')
    : 'Done'

  const sidebarProps = {
    view, tags, folders, folderTaskCounts, deleteConfirmId,
    selectedTag, selectedFolderId,
    inboxCount: inbox.tasks.length,
    doneCount: done.tasks.length,
    snoozedCount: snoozed.tasks.length,
    onFolderEdit: handleFolderEdit,
    onFolderDelete: handleFolderDelete,
    onFolderCreate: handleFolderCreate,
    onCompose: () => setShowCapture(true),
  }

  return (
    <div className="flex h-screen overflow-hidden bg-white">

      {/* ── Mobile sidebar overlay ───────────────────── */}
      {sidebarOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          {/* Drawer */}
          <div className="relative z-10 w-72 h-full shadow-xl flex-shrink-0">
            <Sidebar
              {...sidebarProps}
              onViewChange={handleViewChangeMobile}
              onTagSelect={handleTagSelectMobile}
              onFolderSelect={handleFolderSelectMobile}
            />
          </div>
          {/* Close button */}
          <button
            onClick={() => setSidebarOpen(false)}
            className="absolute top-3 left-[calc(18rem+8px)] z-20
                       p-1.5 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ── Desktop sidebar + resize handle ──────────── */}
      <div className="hidden md:flex flex-shrink-0 h-full shadow-[2px_0_8px_rgba(0,0,0,0.18)]" style={{ width: sidebarWidth }}>
        <Sidebar
          {...sidebarProps}
          onViewChange={handleViewChange}
          onTagSelect={handleTagSelect}
          onFolderSelect={handleFolderSelect}
        />
      </div>

      {/* Sidebar drag handle — desktop only */}
      <div
        onMouseDown={e => onSidebarMouseDown(e, 'x')}
        className="hidden md:block w-1 flex-shrink-0 h-full bg-zinc-200 hover:bg-indigo-400
                   cursor-col-resize transition-colors duration-150 group"
        title="Drag to resize sidebar"
      />

      {/* ── Right side ───────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        {/* Header — always visible so the back button is reachable on mobile */}
        <div className="px-4 py-3 border-b border-zinc-200 flex items-center gap-2 flex-shrink-0">
          {/* Mobile: back button when task selected */}
          {selectedTask ? (
            <button
              onClick={() => setSelectedTask(null)}
              className="md:hidden flex items-center gap-1 text-indigo-500 hover:text-indigo-700
                         text-sm font-medium mr-1"
            >
              <ChevronLeft size={18} />
            </button>
          ) : (
            /* Mobile: hamburger when no task selected */
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden flex items-center justify-center w-8 h-8 rounded-md
                         text-zinc-500 hover:bg-zinc-100 transition-colors mr-1"
            >
              <Menu size={18} />
            </button>
          )}
          <h2 className="text-xl font-semibold text-zinc-800 tracking-tight truncate">
            {selectedTask && isMobileLayout ? selectedTask.title : viewHeading}
          </h2>
          <span className={`ml-1 text-xs text-zinc-400 font-mono transition-opacity duration-200 flex-shrink-0
                           ${current.loading ? 'opacity-100' : 'opacity-0'}`}>
            ↻
          </span>
          {/* Table / Graph toggle — folder view only, hidden on mobile when task is open */}
          {view === 'folder' && !selectedTask && (
            <div className="ml-auto flex items-center rounded-md border border-zinc-200 overflow-hidden text-xs flex-shrink-0">
              <button
                onClick={() => setFolderView('table')}
                className={`flex items-center gap-1 px-3 py-1.5 font-medium transition-colors ${
                  folderView === 'table'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-500 hover:bg-zinc-50'
                }`}
              >
                <LayoutList size={13} /> Table
              </button>
              <button
                onClick={() => setFolderView('graph')}
                className={`flex items-center gap-1 px-3 py-1.5 font-medium transition-colors border-l border-zinc-200 ${
                  folderView === 'graph'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-500 hover:bg-zinc-50'
                }`}
              >
                <GitFork size={13} /> Graph
              </button>
            </div>
          )}
        </div>

        {/* Task list panel — hidden on mobile when a task is selected */}
        <div
          className={`flex-col overflow-hidden flex-shrink-0
                      ${selectedTask ? 'hidden md:flex' : 'flex flex-1 md:flex-shrink-0 md:flex-none'}`}
          style={isMobileLayout ? undefined : { height: listHeight }}
        >

          {/* Folder goal banner */}
          {view === 'folder' && selectedFolder && (
            <div className="px-4 py-2.5 bg-indigo-50 border-b border-indigo-100 flex-shrink-0">
              <p className="text-xs text-indigo-700 leading-relaxed">
                <span className="font-semibold">Goal: </span>{selectedFolder.goal}
              </p>
            </div>
          )}

          {/* Resurface banner */}
          {showBanner && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border-b border-amber-100 border-l-4 border-l-amber-400 text-xs text-amber-700 flex-shrink-0">
              <Bell size={12} />
              <span className="flex-1">
                {resurfaced.length === 1
                  ? '1 task returned from snooze'
                  : `${resurfaced.length} tasks returned from snooze`}
              </span>
              <button
                onClick={() => setBannerDismissed(true)}
                className="text-amber-400 hover:text-amber-600 font-medium"
              >
                ✕
              </button>
            </div>
          )}

          {/* Task list */}
          <div className="flex-1 overflow-hidden">
            {view === 'next' ? (
              <div className="h-full overflow-y-auto">
                <NextTable
                  items={nextItems}
                  selectedId={selectedTask?.id ?? null}
                  onSelect={setSelectedTask}
                  loading={nextLoading}
                />
              </div>
            ) : view === 'snoozed' ? (
              <div className="h-full overflow-y-auto">
                <SnoozedList
                  tasks={current.tasks}
                  selectedId={selectedTask?.id ?? null}
                  onSelect={setSelectedTask}
                  loading={current.loading}
                  folderMap={Object.fromEntries(folders.map(f => [f.id, f.name]))}
                />
              </div>
            ) : view === 'folder' && folderView === 'graph' && selectedFolder ? (
              <FolderGraph
                tasks={current.tasks}
                folder={selectedFolder}
                onSelect={setSelectedTask}
              />
            ) : (
              <div className="h-full overflow-y-auto">
                <TaskTable
                  tasks={sortedTasks(current.tasks)}
                  selectedId={selectedTask?.id ?? null}
                  onSelect={setSelectedTask}
                  onNavigate={setSelectedTask}
                  loading={current.loading}
                  error={current.error}
                  view={view === 'folder' ? 'inbox' : view as 'inbox' | 'done' | 'tag'}
                  renderHeader={() => (
                    <tr className="border-b border-zinc-200 bg-white">
                      <SortableHeader col="title"     label="Title"    activeCol={sortCol} activeDir={sortDir} onClick={handleSort} />
                      <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-zinc-500 w-32">Tags</th>
                      <SortableHeader col="createdAt" label="Created"  activeCol={sortCol} activeDir={sortDir} onClick={handleSort} width="hidden md:table-cell w-28" />
                      <SortableHeader col="updatedAt" label="Modified" activeCol={sortCol} activeDir={sortDir} onClick={handleSort} width="w-28" />
                    </tr>
                  )}
                />
              </div>
            )}
          </div>
        </div>

        {/* Vertical drag handle — desktop only */}
        <div
          onMouseDown={e => onListMouseDown(e, 'y')}
          className="hidden md:block h-1 flex-shrink-0 w-full bg-zinc-200 hover:bg-indigo-400
                     cursor-row-resize transition-colors duration-150"
          title="Drag to resize panels"
        />

        {/* ── Detail panel ─────────────────────────────── */}
        {/* On mobile: only shown when a task is selected (fills screen).
            On desktop: always visible as the bottom pane. */}
        <div className={`overflow-hidden bg-white min-h-0
                         ${selectedTask
                           ? 'flex flex-col flex-1'
                           : 'hidden md:flex md:flex-col md:flex-1'
                         }`}>
          {selectedTask ? (
            <TaskDetail
              task={selectedTask}
              onUpdate={refreshAll}
              onDone={() => { setSelectedTask(null); refreshAll() }}
            />
          ) : (
            <TaskDetailEmpty />
          )}
        </div>
      </div>

      {/* ── Modals ───────────────────────────────────── */}

      {showCapture && (
        <QuickCapture
          onCreated={() => { inbox.refresh(); done.refresh() }}
          onClose={() => setShowCapture(false)}
        />
      )}

      {showSnooze && selectedTask && (
        <SnoozePopover
          modal
          onSnooze={async (until) => {
            await fetch(`/api/tasks/${selectedTask.id}/snooze`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ until: until.toISOString() }),
            })
            refreshAll()
          }}
          onClose={() => setShowSnooze(false)}
        />
      )}

      {showFollowUp && selectedTask && (
        <FollowUpModal
          parentTask={selectedTask}
          onCreated={refreshAll}
          onClose={() => setShowFollowUp(false)}
        />
      )}

      {showHelp && <ShortcutsHelp onClose={() => setShowHelp(false)} />}

      {folderModalOpen && (
        <FolderModal
          folder={editingFolder}
          onSaved={handleFolderSaved}
          onClose={() => { setFolderModalOpen(false); setEditingFolder(undefined) }}
        />
      )}

    </div>
  )
}

// ─── Snoozed list ─────────────────────────────────────────────────────────────

function SnoozedList({
  tasks, selectedId, onSelect, loading, folderMap,
}: {
  tasks:      ClientTask[]
  selectedId: string | null
  onSelect:   (t: ClientTask) => void
  loading:    boolean
  folderMap:  Record<string, string>
}) {
  if (loading) {
    return (
      <div className="divide-y divide-zinc-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse">
            <div className="h-3 bg-zinc-200 rounded w-1/3 mb-2" />
            <div className="h-3 bg-zinc-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        <span className="text-4xl mb-3">😴</span>
        <p className="text-sm font-medium text-zinc-600">Nothing snoozed</p>
        <p className="text-xs text-zinc-400 mt-1">Tasks you snooze will appear here.</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-zinc-100">
      {tasks.map(task => (
        <SnoozedListItem
          key={task.id}
          task={task}
          selected={task.id === selectedId}
          onSelect={() => onSelect(task)}
          folderName={task.folderId ? (folderMap[task.folderId] ?? null) : null}
        />
      ))}
    </div>
  )
}
