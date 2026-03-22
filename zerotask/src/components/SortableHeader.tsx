'use client'

export type SortCol = 'title' | 'tag' | 'createdAt' | 'updatedAt'
export type SortDir = 'asc' | 'desc'

type Props = {
  col:       SortCol
  label:     string
  activeCol: SortCol
  activeDir: SortDir
  width?:    string
  onClick:   (col: SortCol) => void
}

export function SortableHeader({ col, label, activeCol, activeDir, width, onClick }: Props) {
  const active = activeCol === col

  return (
    <th
      onClick={() => onClick(col)}
      className={`
        px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide
        cursor-pointer select-none transition-colors duration-75
        ${width ?? ''}
        ${active ? 'text-blue-600' : 'text-gray-500 hover:text-gray-700'}
      `}
    >
      <span className="flex items-center gap-1">
        {label}
        <span className="text-xs leading-none">
          {active
            ? activeDir === 'asc' ? '▲' : '▼'
            : <span className="text-gray-200">▼</span>
          }
        </span>
      </span>
    </th>
  )
}
