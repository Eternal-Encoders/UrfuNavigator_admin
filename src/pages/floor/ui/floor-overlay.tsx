import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router'

import type { Floor } from '@/entities/floor'
import { formatOptional } from '@/shared/lib'
import { Button, DetailField, DetailGrid } from '@/shared/ui'

interface FloorOverlayProps {
  buildingId: string
  floor: Floor
}

export function FloorOverlay({ buildingId, floor }: FloorOverlayProps) {
  const navigate = useNavigate()

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <div className="absolute left-4 top-4 max-w-sm rounded-lg border border-border/80 bg-card/90 p-4 shadow-sm backdrop-blur-sm">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2 mb-3 pointer-events-auto"
          onClick={() => navigate(`/buildings/${buildingId}`)}
        >
          <ArrowLeft className="size-4" />
          Back to building
        </Button>

        <div className="space-y-1 border-b border-border pb-3">
          <h2 className="text-base font-semibold">{floor.displayableName}</h2>
          <p className="font-mono text-xs text-muted-foreground">{floor.id}</p>
        </div>

        <DetailGrid className="mt-3 sm:grid-cols-2">
          <DetailField label="Building ID" value={floor.buildingId} mono />
          <DetailField label="Elevation" value={formatOptional(floor.elevation)} />
          <DetailField label="Width" value={formatOptional(floor.width)} />
          <DetailField label="Height" value={formatOptional(floor.height)} />
        </DetailGrid>
      </div>
    </div>
  )
}
