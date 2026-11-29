import { useEffect, useRef } from 'react'

export interface ModifierKeys {
  ctrlKey: boolean
  shiftKey: boolean
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  const tag = target.tagName
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  )
}

/** Tracks Ctrl/Meta and Shift via window listeners; read `.current` in event handlers. */
export function useModifierKeys() {
  const modifiers = useRef<ModifierKeys>({ ctrlKey: false, shiftKey: false })

  useEffect(() => {
    function sync(event: KeyboardEvent) {
      modifiers.current = {
        ctrlKey: event.ctrlKey || event.metaKey,
        shiftKey: event.shiftKey,
      }
    }

    function onBlur() {
      modifiers.current = { ctrlKey: false, shiftKey: false }
    }

    window.addEventListener('keydown', sync)
    window.addEventListener('keyup', sync)
    window.addEventListener('blur', onBlur)
    return () => {
      window.removeEventListener('keydown', sync)
      window.removeEventListener('keyup', sync)
      window.removeEventListener('blur', onBlur)
    }
  }, [])

  return { modifiers, isEditableTarget }
}
