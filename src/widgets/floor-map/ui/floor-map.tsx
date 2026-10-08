import { FloorPlan } from '@eternal-encoders/konva-floor-plan'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { IColorSchema } from '@/shared/api'

import { toFloorPlanRoom } from '../lib/apply-edit'
import { useFloorEditor } from '../model/use-floor-editor'
import { useViewport } from '../model/use-viewport'

interface FloorMapProps {
  floorId: string
  width: number
  height: number
  rooms: Room[]
  services: Service[]
  graph: GraphPoint[]
  schemes: IColorSchema[]
}

export function FloorMap({
  floorId,
  width,
  height,
  rooms,
  services,
  graph,
  schemes,
}: FloorMapProps) {
  const { containerRef, viewport } = useViewport()
  const { draft, selection, setSelection, applyEdit } = useFloorEditor({
    floorId,
    width,
    height,
    rooms,
    services,
    graph,
  })

  return (
    <div ref={containerRef} className="absolute inset-0 bg-background">
      {viewport.width > 0 && viewport.height > 0 && (
        <FloorPlan
          floor={{
            width: draft.width,
            height: draft.height,
            rooms: draft.rooms.map(toFloorPlanRoom),
            services: draft.services,
            graph: draft.graph.map((point) => ({
              id: point.id,
              x: point.x,
              y: point.y,
              links: point.links,
            })),
          }}
          schemes={schemes}
          theme="light"
          viewport={viewport}
          showGraph
          editor={{
            selection,
            onSelect: setSelection,
            onGeometryChange: applyEdit,
          }}
        />
      )}
    </div>
  )
}
