'use client'

import { useMemo } from 'react'
import type { Node, Edge } from '@xyflow/react'
import type { ClientTask, ClientFolder } from '@/types/client'

// ─── Layout constants ─────────────────────────────────────────────────────────
const NODE_W  = 220
const NODE_H  = 64
const ROOT_W  = 280
const ROOT_H  = 80
const H_GAP   = 50   // horizontal gap between sibling subtrees
const V_GAP   = 80   // vertical gap from bottom of parent to top of child

// ─── Types ────────────────────────────────────────────────────────────────────
export type RootNodeData  = { label: string; name: string }
export type TaskNodeData  = { task: ClientTask }

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useFolderGraph(tasks: ClientTask[], folder: ClientFolder) {
  return useMemo(() => buildGraph(tasks, folder), [tasks, folder])
}

// ─── Graph builder ────────────────────────────────────────────────────────────
function buildGraph(tasks: ClientTask[], folder: ClientFolder) {
  const taskSet = new Set(tasks.map(t => t.id))

  // Build children map (within-folder edges only)
  const childMap = new Map<string, ClientTask[]>()
  for (const task of tasks) {
    if (task.parentId && taskSet.has(task.parentId)) {
      const list = childMap.get(task.parentId) ?? []
      list.push(task)
      childMap.set(task.parentId, list)
    }
  }

  // Root tasks: no parent, or parent is outside this folder
  const rootTasks = tasks.filter(
    t => !t.parentId || !taskSet.has(t.parentId)
  )

  // ── Subtree width calculation ───────────────────────────────────────────────
  const subtreeW = new Map<string, number>()

  function calcWidth(id: string): number {
    const kids = childMap.get(id) ?? []
    if (kids.length === 0) {
      subtreeW.set(id, NODE_W)
      return NODE_W
    }
    const total = kids.reduce((s, k) => s + calcWidth(k.id), 0)
                  + (kids.length - 1) * H_GAP
    const w = Math.max(NODE_W, total)
    subtreeW.set(id, w)
    return w
  }
  for (const t of rootTasks) calcWidth(t.id)

  // Total width of the top level (all root-task subtrees)
  const topWidth = rootTasks.reduce((s, t) => s + (subtreeW.get(t.id) ?? NODE_W), 0)
                   + Math.max(0, rootTasks.length - 1) * H_GAP
  const rootCenterX = Math.max(topWidth, ROOT_W) / 2

  // ── Position assignment ─────────────────────────────────────────────────────
  const pos = new Map<string, { x: number; y: number }>()

  // Root node centred at top
  pos.set('__root__', {
    x: rootCenterX - ROOT_W / 2,
    y: 0,
  })

  function assignPos(id: string, cx: number, y: number) {
    pos.set(id, { x: cx - NODE_W / 2, y })
    const kids = childMap.get(id) ?? []
    if (kids.length === 0) return
    const total = kids.reduce((s, k) => s + (subtreeW.get(k.id) ?? NODE_W), 0)
                  + (kids.length - 1) * H_GAP
    let sx = cx - total / 2
    for (const kid of kids) {
      const kw = subtreeW.get(kid.id) ?? NODE_W
      assignPos(kid.id, sx + kw / 2, y + NODE_H + V_GAP)
      sx += kw + H_GAP
    }
  }

  // Spread root tasks below the root node
  const rootTasksY = ROOT_H + V_GAP
  // Offset rootTasks so they're centred under the root node
  const leftEdge   = rootCenterX - topWidth / 2
  let sx = leftEdge
  for (const t of rootTasks) {
    const tw = subtreeW.get(t.id) ?? NODE_W
    assignPos(t.id, sx + tw / 2, rootTasksY)
    sx += tw + H_GAP
  }

  // ── Nodes ──────────────────────────────────────────────────────────────────
  const nodes: Node[] = [
    {
      id:       '__root__',
      type:     'rootNode',
      position: pos.get('__root__')!,
      data:     { label: folder.goal, name: folder.name } satisfies RootNodeData,
    },
    ...tasks.map(t => ({
      id:       t.id,
      type:     'taskNode',
      position: pos.get(t.id) ?? { x: 0, y: 0 },
      data:     { task: t } satisfies TaskNodeData,
    })),
  ]

  // ── Edges ──────────────────────────────────────────────────────────────────
  const edges: Edge[] = [
    // Root → each root task
    ...rootTasks.map(t => ({
      id:     `__root__->${t.id}`,
      source: '__root__',
      target: t.id,
      style:  { stroke: '#94a3b8', strokeWidth: 1.5 },
    })),
    // Parent task → child tasks
    ...tasks.flatMap(t =>
      (childMap.get(t.id) ?? []).map(child => ({
        id:     `${t.id}->${child.id}`,
        source: t.id,
        target: child.id,
        style:  { stroke: '#94a3b8', strokeWidth: 1.5 },
      }))
    ),
  ]

  return { nodes, edges }
}
