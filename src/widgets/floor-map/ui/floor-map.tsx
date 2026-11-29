import { FloorPlan } from '@eternal-encoders/konva-floor-plan'

import type { FloorPlanEdit, FloorPlanSelection, IColorSchema, IShape } from '@/shared/api'

import {
  isHiddenFloorObject,
  toFloorPlanRoom,
  type FloorEditorDraft,
  type HiddenFloorObject,
} from '../lib/apply-edit'
import { contentExtent } from '../lib/floor-bounds'
import { useViewport } from '../model/use-viewport'
import { FloorBounds } from './floor-bounds'
import { FloorBackgroundHelper } from './floor-background-helper'
import { ShapeHandles, type HandleTarget } from './shape-handles'

interface FloorMapProps {
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  schemes: IColorSchema[]
  onSelect: (selection: FloorPlanSelection | null) => void
  onGeometryChange: (edit: FloorPlanEdit) => void
  onChildrenChange: (id: string, children: IShape[]) => void
  onFloorSize: (width: number, height: number) => void
  backgroundImage: {
    imageUrl: string | null
    x: number
    y: number
    width: number
    height: number
    opacity: number
    rotation: number
  }
  onBackgroundImageChange: (next: {
    x: number
    y: number
    width: number
    height: number
    rotation: number
  }) => void
}

function selectedHandleTarget(
  draft: FloorEditorDraft,
  selection: FloorPlanSelection | null,
  hidden: HiddenFloorObject[],
): HandleTarget | null {
  if (!selection || selection.kind === 'graph') {
    return null
  }

  if (isHiddenFloorObject(hidden, selection.kind, selection.id)) {
    return null
  }

  if (selection.kind === 'room') {
    const room = draft.rooms.find((item) => item.id === selection.id)
    if (!room) {
      return null
    }

    return { kind: 'room', id: room.id, shape: room.shape, children: room.children }
  }

  const service = draft.services.find((item) => item.id === selection.id)
  if (!service) {
    return null
  }

  return { kind: 'service', id: service.id, shape: service.shape, children: [] }
}

export function FloorMap({
  draft,
  selection,
  hidden,
  schemes,
  onSelect,
  onGeometryChange,
  onChildrenChange,
  onFloorSize,
  backgroundImage,
  onBackgroundImageChange,
}: FloorMapProps) {
  const { containerRef, viewport } = useViewport()
  const rooms = draft.rooms.filter(
    (room) => !isHiddenFloorObject(hidden, 'room', room.id),
  )
  const services = draft.services.filter(
    (service) => !isHiddenFloorObject(hidden, 'service', service.id),
  )
  const graph = draft.graph.filter(
    (point) => !isHiddenFloorObject(hidden, 'graph', point.id),
  )
  const handleTarget = selectedHandleTarget(draft, selection, hidden)
  const extent = contentExtent(draft)

  return (
    <div ref={containerRef} className="absolute inset-0 bg-background">
      {viewport.width > 0 && viewport.height > 0 && (
        <FloorPlan
          floor={{
            width: draft.width,
            height: draft.height,
            rooms: rooms.map(toFloorPlanRoom),
            services,
            graph: graph.map((point) => ({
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
            onSelect,
            onGeometryChange,
          }}
        >
          {backgroundImage.imageUrl && (
            <FloorBackgroundHelper
              imageUrl={backgroundImage.imageUrl}
              x={backgroundImage.x}
              y={backgroundImage.y}
              width={backgroundImage.width}
              height={backgroundImage.height}
              opacity={backgroundImage.opacity}
              rotation={backgroundImage.rotation}
              onChange={onBackgroundImageChange}
            />
          )}
          <FloorBounds
            width={draft.width}
            height={draft.height}
            minWidth={extent.width}
            minHeight={extent.height}
            onSizeChange={onFloorSize}
          />
          <ShapeHandles
            target={handleTarget}
            onGeometryChange={onGeometryChange}
            onChildrenChange={onChildrenChange}
          />
        </FloorPlan>
      )}
    </div>
  )
}
