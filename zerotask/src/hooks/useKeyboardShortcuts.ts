'use client'

import { useEffect, useRef } from 'react'

/**
 * Register global keyboard shortcuts.
 * Shortcuts are ignored when the user is typing in an input, textarea,
 * or any contentEditable element.
 *
 * Uses a ref so handlers always reflect the latest closure values
 * without needing to re-register the event listener on every render.
 */
export function useKeyboardShortcuts(shortcuts: Record<string, () => void>) {
  const ref = useRef(shortcuts)

  // Keep ref current on every render
  useEffect(() => { ref.current = shortcuts })

  useEffect(() => {
    function handle(e: KeyboardEvent) {
      // Skip when typing in form controls
      const t = e.target as HTMLElement
      if (
        t.tagName === 'INPUT'    ||
        t.tagName === 'TEXTAREA' ||
        t.isContentEditable
      ) return

      // Skip modified keys (Ctrl/Cmd shortcuts are browser/OS level)
      if (e.metaKey || e.ctrlKey || e.altKey) return

      const handler = ref.current[e.key]
      if (handler) {
        e.preventDefault()
        handler()
      }
    }

    document.addEventListener('keydown', handle)
    return () => document.removeEventListener('keydown', handle)
  }, []) // intentionally empty — ref handles updates
}
