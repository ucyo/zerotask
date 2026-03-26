'use client'

import { useState, useEffect } from 'react'
import type { ClientTask, ClientTaskTree } from '@/types/client'

type Props = {
  task:       ClientTask
  onNavigate: (task: ClientTask) => void
  onClose:    () => void
}

export function TaskTreeModal({ task, onNavigate, onClose }: Props) {
  const [tree,    setTree]    = useState<ClientTaskTree | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/tasks/${task.id}/tree`)
      .then(r => r.json())
      .then((data: { data: ClientTaskTree }) => setTree(data.data))
      .catch(() => setTree(null))
      .finally(() => setLoading(false))
  }, [task.id])

  useEffect(() => {
    function handle(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, [onClose])

  const ancestors = tree ? flattenAncestors(tree) : []

  function navigate(t: ClientTask) { onNavigate(t); onClose() }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onMouseDown={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 overflow-hidden">

        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-wide mb-0.5">
              Task thread
            </p>
            <p className="text-sm font-semibold text-gray-800 truncate max-w-xs">
              {task.title}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-300 hover:text-zinc-500 text-lg leading-none flex-shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-4">
          {loading && (
            <div className="space-y-2 animate-pulse">
              <div className="h-3 bg-zinc-100 rounded w-1/3" />
              <div className="h-3 bg-gray-200 rounded w-2/3" />
              <div className="h-3 bg-zinc-100 rounded w-1/2" />
            </div>
          )}

          {!loading && tree && (
            <>
              {/* Ancestors */}
              {ancestors.length > 0 && (
                <div>
                  <p className="text-xs text-zinc-400 font-mono uppercase tracking-wide mb-2">
                    Originated from
                  </p>
                  <div className="space-y-1 border-l-2 border-gray-100 pl-3">
                    {ancestors.map(a => (
                      <button
                        key={a.id}
                        onClick={() => navigate(a)}
                        className="flex items-center gap-2 w-full text-left text-sm
                                   text-zinc-500 hover:text-indigo-600 transition-colors group"
                      >
                        <span className="text-zinc-300 text-xs">↑</span>
                        <span className="truncate group-hover:underline">{a.title}</span>
                        {a.status === 'done' && <span className="text-xs text-green-500 flex-shrink-0">✓</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Current task */}
              <div className="flex items-start gap-3 rounded-lg bg-indigo-50 border border-indigo-100 px-3 py-2.5">
                <span className="text-indigo-400 text-xs mt-0.5 flex-shrink-0">●</span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-indigo-800 truncate">{task.title}</p>
                  {task.description && (
                    <p className="text-xs text-indigo-400 truncate mt-0.5">{task.description.slice(0, 60)}</p>
                  )}
                  <p className="text-xs text-indigo-300 font-mono mt-0.5">← current task</p>
                </div>
              </div>

              {/* Follow-ups */}
              {tree.children.length > 0 && (
                <div>
                  <p className="text-xs text-zinc-400 font-mono uppercase tracking-wide mb-2">
                    Follow-ups
                  </p>
                  <div className="space-y-1 border-l-2 border-gray-100 pl-3">
                    <ChildList nodes={tree.children} depth={0} onNavigate={navigate} />
                  </div>
                </div>
              )}

              {/* No lineage */}
              {ancestors.length === 0 && tree.children.length === 0 && (
                <p className="text-sm text-zinc-400 text-center py-4">
                  This task has no linked ancestors or follow-ups.
                </p>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  )
}

function ChildList({
  nodes, depth, onNavigate,
}: {
  nodes:      ClientTaskTree[]
  depth:      number
  onNavigate: (task: ClientTask) => void
}) {
  if (depth >= 4) return null
  return (
    <>
      {nodes.map(node => (
        <div key={node.task.id} style={{ paddingLeft: depth * 12 }}>
          <button
            onClick={() => onNavigate(node.task)}
            className="flex items-center gap-2 w-full text-left text-sm
                       text-zinc-500 hover:text-indigo-600 transition-colors group py-0.5"
          >
            <span className="text-zinc-300 text-xs flex-shrink-0">↓</span>
            <span className="truncate group-hover:underline">{node.task.title}</span>
            {node.task.status === 'done' && <span className="text-xs text-green-500 flex-shrink-0">✓</span>}
          </button>
          {node.children.length > 0 && (
            <ChildList nodes={node.children} depth={depth + 1} onNavigate={onNavigate} />
          )}
        </div>
      ))}
    </>
  )
}

function flattenAncestors(tree: ClientTaskTree): ClientTask[] {
  const chain: ClientTask[] = []
  let node: ClientTaskTree['parent'] = tree.parent
  while (node) { chain.unshift(node.task); node = node.parent }
  return chain
}
