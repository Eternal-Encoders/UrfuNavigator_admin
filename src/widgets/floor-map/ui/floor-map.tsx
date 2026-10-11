import { FloorPlan } from '@eternal-encoders/konva-floor-plan'

import type { FloorPlanEdit, FloorPlanSelection, IColorSchema } from '@/shared/api'

import {
  isHiddenFloorObject,
  toFloorPlanRoom,
  type FloorEditorDraft,
  type HiddenFloorObject,
} from '../lib/apply-edit'
import { useViewport } from '../model/use-viewport'
import { ShapeHandles, type EditableShape } from './shape-handles'

interface FloorMapProps {
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  schemes: IColorSchema[]
  onSelect: (selection: FloorPlanSelection | null) => void
  onGeometryChange: (edit: FloorPlanEdit) => void
}

function selectedEditableShape(
  draft: FloorEditorDraft,
  selection: FloorPlanSelection | null,
  hidden: HiddenFloorObject[],
): EditableShape | null {
  if (!selection || selection.kind === 'graph') {
    return null
  }

  if (isHiddenFloorObject(hidden, selection.kind, selection.id)) {
    return null
  }

  const object =
    selection.kind === 'room'
      ? draft.rooms.find((room) => room.id === selection.id)
      : draft.services.find((service) => service.id === selection.id)

  if (!object) {
    return null
  }

  if (object.shape.type !== 'rectangle' && object.shape.type !== 'poly') {
    return null
  }

  return { kind: selection.kind, id: object.id, shape: object.shape }
}

export function FloorMap({
  draft,
  selection,
  hidden,
  schemes,
  onSelect,
  onGeometryChange,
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
  const editableShape = selectedEditableShape(draft, selection, hidden)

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
          <ShapeHandles target={editableShape} onGeometryChange={onGeometryChange} />
        </FloorPlan>
      )}
    </div>
  )
}
