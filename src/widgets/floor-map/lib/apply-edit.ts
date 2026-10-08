import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { FloorPlanEdit, IRoom, IShape } from '@/shared/api'

export interface FloorEditorDraft {
  width: number
  height: number
  rooms: Room[]
  services: Service[]
  graph: GraphPoint[]
}

function patchRooms(rooms: Room[], id: string, shape: IShape): Room[] {
  return rooms.map((room) => (room.id === id ? { ...room, shape } : room))
}

export function applyFloorEdit(
  draft: FloorEditorDraft,
  edit: FloorPlanEdit,
): FloorEditorDraft {
  if (edit.kind === 'room') {
    return { ...draft, rooms: patchRooms(draft.rooms, edit.id, edit.shape) }
  }

  if (edit.kind === 'service') {
    return {
      ...draft,
      services: draft.services.map((service) =>
        service.id === edit.id ? { ...service, shape: edit.shape } : service,
      ),
    }
  }

  return {
    ...draft,
    graph: draft.graph.map((point) =>
      point.id === edit.id ? { ...point, x: edit.x, y: edit.y } : point,
    ),
  }
}

export function toFloorPlanRoom(room: Room): IRoom {
  return {
    id: room.id,
    displayableName: room.displayableName,
    shape: room.shape,
    pointId: room.pointId,
    type: room.type,
    children: room.children,
    colorSchema: room.colorSchema,
    isBorder: room.isBorder,
    isFill: room.isFill,
  }
}
