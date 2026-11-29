import { useRef, type ReactNode } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { cn } from '@/shared/lib'

interface MapBottomSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle?: string
  /** Extra controls shown in the handle row (e.g. Save). */
  trailing?: ReactNode
  children: ReactNode
  className?: string
}

const SWIPE_THRESHOLD_PX = 40

export function MapBottomSheet({
  open,
  onOpenChange,
  title,
  subtitle,
  trailing,
  children,
  className,
}: MapBottomSheetProps) {
  const startY = useRef<number | null>(null)

  function onTouchStart(event: React.TouchEvent) {
    startY.current = event.touches[0]?.clientY ?? null
  }

  function onTouchEnd(event: React.TouchEvent) {
    const origin = startY.current
    startY.current = null
    const endY = event.changedTouches[0]?.clientY
    if (origin == null || endY == null) {
      return
    }

    const dy = endY - origin
    if (dy > SWIPE_THRESHOLD_PX) {
      onOpenChange(false)
      return
    }
    if (dy < -SWIPE_THRESHOLD_PX) {
      onOpenChange(true)
    }
  }

  return (
    <div
      className={cn(
        'pointer-events-auto flex w-full flex-col overflow-hidden border border-border/80 bg-card/95 shadow-sm backdrop-blur-sm',
        'rounded-t-xl border-b-0 pb-[env(safe-area-inset-bottom)]',
        open ? 'max-h-[min(48dvh,30rem)]' : 'max-h-none',
        className,
      )}
    >
      <div
        className="shrink-0 touch-none border-b border-border"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <button
          type="button"
          className="flex w-full flex-col items-center pt-2"
          onClick={() => onOpenChange(!open)}
          aria-expanded={open}
          aria-label={open ? 'Collapse panel' : 'Expand panel'}
        >
          <span className="h-1 w-10 rounded-full bg-muted-foreground/40" aria-hidden />
        </button>
        <div className="flex items-center gap-2 px-4 py-2.5">
          <button
            type="button"
            className="min-w-0 flex-1 text-left"
            onClick={() => onOpenChange(!open)}
            aria-expanded={open}
          >
            <p className="truncate text-sm font-semibold">{title}</p>
            {subtitle ? (
              <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
            ) : null}
          </button>
          {trailing}
          <button
            type="button"
            className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-accent"
            onClick={() => onOpenChange(!open)}
            aria-label={open ? 'Collapse panel' : 'Expand panel'}
          >
            {open ? <ChevronDown className="size-4" /> : <ChevronUp className="size-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      ) : null}
    </div>
  )
}
