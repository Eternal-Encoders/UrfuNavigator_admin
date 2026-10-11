import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { FloorPlanSelection } from '@/shared/api'

import type { FloorEditorDraft } from './apply-edit'

export type SelectedFloorObject =
  | { kind: 'room'; object: Room }
  | { kind: 'service'; object: Service }
  | { kind: 'graph'; object: GraphPoint }

export function resolveSelectedObject(
  draft: FloorEditorDraft,
  selection: FloorPlanSelection | null,
): SelectedFloorObject | null {
  if (!selection) {
    return null
  }

  if (selection.kind === 'room') {
    const object = draft.rooms.find((room) => room.id === selection.id)
    return object ? { kind: 'room', object } : null
  }

  if (selection.kind === 'service') {
    const object = draft.services.find((service) => service.id === selection.id)
    return object ? { kind: 'service', object } : null
  }

  const object = draft.graph.find((point) => point.id === selection.id)
  return object ? { kind: 'graph', object } : null
}
