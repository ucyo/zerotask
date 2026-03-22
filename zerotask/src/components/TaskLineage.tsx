'use client'

import { useState, useEffect } from 'react'
import type { ClientTask, ClientTaskTree } from '@/types/client'

type Props = {
  task:       ClientTask
  onNavigate: (task: ClientTask) => void
}

export function TaskLineage({ task, onNavigate }: Props) {
  const [tree,    setTree]    = useState<ClientTaskTree | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    fetch(`/api/tasks/${task.id}/tree`)
      .then(r => r.json())
      .then((data: { data: ClientTaskTree }) => setTree(data.data))
      .catch(() => setTree(null))
      .finally(() => setLoading(false))
  }, [task.id])

  if (loading) {
    return <div className="px-4 py-2 text-xs text-gray-300 font-mono animate-pulse">Loading lineage…</div>
  }

  if (!tree) return null

  const ancestors = flattenAncestors(tree)
  const hasLineage = ancestors.length > 0 || tree.children.length > 0
  if (!hasLineage) return null

  return (
    <div className="border-t border-gray-100 pt-3 mt-2 space-y-3">

      {/* ── Ancestor chain ────────────────────────────── */}
      {ancestors.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1.5">
            Originated from
          </p>
          <div className="space-y-1">
            {ancestors.map((ancestor, i) => (
              <button
                key={ancestor.id}
                onClick={() => onNavigate(ancestor)}
                className="flex items-center gap-1.5 text-sm text-blue-500 hover:text-blue-700
                           hover:underline w-full text-left transition-colors"
              >
                <span className="text-gray-300 font-mono text-xs select-none">
                  {'  '.repeat(i)}↑
                </span>
                <span className="truncate">{ancestor.title}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Children (follow-ups) ─────────────────────── */}
      {tree.children.length > 0 && (
        <div>
          <p className="text-xs text-gray-400 font-mono uppercase tracking-wide mb-1.5">
            Follow-ups
          </p>
          <ChildList nodes={tree.children} depth={0} onNavigate={onNavigate} />
        </div>
      )}

    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ChildList({
  nodes,
  depth,
  onNavigate,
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
            className="flex items-center gap-1.5 text-sm text-blue-500 hover:text-blue-700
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

/** Flatten the ancestor chain from root → immediate parent */
function flattenAncestors(tree: ClientTaskTree): ClientTask[] {
  const chain: ClientTask[] = []
  let node: ClientTaskTree['parent'] = tree.parent
  while (node) {
    chain.unshift(node.task)
    node = node.parent
  }
  return chain
}
