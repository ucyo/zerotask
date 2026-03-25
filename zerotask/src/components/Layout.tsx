'use client'

import { useState, useEffect } from 'react'
import { Sidebar } from './Sidebar'
import { TaskTable } from './TaskTable'
import { SortableHeader, type SortCol, type SortDir } from './SortableHeader'
import { SnoozedListItem } from './SnoozedListItem'
import { TaskDetail, TaskDetailEmpty } from './TaskDetail'
import { QuickCapture } from './QuickCapture'
import { FollowUpModal } from './FollowUpModal'
import { SnoozePopover } from './SnoozePopover'
import { ShortcutsHelp } from './ShortcutsHelp'
import { useTasks } from '@/hooks/useTasks'
import { useTags } from '@/hooks/useTags'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import type { ClientTask } from '@/types/client'

export type LayoutState = {
  view:           'inbox' | 'done'
  selectedTask:   ClientTask | null
  setView:        (v: 'inbox' | 'done') => void
  setSelectedTask:(t: ClientTask | null) => void
  refresh:        () => void
  tasks:          ClientTask[]
  loading:        boolean
}

export function Layout() {
  const [view,          setView]          = useState<'inbox' | 'done' | 'snoozed' | 'tag'>('inbox')
  const [selectedTag,   setSelectedTag]   = useState<string | null>(null)
  const [selectedTask,  setSelectedTask]  = useState<ClientTask | null>(null)
  const [showCapture,   setShowCapture]   = useState(false)
  const [showSnooze,      setShowSnooze]      = useState(false)
  const [showFollowUp,    setShowFollowUp]    = useState(false)
  const [showHelp,        setShowHelp]        = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [sortCol,         setSortCol]         = useState<SortCol>('updatedAt')
  const [sortDir,         setSortDir]         = useState<SortDir>('desc')

  const inbox   = useTasks('inbox')
  const done    = useTasks('done')
  const snoozed = useTasks('snoozed')
  const tagTasks = useTasks('tag', selectedTag ?? undefined)
  const { tags, refresh: refreshTags } = useTags()

  const current = view === 'inbox' ? inbox
                : view === 'done'  ? done
                : view === 'snoozed' ? snoozed
                : tagTasks

  function handleViewChange(next: 'inbox' | 'done' | 'snoozed') {
    setView(next)
    setSelectedTag(null)
    setSelectedTask(null)
  }

  function handleTagSelect(name: string) {
    setView('tag')
    setSelectedTag(name)
    setSelectedTask(null)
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
    } else {
      document.title = 'ZeroTask — Done'
    }
  }, [view, selectedTag, inbox.tasks.length, snoozed.tasks.length, tagTasks.tasks.length])

  // Tasks that have returned from snooze (snoozeUntil is in the past but set)
  const resurfaced = view === 'inbox'
    ? inbox.tasks.filter(t => t.snoozeUntil !== null && new Date(t.snoozeUntil) <= new Date())
    : []
  const showBanner = resurfaced.length > 0 && !bannerDismissed

  // ── Keyboard shortcut actions ────────────────────────────────────────────────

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
    void refreshTags()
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
      let av: string
      let bv: string
      if (sortCol === 'title') {
        av = a.title.toLowerCase()
        bv = b.title.toLowerCase()
      } else if (sortCol === 'createdAt') {
        av = a.createdAt
        bv = b.createdAt
      } else {
        av = a.updatedAt
        bv = b.updatedAt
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

  return (
    <div className="flex h-screen overflow-hidden bg-white">

      {/* ── Sidebar ─────────────────────────────────── */}
      <Sidebar
        view={view}
        onViewChange={handleViewChange}
        selectedTag={selectedTag}
        onTagSelect={handleTagSelect}
        tags={tags}
        inboxCount={inbox.tasks.length}
        doneCount={done.tasks.length}
        snoozedCount={snoozed.tasks.length}
        onCompose={() => setShowCapture(true)}
      />

      {/* ── Right side: list on top, detail below ────── */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Task list panel */}
        <div className="flex flex-col border-b border-gray-200 overflow-hidden" style={{ flex: '0 0 40%' }}>
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 flex items-center gap-2 flex-shrink-0">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">
              {view === 'inbox'   ? 'Inbox'
               : view === 'snoozed' ? 'Snoozed'
               : view === 'tag' && selectedTag ? `#${selectedTag}`
               : 'Done'}
            </h2>
            <span className={`ml-1 text-xs text-gray-400 font-mono transition-opacity duration-200
                             ${current.loading ? 'opacity-100' : 'opacity-0'}`}>
              ↻
            </span>
          </div>

          {/* Resurface banner */}
          {showBanner && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border-b border-amber-100 text-xs text-amber-700">
              <span>🔔</span>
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
          <div className="flex-1 overflow-y-auto">
            {view === 'snoozed' ? (
              <SnoozedList
                tasks={current.tasks}
                selectedId={selectedTask?.id ?? null}
                onSelect={setSelectedTask}
                loading={current.loading}
              />
            ) : (
              <TaskTable
                tasks={sortedTasks(current.tasks)}
                selectedId={selectedTask?.id ?? null}
                onSelect={setSelectedTask}
                onNavigate={setSelectedTask}
                loading={current.loading}
                error={current.error}
                view={view}
                renderHeader={() => (
                  <tr className="border-b border-gray-200 bg-white">
                    <SortableHeader col="title"     label="Title"    activeCol={sortCol} activeDir={sortDir} onClick={handleSort} />
                    <th className="px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 w-32">Tags</th>
                    <SortableHeader col="createdAt" label="Created"  activeCol={sortCol} activeDir={sortDir} onClick={handleSort} width="w-28" />
                    <SortableHeader col="updatedAt" label="Modified" activeCol={sortCol} activeDir={sortDir} onClick={handleSort} width="w-28" />
                  </tr>
                )}
              />
            )}
          </div>
        </div>

        {/* ── Detail panel ─────────────────────────────── */}
        <div className="flex-1 overflow-hidden bg-white">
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
      {/* Quick capture */}
      {showCapture && (
        <QuickCapture
          onCreated={() => { inbox.refresh(); done.refresh() }}
          onClose={() => setShowCapture(false)}
        />
      )}

      {/* Snooze modal (keyboard shortcut) */}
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

      {/* Follow-up modal (keyboard shortcut) */}
      {showFollowUp && selectedTask && (
        <FollowUpModal
          parentTask={selectedTask}
          onCreated={refreshAll}
          onClose={() => setShowFollowUp(false)}
        />
      )}

      {/* Shortcuts help */}
      {showHelp && <ShortcutsHelp onClose={() => setShowHelp(false)} />}

    </div>
  )
}

// ─── Snoozed list ─────────────────────────────────────────────────────────────

function SnoozedList({
  tasks, selectedId, onSelect, loading,
}: {
  tasks:      ClientTask[]
  selectedId: string | null
  onSelect:   (t: ClientTask) => void
  loading:    boolean
}) {
  if (loading) {
    return (
      <div className="divide-y divide-gray-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-4 py-3 animate-pulse">
            <div className="h-3 bg-gray-200 rounded w-1/3 mb-2" />
            <div className="h-3 bg-gray-100 rounded w-3/4" />
          </div>
        ))}
      </div>
    )
  }

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        <span className="text-4xl mb-3">😴</span>
        <p className="text-sm font-medium text-gray-600">Nothing snoozed</p>
        <p className="text-xs text-gray-400 mt-1">Tasks you snooze will appear here.</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-gray-100">
      {tasks.map(task => (
        <SnoozedListItem
          key={task.id}
          task={task}
          selected={task.id === selectedId}
          onSelect={() => onSelect(task)}
        />
      ))}
    </div>
  )
}
