import { cn } from '@/shared/lib'

interface LogoProps {
  className?: string
  showText?: boolean
  size?: 'sm' | 'md'
}

export function Logo({ className, showText = true, size = 'md' }: LogoProps) {
  const iconSize = size === 'sm' ? 'size-8' : 'size-10'
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl'

  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <div
        className={cn(
          'grid shrink-0 grid-cols-2 gap-0.5 rounded-md bg-primary p-1.5',
          iconSize,
        )}
        aria-hidden
      >
        <span className="rounded-sm bg-brand" />
        <span className="rounded-sm bg-brand/60" />
        <span className="rounded-sm bg-brand/40" />
        <span className="rounded-sm bg-brand" />
      </div>
      {showText && (
        <span className={cn('font-semibold tracking-tight text-foreground', textSize)}>
          uninav
        </span>
      )}
    </div>
  )
}
