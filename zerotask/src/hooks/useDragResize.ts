'use client'

import { useState, useRef, useCallback } from 'react'

/**
 * Returns [size, onMouseDown].
 * Call onMouseDown on a drag handle, passing the axis ('x' for horizontal, 'y' for vertical).
 * Dragging right/down increases size; left/up decreases it.
 */
export function useDragResize(initial: number, min: number, max: number) {
  const [size, setSize]       = useState(initial)
  const startMouseRef         = useRef(0)
  const startSizeRef          = useRef(0)

  const onMouseDown = useCallback((
    e: React.MouseEvent,
    axis: 'x' | 'y' = 'x',
  ) => {
    e.preventDefault()
    startMouseRef.current = axis === 'x' ? e.clientX : e.clientY
    startSizeRef.current  = size

    // Prevent text selection while dragging
    document.body.style.userSelect = 'none'
    document.body.style.cursor     = axis === 'x' ? 'col-resize' : 'row-resize'

    const onMove = (ev: MouseEvent) => {
      const pos   = axis === 'x' ? ev.clientX : ev.clientY
      const delta = pos - startMouseRef.current
      setSize(Math.min(max, Math.max(min, startSizeRef.current + delta)))
    }

    const onUp = () => {
      document.body.style.userSelect = ''
      document.body.style.cursor     = ''
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup',   onUp)
    }

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup',   onUp)
  }, [size, min, max])

  return [size, onMouseDown] as const
}
