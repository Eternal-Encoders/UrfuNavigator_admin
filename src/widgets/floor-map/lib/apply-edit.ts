import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type {
  FloorPlanEdit,
  FloorPlanSelection,
  GraphPointType,
  IRoom,
  IShape,
} from '@/shared/api'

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

export interface HiddenFloorObject {
  kind: FloorPlanSelection['kind']
  id: string
}

export interface RoomDraftPatch {
  displayableName?: string
  pointId?: string | null
  type?: GraphPointType | null
  colorSchema?: string | null
  isBorder?: boolean
  isFill?: boolean
  shape?: IShape
  children?: IShape[]
}

export interface ServiceDraftPatch {
  displayableName?: string
  colorSchema?: string | null
  isBorder?: boolean
  isFill?: boolean
  shape?: IShape
}

export interface GraphDraftPatch {
  displayableName?: string
  x?: number
  y?: number
  types?: GraphPointType[]
  links?: string[]
  description?: string
  info?: string
  isPassFree?: boolean
}

export function isHiddenFloorObject(
  hidden: HiddenFloorObject[],
  kind: HiddenFloorObject['kind'],
  id: string,
): boolean {
  return hidden.some((item) => item.kind === kind && item.id === id)
}

export function patchRoom(
  draft: FloorEditorDraft,
  id: string,
  patch: RoomDraftPatch,
): FloorEditorDraft {
  return {
    ...draft,
    rooms: draft.rooms.map((room) => (room.id === id ? { ...room, ...patch } : room)),
  }
}

export function patchService(
  draft: FloorEditorDraft,
  id: string,
  patch: ServiceDraftPatch,
): FloorEditorDraft {
  return {
    ...draft,
    services: draft.services.map((service) =>
      service.id === id ? { ...service, ...patch } : service,
    ),
  }
}

export function patchGraphPoint(
  draft: FloorEditorDraft,
  id: string,
  patch: GraphDraftPatch,
): FloorEditorDraft {
  return {
    ...draft,
    graph: draft.graph.map((point) =>
      point.id === id ? { ...point, ...patch } : point,
    ),
  }
}

export function addFloorObject(
  draft: FloorEditorDraft,
  kind: HiddenFloorObject['kind'],
  object: Room | Service | GraphPoint,
): FloorEditorDraft {
  if (kind === 'room') {
    return { ...draft, rooms: [...draft.rooms, object as Room] }
  }

  if (kind === 'service') {
    return { ...draft, services: [...draft.services, object as Service] }
  }

  return { ...draft, graph: [...draft.graph, object as GraphPoint] }
}

export function deleteFloorObject(
  draft: FloorEditorDraft,
  kind: HiddenFloorObject['kind'],
  id: string,
): FloorEditorDraft {
  if (kind === 'room') {
    return { ...draft, rooms: draft.rooms.filter((room) => room.id !== id) }
  }

  if (kind === 'service') {
    return {
      ...draft,
      services: draft.services.filter((service) => service.id !== id),
    }
  }

  return {
    ...draft,
    graph: draft.graph
      .filter((point) => point.id !== id)
      .map((point) => ({
        ...point,
        links: point.links.filter((link) => link !== id),
      })),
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
