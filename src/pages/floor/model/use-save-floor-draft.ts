import { useState } from 'react'

import {
  useDeleteFloorGraphPointMutation,
  useDeleteFloorRoomMutation,
  useDeleteFloorServiceMutation,
  useUpdateFloorMutation,
  type Floor,
} from '@/entities/floor'
import {
  useCreateFloorGraphPointMutation,
  useUpdateGraphPointMutation,
  type GraphPoint,
} from '@/entities/graph-point'
import { useCreateFloorRoomMutation, useUpdateRoomMutation } from '@/entities/room'
import { useCreateFloorServiceMutation, useUpdateServiceMutation } from '@/entities/service'
import type { FloorEditorDraft } from '@/widgets/floor-map'

function withoutOrder<T extends { id: string }>(item: T): T {
  const copy = { ...item } as T & { order?: number }
  delete copy.order
  return copy
}

function storedJson<T extends { id: string }>(item: T): string {
  return JSON.stringify(withoutOrder(item))
}

function withoutAuditId<T extends { id: string; createdAt: string; updatedAt: string; author: string; lastUpdatedBy: string }>(
  item: T,
) {
  const { id: _id, createdAt: _createdAt, updatedAt: _updatedAt, author: _author, lastUpdatedBy: _lastUpdatedBy, ...body } =
    withoutOrder(item)
  return body
}

function changedItems<T extends { id: string }>(baseline: T[], draft: T[]): T[] {
  const baselineById = new Map(baseline.map((item) => [item.id, storedJson(item)]))
  return draft.flatMap((item) => {
    const previous = baselineById.get(item.id)
    if (!previous || previous === storedJson(item)) {
      return []
    }

    return [withoutOrder(item)]
  })
}

function addedItems<T extends { id: string }>(baseline: T[], draft: T[]): T[] {
  const baselineIds = new Set(baseline.map((item) => item.id))
  return draft.flatMap((item) => (baselineIds.has(item.id) ? [] : [withoutOrder(item)]))
}

function removedIds<T extends { id: string }>(baseline: T[], draft: T[]): string[] {
  const draftIds = new Set(draft.map((item) => item.id))
  return baseline.flatMap((item) => (draftIds.has(item.id) ? [] : [item.id]))
}

function remapId(id: string, idMap: Map<string, string>) {
  return idMap.get(id) ?? id
}

function remapDraft(draft: FloorEditorDraft, idMap: Map<string, string>): FloorEditorDraft {
  if (idMap.size === 0) {
    return draft
  }

  return {
    ...draft,
    rooms: draft.rooms.map((room) => ({
      ...room,
      id: remapId(room.id, idMap),
      pointId: room.pointId ? remapId(room.pointId, idMap) : room.pointId,
    })),
    services: draft.services.map((service) => ({
      ...service,
      id: remapId(service.id, idMap),
    })),
    graph: draft.graph.map((point) => ({
      ...point,
      id: remapId(point.id, idMap),
      links: point.links.map((link) => remapId(link, idMap)),
    })),
  }
}

export function floorDraftsEqual(baseline: FloorEditorDraft, draft: FloorEditorDraft): boolean {
  return (
    baseline.width === draft.width &&
    baseline.height === draft.height &&
    changedItems(baseline.rooms, draft.rooms).length === 0 &&
    changedItems(baseline.services, draft.services).length === 0 &&
    changedItems(baseline.graph, draft.graph).length === 0 &&
    addedItems(baseline.rooms, draft.rooms).length === 0 &&
    addedItems(baseline.services, draft.services).length === 0 &&
    addedItems(baseline.graph, draft.graph).length === 0 &&
    removedIds(baseline.rooms, draft.rooms).length === 0 &&
    removedIds(baseline.services, draft.services).length === 0 &&
    removedIds(baseline.graph, draft.graph).length === 0
  )
}

