import { useState } from 'react'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { FloorPlanEdit, FloorPlanSelection } from '@/shared/api'

import {
  applyFloorEdit,
  deleteFloorObject,
  patchGraphPoint,
  patchRoom,
  patchService,
  type FloorEditorDraft,
  type GraphDraftPatch,
  type HiddenFloorObject,
  type RoomDraftPatch,
  type ServiceDraftPatch,
} from '../lib/apply-edit'

interface FloorEditorSource {
  floorId: string
  width: number
  height: number
  rooms: Room[]
  services: Service[]
  graph: GraphPoint[]
  ready: boolean
}

function draftFromSource(source: FloorEditorSource): FloorEditorDraft {
  return {
    width: source.width,
    height: source.height,
    rooms: source.rooms,
    services: source.services,
    graph: source.graph,
  }
}

export function useFloorEditor(source: FloorEditorSource) {
  const [trackedFloorId, setTrackedFloorId] = useState<string | null>(null)
  const [selection, setSelection] = useState<FloorPlanSelection | null>(null)
  const [hidden, setHidden] = useState<HiddenFloorObject[]>([])
  const [draft, setDraft] = useState<FloorEditorDraft>(() => draftFromSource(source))
  const [baseline, setBaseline] = useState<FloorEditorDraft>(() => draftFromSource(source))

  if (source.ready && source.floorId && source.floorId !== trackedFloorId) {
    const next = draftFromSource(source)
    setTrackedFloorId(source.floorId)
    setSelection(null)
    setHidden([])
    setDraft(next)
    setBaseline(next)
  }

  function applyEdit(edit: FloorPlanEdit) {
    setDraft((current) => applyFloorEdit(current, edit))
  }

  function updateRoom(id: string, patch: RoomDraftPatch) {
    setDraft((current) => patchRoom(current, id, patch))
  }

  function updateService(id: string, patch: ServiceDraftPatch) {
    setDraft((current) => patchService(current, id, patch))
  }

  function updateGraphPoint(id: string, patch: GraphDraftPatch) {
    setDraft((current) => patchGraphPoint(current, id, patch))
  }

  function deleteObject(kind: HiddenFloorObject['kind'], id: string) {
    setDraft((current) => deleteFloorObject(current, kind, id))
    setSelection((current) =>
      current?.kind === kind && current.id === id ? null : current,
    )
    setHidden((current) =>
      current.filter((item) => item.kind !== kind || item.id !== id),
    )
  }

  function acceptBaseline(saved: FloorEditorDraft) {
    setBaseline(saved)
  }

  function toggleHidden(kind: HiddenFloorObject['kind'], id: string) {
    setHidden((current) => {
      const hiddenNow = current.some((item) => item.kind === kind && item.id === id)
      if (hiddenNow) {
        return current.filter((item) => item.kind !== kind || item.id !== id)
      }

      return [...current, { kind, id }]
    })
  }

  return {
    draft,
    baseline,
    acceptBaseline,
    selection,
    setSelection,
    hidden,
    applyEdit,
    updateRoom,
    updateService,
    updateGraphPoint,
    deleteObject,
    toggleHidden,
  }
}
