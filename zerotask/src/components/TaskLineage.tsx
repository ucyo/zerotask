'use client'

import { useState, useEffect } from 'react'
import type { ClientTask, ClientTaskTree } from '@/types/client'

type Props = {
  task:       ClientTask
  onNavigate: (task: ClientTask) => void
}

export function TaskLineage({ task, onNavigate }: Props) {
  const [tree,             setTree]             = useState<ClientTaskTree | null>(null)
  const [loading,          setLoading]          = useState(true)
  const [ancestorsOpen,    setAncestorsOpen]    = useState(false)
  const [followUpsOpen,    setFollowUpsOpen]    = useState(false)

  // Fetch tree and reset collapse state when task changes
  useEffect(() => {
    setLoading(true)
    setAncestorsOpen(false)
    setFollowUpsOpen(false)
    fetch(`/api/tasks/${task.id}/tree`)
      .then(r => r.json())
      .then((data: { data: ClientTaskTree }) => setTree(data.data))
      .catch(() => setTree(null))
      .finally(() => setLoading(false))
  }, [task.id])

  if (loading) {
    return (
      <div className="px-1 py-2 text-xs text-gray-300 font-mono animate-pulse">
        Loading lineage…
      </div>
    )
  }

  if (!tree) return null

  const ancestors    = flattenAncestors(tree)
  const childCount   = countDescendants(tree)
  const hasLineage   = ancestors.length > 0 || childCount > 0
  if (!hasLineage) return null

  return (
    <div className="border-t border-gray-100 pt-3 mt-2 space-y-2">

      {/* ── Ancestors ─────────────────────────────────── */}
      {ancestors.length > 0 && (
        <Section
          summary={`↑ ${ancestors.length} ${ancestors.length === 1 ? 'ancestor' : 'ancestors'}`}
          open={ancestorsOpen}
          onToggle={() => setAncestorsOpen(o => !o)}
        >
          <div className="mt-2 space-y-1 pl-1">
            {ancestors.map((ancestor, i) => (
              <button
                key={ancestor.id}
                onClick={() => onNavigate(ancestor)}
                className="flex items-center gap-1.5 text-sm text-indigo-500 hover:text-indigo-700
                           hover:underline w-full text-left transition-colors"
              >
                <span className="text-gray-300 font-mono text-xs select-none">
                  {'  '.repeat(i)}↑
                </span>
                <span className="truncate">{ancestor.title}</span>
              </button>
            ))}
          </div>
        </Section>
      )}

      {/* ── Follow-ups ────────────────────────────────── */}
      {childCount > 0 && (
        <Section
          summary={`↓ ${childCount} ${childCount === 1 ? 'follow-up' : 'follow-ups'}`}
          open={followUpsOpen}
          onToggle={() => setFollowUpsOpen(o => !o)}
        >
          <div className="mt-2 pl-1">
            <ChildList nodes={tree.children} depth={0} onNavigate={onNavigate} />
          </div>
        </Section>
      )}

    </div>
  )
}

// ─── Section with toggle ──────────────────────────────────────────────────────

function Section({
  summary, open, onToggle, children,
}: {
  summary:  string
  open:     boolean
  onToggle: () => void
  children: React.ReactNode
}) {
  return (
    <div>
      <button
        onClick={onToggle}
        className="flex items-center gap-1.5 text-xs font-mono text-gray-400
                   hover:text-gray-600 transition-colors select-none w-full text-left"
      >
        <span className="text-gray-300 text-[10px]">{open ? '▼' : '▶'}</span>
        <span className="uppercase tracking-wide">{summary}</span>
      </button>
      {open && children}
    </div>
  )
}

// ─── Recursive children ───────────────────────────────────────────────────────

function ChildList({
  nodes, depth, onNavigate,
}: {
  nodes:      ClientTaskTree[]
  depth:      number
  onNavigate: (task: ClientTask) => void
}) {
  if (depth >= 4) return null
  return (
    <div className="space-y-1">
      {nodes.map(node => (
        <div key={node.task.id}>
          <button
            onClick={() => onNavigate(node.task)}
            className="flex items-center gap-1.5 text-sm text-indigo-500 hover:text-indigo-700
                       hover:underline w-full text-left transition-colors"
          >
            <span className="text-gray-300 font-mono text-xs select-none">
              {'  '.repeat(depth)}↓
            </span>
            <span className="truncate">{node.task.title}</span>
            {node.task.status === 'done' && (
              <span className="ml-1 text-xs text-green-500 flex-shrink-0">✓</span>
            )}
          </button>
          {node.children.length > 0 && (
            <ChildList nodes={node.children} depth={depth + 1} onNavigate={onNavigate} />
          )}
        </div>
      ))}
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function flattenAncestors(tree: ClientTaskTree): ClientTask[] {
  const chain: ClientTask[] = []
  let node: ClientTaskTree['parent'] = tree.parent
  while (node) {
    chain.unshift(node.task)
    node = node.parent
  }
  return chain
}

function countDescendants(tree: ClientTaskTree): number {
  return tree.children.reduce(
    (sum, child) => sum + 1 + countDescendants(child),
    0
  )
}
