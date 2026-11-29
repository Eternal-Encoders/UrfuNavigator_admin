import { useEffect, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'

import type { Building } from '@/entities/building'
import { BuildingIcon } from '@/entities/icon'
import {
  formatCoordinates,
  formatCount,
  formatDateTime,
  formatOptional,
} from '@/shared/lib'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DetailField,
  DetailGrid,
} from '@/shared/ui'

interface BuildingInfoSectionProps {
  building: Building
}

function useIsMdUp() {
  const [isMdUp, setIsMdUp] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(min-width: 768px)').matches
      : true,
  )

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)')
    function onChange() {
      setIsMdUp(media.matches)
    }
    onChange()
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  return isMdUp
}

export function BuildingInfoSection({ building }: BuildingInfoSectionProps) {
  const isMdUp = useIsMdUp()
  const [open, setOpen] = useState(isMdUp)

  useEffect(() => {
    setOpen(isMdUp)
  }, [isMdUp])

  return (
    <Card>
      <CardHeader className="gap-2">
        <button
          type="button"
          className="flex w-full items-start justify-between gap-3 text-left md:pointer-events-none"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <div className="min-w-0">
            <CardTitle className="text-base">Building details</CardTitle>
            <CardDescription>
              Name, location, and linked counts
              {!open ? ' · tap to expand' : ''}.
            </CardDescription>
          </div>
          <span className="mt-0.5 shrink-0 text-muted-foreground md:hidden">
            {open ? (
              <ChevronDown className="size-4" />
            ) : (
              <ChevronRight className="size-4" />
            )}
          </span>
        </button>
      </CardHeader>
      {open ? (
        <CardContent>
          <DetailGrid>
            <DetailField label="Display name" value={building.displayableName} />
            <DetailField label="URL" value={formatOptional(building.url)} />
            <DetailField
              label="Coordinates"
              value={formatCoordinates(building.latitude, building.longitude)}
              mono
            />
            <DetailField label="Floors linked" value={formatCount(building.floors)} />
            <DetailField
              label="Color schemas linked"
              value={formatCount(building.colorSchemes)}
            />
            <DetailField
              label="Icon"
              value={
                building.icon ? (
                  <div className="space-y-2">
                    <BuildingIcon
                      iconName={building.icon}
                      alt={`${building.displayableName} icon`}
                      className="size-16"
                      showFallbackIcon={false}
                    />
                    <span className="font-mono text-xs text-muted-foreground">
                      {building.icon}
                    </span>
                  </div>
                ) : (
                  '—'
                )
              }
            />
            <DetailField label="ID" value={building.id} mono />
            <DetailField label="Created" value={formatDateTime(building.createdAt)} />
            <DetailField label="Updated" value={formatDateTime(building.updatedAt)} />
            <DetailField label="Author" value={formatOptional(building.author)} mono />
            <DetailField
              label="Last updated by"
              value={formatOptional(building.lastUpdatedBy)}
              mono
            />
          </DetailGrid>
        </CardContent>
      ) : null}
    </Card>
  )
}
