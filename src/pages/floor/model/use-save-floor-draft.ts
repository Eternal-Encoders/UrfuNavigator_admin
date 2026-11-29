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

function mergeCreatedIntoBaseline<T extends { id: string }>(
  baseline: T[],
  remappedDraft: T[],
  idMap: Map<string, string>,
): T[] {
  const createdServerIds = new Set(idMap.values())
  const baselineIds = new Set(baseline.map((item) => item.id))
  const created = remappedDraft.filter(
    (item) => createdServerIds.has(item.id) && !baselineIds.has(item.id),
  )
  return [...baseline, ...created]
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

function errorMessage(error: unknown, step: string): string {
  if (
    error &&
    typeof error === 'object' &&
    'data' in error &&
    typeof (error as { data: unknown }).data === 'string' &&
    (error as { data: string }).data.trim()
  ) {
    return `${step}: ${(error as { data: string }).data}`
  }

  return `${step} failed. Some changes may already be on the server — review before saving again.`
}

export interface SaveFloorDraftResult {
  draft: FloorEditorDraft
  baseline: FloorEditorDraft
  idMap: Map<string, string>
  complete: boolean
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

    const idMap = new Map<string, string>()
    let step = 'Save floor'

    try {
      if (
        floor &&
        (baseline.width !== draft.width || baseline.height !== draft.height)
      ) {
        step = 'Update floor size'
        await updateFloor({
          ...floor,
          width: draft.width,
          height: draft.height,
        }).unwrap()
      }

      step = 'Create rooms'
      for (const room of addedItems(baseline.rooms, draft.rooms)) {
        const created = await createFloorRoom({
          floorId,
          body: withoutAuditId(room),
        }).unwrap()
        idMap.set(room.id, created.id)
      }
      step = 'Create services'
      for (const service of addedItems(baseline.services, draft.services)) {
        const created = await createFloorService({
          floorId,
          body: withoutAuditId(service),
        }).unwrap()
        idMap.set(service.id, created.id)
      }
      step = 'Create graph points'
      for (const point of addedItems(baseline.graph, draft.graph)) {
        const created = await createFloorGraphPoint({
          floorId,
          body: withoutAuditId(point),
        }).unwrap()
        idMap.set(point.id, created.id)
      }

      const remapped = remapDraft(draft, idMap)

      step = 'Update rooms'
      for (const room of changedItems(baseline.rooms, remapped.rooms)) {
        await updateRoom(room).unwrap()
      }
      step = 'Update services'
      for (const service of changedItems(baseline.services, remapped.services)) {
        await updateService(service).unwrap()
      }
      step = 'Update graph points'
      for (const point of changedItems(baseline.graph, remapped.graph)) {
        await updateGraphPoint(point).unwrap()
      }
      step = 'Delete rooms'
      for (const roomId of removedIds(baseline.rooms, remapped.rooms)) {
        await deleteFloorRoom({ floorId, childId: roomId }).unwrap()
      }
      step = 'Delete services'
      for (const serviceId of removedIds(baseline.services, remapped.services)) {
        await deleteFloorService({ floorId, childId: serviceId }).unwrap()
      }
      step = 'Delete graph points'
      for (const pointId of removedIds(baseline.graph, remapped.graph)) {
        await deleteFloorGraphPoint({ floorId, childId: pointId }).unwrap()
      }

      step = 'Update linked stairs'
      for (const remote of remapRemotePoints(pendingRemoteGraph, idMap)) {
        await updateGraphPoint(withoutOrder(remote)).unwrap()
      }

      return {
        draft: remapped,
        baseline: remapped,
        idMap,
        complete: true,
      }
    } catch (caught) {
      setError(errorMessage(caught, step))

      if (idMap.size === 0) {
        return null
      }

      const remapped = remapDraft(draft, idMap)
      const remappedBaseline: FloorEditorDraft = {
        ...baseline,
        rooms: mergeCreatedIntoBaseline(baseline.rooms, remapped.rooms, idMap),
        services: mergeCreatedIntoBaseline(baseline.services, remapped.services, idMap),
        graph: mergeCreatedIntoBaseline(baseline.graph, remapped.graph, idMap),
      }

      return {
        draft: remapped,
        baseline: remappedBaseline,
        idMap,
        complete: false,
      }
    } finally {
      setIsSaving(false)
    }
  }

  return { save, isSaving, error }
}
