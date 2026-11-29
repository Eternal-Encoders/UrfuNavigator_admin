import { useState } from 'react'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { FloorPlanEdit, FloorPlanSelection } from '@/shared/api'

import {
  addFloorObject,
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
import { clampFloorSize } from '../lib/floor-bounds'
import {
  addLinkToPoint,
  alignPathPoints,
  removeLink,
  removeLinkFromPoint,
  setLink,
  toggleLink,
} from '../lib/graph-links'

export interface GraphSelectModifiers {
  ctrlKey: boolean
  shiftKey: boolean
}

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

function prunePendingForDeletedLocal(
  pending: Record<string, GraphPoint>,
  deletedId: string,
): Record<string, GraphPoint> {
  const next: Record<string, GraphPoint> = {}
  for (const [id, point] of Object.entries(pending)) {
    if (point.id === deletedId) {
      continue
    }

    next[id] = removeLinkFromPoint(point, deletedId)
  }
  return next
}

export function useFloorEditor(source: FloorEditorSource) {
  const [trackedFloorId, setTrackedFloorId] = useState<string | null>(null)
  const [selection, setSelection] = useState<FloorPlanSelection | null>(null)
  const [hidden, setHidden] = useState<HiddenFloorObject[]>([])
  const [draft, setDraft] = useState<FloorEditorDraft>(() => draftFromSource(source))
  const [baseline, setBaseline] = useState<FloorEditorDraft>(() => draftFromSource(source))
  const [pendingRemoteGraph, setPendingRemoteGraph] = useState<Record<string, GraphPoint>>(
    {},
  )

  if (source.ready && source.floorId && source.floorId !== trackedFloorId) {
    const next = draftFromSource(source)
    setTrackedFloorId(source.floorId)
    setSelection(null)
    setHidden([])
    setDraft(next)
    setBaseline(next)
    setPendingRemoteGraph({})
  }

  function applyEdit(edit: FloorPlanEdit) {
    setDraft((current) => applyFloorEdit(current, edit))
  }

  function setFloorSize(width: number, height: number) {
    setDraft((current) => {
      const next = clampFloorSize(current, width, height)
      if (next.width === current.width && next.height === current.height) {
        return current
      }

      return { ...current, width: next.width, height: next.height }
    })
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

  function addObject(
    kind: HiddenFloorObject['kind'],
    object: Room | Service | GraphPoint,
  ) {
    setDraft((current) => addFloorObject(current, kind, object))
    setSelection({ kind, id: object.id })
  }

  function addGraphPoint(point: GraphPoint) {
    setDraft((current) => {
      const selectedId =
        selection?.kind === 'graph' ? selection.id : null
      let nextGraph = [...current.graph, point]
      if (selectedId && current.graph.some((item) => item.id === selectedId)) {
        nextGraph = setLink(nextGraph, selectedId, point.id)
      }
      return { ...current, graph: nextGraph }
    })
    setSelection({ kind: 'graph', id: point.id })
  }

  function handleGraphSelect(id: string, modifiers: GraphSelectModifiers) {
    const currentId =
      selection?.kind === 'graph' ? selection.id : null

    if (!currentId || currentId === id) {
      setSelection({ kind: 'graph', id })
      return
    }

    if (modifiers.ctrlKey) {
      setDraft((current) => ({
        ...current,
        graph: toggleLink(current.graph, currentId, id),
      }))
      setSelection({ kind: 'graph', id })
      return
    }

    if (modifiers.shiftKey) {
      setDraft((current) => ({
        ...current,
        graph: alignPathPoints(current.graph, currentId, id),
      }))
      setSelection({ kind: 'graph', id })
      return
    }

    setSelection({ kind: 'graph', id })
  }

  function unlinkGraphPoint(id: string, peerId: string) {
    setDraft((current) => {
      const peerOnFloor = current.graph.some((point) => point.id === peerId)
      if (peerOnFloor) {
        return { ...current, graph: removeLink(current.graph, id, peerId) }
      }

      return {
        ...current,
        graph: current.graph.map((point) =>
          point.id === id ? removeLinkFromPoint(point, peerId) : point,
        ),
      }
    })

    setPendingRemoteGraph((current) => {
      const existing = current[peerId]
      if (!existing) {
        return current
      }

      return {
        ...current,
        [peerId]: removeLinkFromPoint(existing, id),
      }
    })
  }

  function unlinkRemoteGraphPoint(
    localId: string,
    remote: GraphPoint,
  ) {
    setDraft((current) => ({
      ...current,
      graph: current.graph.map((point) =>
        point.id === localId ? removeLinkFromPoint(point, remote.id) : point,
      ),
    }))
    setPendingRemoteGraph((current) => {
      const base = current[remote.id] ?? remote
      return {
        ...current,
        [remote.id]: removeLinkFromPoint(base, localId),
      }
    })
  }

  function linkRemoteStair(localId: string, remote: GraphPoint) {
    setDraft((current) => ({
      ...current,
      graph: current.graph.map((point) =>
        point.id === localId ? addLinkToPoint(point, remote.id) : point,
      ),
    }))
    setPendingRemoteGraph((current) => {
      const base = current[remote.id] ?? remote
      return {
        ...current,
        [remote.id]: addLinkToPoint(base, localId),
      }
    })
  }

  function deleteObject(kind: HiddenFloorObject['kind'], id: string) {
    setDraft((current) => deleteFloorObject(current, kind, id))
    setSelection((current) =>
      current?.kind === kind && current.id === id ? null : current,
    )
    setHidden((current) =>
      current.filter((item) => item.kind !== kind || item.id !== id),
    )

    if (kind === 'graph') {
      setPendingRemoteGraph((current) => prunePendingForDeletedLocal(current, id))
    }
  }

  function acceptBaseline(saved: FloorEditorDraft) {
    setBaseline(saved)
  }

  function remapSelectionAndHidden(idMap: Map<string, string>) {
    setSelection((current) => {
      if (!current) {
        return current
      }

      const nextId = idMap.get(current.id)
      return nextId ? { ...current, id: nextId } : current
    })
    setHidden((current) =>
      current.map((item) => {
        const nextId = idMap.get(item.id)
        return nextId ? { ...item, id: nextId } : item
      }),
    )
  }

  function acceptSaved(saved: FloorEditorDraft, idMap?: Map<string, string>) {
    setDraft(saved)
    setBaseline(saved)
    setPendingRemoteGraph({})
    if (!idMap || idMap.size === 0) {
      return
    }

    remapSelectionAndHidden(idMap)
  }

  /** Apply server ids after a partial save so retry does not duplicate creates. */
  function acceptPartialSave(
    nextDraft: FloorEditorDraft,
    nextBaseline: FloorEditorDraft,
    idMap: Map<string, string>,
  ) {
    setDraft(nextDraft)
    setBaseline(nextBaseline)
    if (idMap.size > 0) {
      remapSelectionAndHidden(idMap)
    }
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
    pendingRemoteGraph,
    applyEdit,
    setFloorSize,
    updateRoom,
    updateService,
    updateGraphPoint,
    addObject,
    addGraphPoint,
    handleGraphSelect,
    unlinkGraphPoint,
    unlinkRemoteGraphPoint,
    linkRemoteStair,
    deleteObject,
    acceptSaved,
    acceptPartialSave,
    toggleHidden,
  }
}
