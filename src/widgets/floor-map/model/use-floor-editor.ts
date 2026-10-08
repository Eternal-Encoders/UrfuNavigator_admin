import { useEffect, useState } from 'react'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { FloorPlanEdit, FloorPlanSelection } from '@/shared/api'

import { applyFloorEdit, type FloorEditorDraft } from '../lib/apply-edit'

interface FloorEditorSource {
  floorId: string
  width: number
  height: number
  rooms: Room[]
  services: Service[]
  graph: GraphPoint[]
}

export function useFloorEditor(source: FloorEditorSource) {
  const [selection, setSelection] = useState<FloorPlanSelection | null>(null)
  const [draft, setDraft] = useState<FloorEditorDraft>({
    width: source.width,
    height: source.height,
    rooms: source.rooms,
    services: source.services,
    graph: source.graph,
  })

  useEffect(() => {
    setSelection(null)
    setDraft({
      width: source.width,
      height: source.height,
      rooms: source.rooms,
      services: source.services,
      graph: source.graph,
    })
  }, [
    source.floorId,
    source.width,
    source.height,
    source.rooms,
    source.services,
    source.graph,
  ])

  function applyEdit(edit: FloorPlanEdit) {
    setDraft((current) => applyFloorEdit(current, edit))
  }

  return {
    draft,
    selection,
    setSelection,
    applyEdit,
  }
}
