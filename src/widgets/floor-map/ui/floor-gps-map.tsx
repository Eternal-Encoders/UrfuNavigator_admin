import type { ReactNode } from 'react'
import { FloorPlan } from '@eternal-encoders/konva-floor-plan'

import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { IColorSchema } from '@/shared/api'

import { toFloorPlanRoom } from '../lib/apply-edit'
import { useViewport } from '../model/use-viewport'
import { MapClickLayer } from './map-click-layer'

interface FloorGpsMapProps {
  width: number
  height: number
  rooms: Room[]
  services: Service[]
  schemes: IColorSchema[]
  gpsMarker?: { x: number; y: number; rotation: number } | null
  clickEnabled?: boolean
  onMapClick?: (point: { x: number; y: number }) => void
  children?: ReactNode
}

export function FloorGpsMap({
  width,
  height,
  rooms,
  services,
  schemes,
  gpsMarker = null,
  clickEnabled = false,
  onMapClick,
  children,
}: FloorGpsMapProps) {
  const { containerRef, viewport } = useViewport()

  return (
    <div ref={containerRef} className="absolute inset-0 bg-background">
      {viewport.width > 0 && viewport.height > 0 && (
        <FloorPlan
          floor={{
            width,
            height,
            rooms: rooms.map(toFloorPlanRoom),
            services,
          }}
          schemes={schemes}
          theme="light"
          viewport={viewport}
          gpsMarker={gpsMarker ?? undefined}
        >
          {onMapClick && (
            <MapClickLayer
              width={width}
              height={height}
              enabled={clickEnabled}
              onMapClick={onMapClick}
            />
          )}
          {children}
        </FloorPlan>
      )}
    </div>
  )
}
