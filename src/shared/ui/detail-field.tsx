import type { ReactNode } from 'react'

import { cn } from '@/shared/lib'

interface DetailFieldProps {
  label: string
  value: ReactNode
  mono?: boolean
  className?: string
}

export function DetailField({ label, value, mono, className }: DetailFieldProps) {
  return (
    <div className={cn('space-y-1', className)}>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd
        className={cn(
          'text-sm text-foreground break-all',
          mono && 'font-mono text-xs',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

interface DetailGridProps {
  children: ReactNode
  className?: string
}

export function DetailGrid({ children, className }: DetailGridProps) {
  return (
    <dl
      className={cn(
        'grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3',
        className,
      )}
    >
      {children}
    </dl>
  )
}