export function floorEditorIsDirty(
  baseline: FloorEditorDraft,
  draft: FloorEditorDraft,
  pendingRemoteCount: number,
): boolean {
  return !floorDraftsEqual(baseline, draft) || pendingRemoteCount > 0
}

function remapRemotePoints(
  remotes: GraphPoint[],
  idMap: Map<string, string>,
): GraphPoint[] {
  if (idMap.size === 0) {
    return remotes
  }

  return remotes.map((point) => ({
    ...point,
    links: point.links.map((link) => remapId(link, idMap)),
  }))
}

export interface SaveFloorDraftResult {
  draft: FloorEditorDraft
  idMap: Map<string, string>
}

export function useSaveFloorDraft(floor: Floor | undefined) {
  const floorId = floor?.id ?? ''
  const [updateFloor] = useUpdateFloorMutation()
  const [updateRoom] = useUpdateRoomMutation()
  const [updateService] = useUpdateServiceMutation()
  const [updateGraphPoint] = useUpdateGraphPointMutation()
  const [createFloorRoom] = useCreateFloorRoomMutation()
  const [createFloorService] = useCreateFloorServiceMutation()
  const [createFloorGraphPoint] = useCreateFloorGraphPointMutation()
  const [deleteFloorRoom] = useDeleteFloorRoomMutation()
  const [deleteFloorService] = useDeleteFloorServiceMutation()
  const [deleteFloorGraphPoint] = useDeleteFloorGraphPointMutation()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(
    baseline: FloorEditorDraft,
    draft: FloorEditorDraft,
    pendingRemoteGraph: GraphPoint[] = [],
  ): Promise<SaveFloorDraftResult | null> {
    setIsSaving(true)
    setError(null)

    try {
      if (
        floor &&
        (baseline.width !== draft.width || baseline.height !== draft.height)
      ) {
        await updateFloor({
          ...floor,
          width: draft.width,
          height: draft.height,
        }).unwrap()
      }

      const idMap = new Map<string, string>()

      for (const room of addedItems(baseline.rooms, draft.rooms)) {
        const created = await createFloorRoom({
          floorId,
          body: withoutAuditId(room),
        }).unwrap()
        idMap.set(room.id, created.id)
      }
      for (const service of addedItems(baseline.services, draft.services)) {
        const created = await createFloorService({
          floorId,
          body: withoutAuditId(service),
        }).unwrap()
        idMap.set(service.id, created.id)
      }
      for (const point of addedItems(baseline.graph, draft.graph)) {
        const created = await createFloorGraphPoint({
          floorId,
          body: withoutAuditId(point),
        }).unwrap()
        idMap.set(point.id, created.id)
      }

      const remapped = remapDraft(draft, idMap)

      for (const room of changedItems(baseline.rooms, remapped.rooms)) {
        await updateRoom(room).unwrap()
      }
      for (const service of changedItems(baseline.services, remapped.services)) {
        await updateService(service).unwrap()
      }
      for (const point of changedItems(baseline.graph, remapped.graph)) {
        await updateGraphPoint(point).unwrap()
      }
      for (const roomId of removedIds(baseline.rooms, remapped.rooms)) {
        await deleteFloorRoom({ floorId, childId: roomId }).unwrap()
      }
      for (const serviceId of removedIds(baseline.services, remapped.services)) {
        await deleteFloorService({ floorId, childId: serviceId }).unwrap()
      }
      for (const pointId of removedIds(baseline.graph, remapped.graph)) {
        await deleteFloorGraphPoint({ floorId, childId: pointId }).unwrap()
      }

      for (const remote of remapRemotePoints(pendingRemoteGraph, idMap)) {
        await updateGraphPoint(withoutOrder(remote)).unwrap()
      }

      return { draft: remapped, idMap }
    } catch {
      setError('Could not save the floor.')
      return null
    } finally {
      setIsSaving(false)
    }
  }

  return { save, isSaving, error }
}
