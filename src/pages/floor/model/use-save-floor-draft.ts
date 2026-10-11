import { useState } from 'react'

import { useDeleteFloorGraphPointMutation, useDeleteFloorRoomMutation, useDeleteFloorServiceMutation } from '@/entities/floor'
import { useUpdateGraphPointMutation } from '@/entities/graph-point'
import { useUpdateRoomMutation } from '@/entities/room'
import { useUpdateServiceMutation } from '@/entities/service'
import type { FloorEditorDraft } from '@/widgets/floor-map'

function withoutOrder<T extends { id: string }>(item: T): T {
  const copy = { ...item } as T & { order?: number }
  delete copy.order
  return copy
}

function storedJson<T extends { id: string }>(item: T): string {
  return JSON.stringify(withoutOrder(item))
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

function removedIds<T extends { id: string }>(baseline: T[], draft: T[]): string[] {
  const draftIds = new Set(draft.map((item) => item.id))
  return baseline.flatMap((item) => (draftIds.has(item.id) ? [] : [item.id]))
}

export function floorDraftsEqual(baseline: FloorEditorDraft, draft: FloorEditorDraft): boolean {
  return (
    changedItems(baseline.rooms, draft.rooms).length === 0 &&
    changedItems(baseline.services, draft.services).length === 0 &&
    changedItems(baseline.graph, draft.graph).length === 0 &&
    removedIds(baseline.rooms, draft.rooms).length === 0 &&
    removedIds(baseline.services, draft.services).length === 0 &&
    removedIds(baseline.graph, draft.graph).length === 0
  )
}

export function useSaveFloorDraft(floorId: string) {
  const [updateRoom] = useUpdateRoomMutation()
  const [updateService] = useUpdateServiceMutation()
  const [updateGraphPoint] = useUpdateGraphPointMutation()
  const [deleteFloorRoom] = useDeleteFloorRoomMutation()
  const [deleteFloorService] = useDeleteFloorServiceMutation()
  const [deleteFloorGraphPoint] = useDeleteFloorGraphPointMutation()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function save(baseline: FloorEditorDraft, draft: FloorEditorDraft) {
    setIsSaving(true)
    setError(null)

    try {
      for (const room of changedItems(baseline.rooms, draft.rooms)) {
        await updateRoom(room).unwrap()
      }
      for (const service of changedItems(baseline.services, draft.services)) {
        await updateService(service).unwrap()
      }
      for (const point of changedItems(baseline.graph, draft.graph)) {
        await updateGraphPoint(point).unwrap()
      }
      for (const roomId of removedIds(baseline.rooms, draft.rooms)) {
        await deleteFloorRoom({ floorId, childId: roomId }).unwrap()
      }
      for (const serviceId of removedIds(baseline.services, draft.services)) {
        await deleteFloorService({ floorId, childId: serviceId }).unwrap()
      }
      for (const pointId of removedIds(baseline.graph, draft.graph)) {
        await deleteFloorGraphPoint({ floorId, childId: pointId }).unwrap()
      }
      return true
    } catch {
      setError('Could not save the floor.')
      return false
    } finally {
      setIsSaving(false)
    }
  }

  return { save, isSaving, error }
}
