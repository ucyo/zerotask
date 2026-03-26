'use client'

import { useCallback } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  Handle,
  Position,
  type NodeProps,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useFolderGraph, type RootNodeData, type TaskNodeData } from '@/hooks/useFolderGraph'
import type { ClientTask, ClientFolder } from '@/types/client'

type Props = {
  tasks:    ClientTask[]
  folder:   ClientFolder
  onSelect: (task: ClientTask) => void
}

// ─── Custom node: folder goal (root) ─────────────────────────────────────────

function RootNode({ data }: NodeProps) {
  const d = data as RootNodeData
  return (
    <div
      className="w-[280px] rounded-xl bg-indigo-600 text-white shadow-lg px-4 py-3
                 border-2 border-indigo-400 select-none"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-indigo-200 mb-0.5">
        {d.name}
      </p>
      <p className="text-sm font-medium leading-snug line-clamp-2">{d.label}</p>
      <Handle type="source" position={Position.Bottom} className="!bg-indigo-300" />
    </div>
  )
}

// ─── Custom node: task ────────────────────────────────────────────────────────

function TaskNode({ data }: NodeProps) {
  const d = data as TaskNodeData
  const { task } = d
  const done = task.status === 'done'

  return (
    <div
      className={`
        w-[220px] rounded-lg px-3 py-2.5 shadow-sm border select-none
        transition-colors duration-75
        ${done
          ? 'bg-zinc-50 border-zinc-200 text-zinc-400'
          : 'bg-white border-zinc-200 text-zinc-800 hover:border-indigo-300 hover:shadow-md'
        }
      `}
    >
      <Handle type="target" position={Position.Top}    className="!bg-slate-300" />
      <div className="flex items-start gap-1.5">
        {done && <span className="text-green-400 text-xs mt-0.5 flex-shrink-0">✓</span>}
        <p className={`text-xs font-medium leading-snug line-clamp-2
          ${done ? 'line-through text-zinc-400' : 'text-zinc-800'}`}>
          {task.title}
        </p>
      </div>
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-1.5">
          {task.tags.map(tag => (
            <span
              key={tag}
              className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium
                ${done
                  ? 'bg-zinc-100 text-zinc-400'
                  : 'bg-violet-100 text-violet-700'
                }`}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-slate-300" />
    </div>
  )
}

const nodeTypes = { rootNode: RootNode, taskNode: TaskNode }

// ─── FolderGraph ──────────────────────────────────────────────────────────────

export function FolderGraph({ tasks, folder, onSelect }: Props) {
  const { nodes, edges } = useFolderGraph(tasks, folder)

  const onNodeClick = useCallback(
    (_: React.MouseEvent, node: { id: string }) => {
      if (node.id === '__root__') return
      const task = tasks.find(t => t.id === node.id)
      if (task) onSelect(task)
    },
    [tasks, onSelect]
  )

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full py-16 text-center">
        <span className="text-4xl mb-3">📭</span>
        <p className="text-sm text-zinc-400">No tasks in this folder yet.</p>
      </div>
    )
  }

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        proOptions={{ hideAttribution: true }}
      >
        <Background gap={24} color="#f1f5f9" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
