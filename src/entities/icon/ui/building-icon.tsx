import { ImageOff, Loader2 } from 'lucide-react'

import { cn } from '@/shared/lib'

import { useGetIconQuery } from '../api/icon-api'

interface BuildingIconProps {
  iconName?: string | null
  alt?: string
  className?: string
  imageClassName?: string
  fallbackClassName?: string
  showFallbackIcon?: boolean
}

export function BuildingIcon({
  iconName,
  alt,
  className,
  imageClassName,
  fallbackClassName,
  showFallbackIcon = true,
}: BuildingIconProps) {
  const {
    data: icon,
    isLoading,
    isError,
  } = useGetIconQuery(iconName ?? '', {
    skip: !iconName,
    refetchOnMountOrArgChange: true,
  })

  if (!iconName) {
    return null
  }

  if (isLoading) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg bg-muted text-muted-foreground',
          className,
        )}
        aria-label="Loading icon"
      >
        <Loader2 className={cn('size-5 animate-spin', fallbackClassName)} />
      </div>
    )
  }

  if (isError || !icon?.url) {
    return (
      <div
        className={cn(
          'flex items-center justify-center rounded-lg bg-muted text-muted-foreground',
          className,
        )}
        title={`Failed to load icon: ${iconName}`}
      >
        {showFallbackIcon ? (
          <ImageOff className={cn('size-5', fallbackClassName)} />
        ) : (
          <span className="text-xs">—</span>
        )}
      </div>
    )
  }

  return (
    <div
      className={cn(
        'flex items-center justify-center overflow-hidden rounded-lg bg-muted',
        className,
      )}
    >
      <img
        src={icon.url}
        alt={alt ?? icon.name}
        className={cn('size-full object-contain p-1', imageClassName)}
      />
    </div>
  )
}
