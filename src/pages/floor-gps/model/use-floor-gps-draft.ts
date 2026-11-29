import { useCallback, useState } from 'react'

import type { BuildingGps } from '@/entities/building'
import type { Floor, FloorGps, StabilForceGps } from '@/entities/floor'

import {
  draftToFloorGps,
  emptyFloorGpsDraft,
  floorGpsToDraft,
  isFloorGpsDraftValid,
  sameFloorGps,
  type FloorGpsDraft,
} from '../lib/floor-gps-draft'

function draftFromFloor(
  floor: Floor,
  buildingGps: BuildingGps[] | null | undefined,
): FloorGpsDraft {
  return floor.gps
    ? floorGpsToDraft(floor.gps)
    : emptyFloorGpsDraft(buildingGps ?? null, floor.id)
}

function floorSourceKey(floor: Floor | undefined): string {
  if (!floor) {
    return ''
  }

  return `${floor.id}:${floor.updatedAt}:${JSON.stringify(floor.gps ?? null)}`
}

export function useFloorGpsDraft(
  floor: Floor | undefined,
  buildingGps: BuildingGps[] | null | undefined,
) {
  const sourceKey = floorSourceKey(floor)
  const [state, setState] = useState<{
    sourceKey: string
    draft: FloorGpsDraft | null
    selectedForceIndex: number | null
  }>(() => ({
    sourceKey,
    draft: floor ? draftFromFloor(floor, buildingGps) : null,
    selectedForceIndex: null,
  }))

  if (sourceKey !== state.sourceKey) {
    setState({
      sourceKey,
      draft: floor ? draftFromFloor(floor, buildingGps) : null,
      selectedForceIndex: null,
    })
  }

  const draft = state.draft
  const selectedForceIndex = state.selectedForceIndex

  const patchDraft = useCallback((patch: Partial<FloorGpsDraft>) => {
    setState((current) =>
      current.draft
        ? { ...current, draft: { ...current.draft, ...patch } }
        : current,
    )
  }, [])

  const setSelectedForceIndex = useCallback((index: number | null) => {
    setState((current) => ({ ...current, selectedForceIndex: index }))
  }, [])

  const addForce = useCallback((point: { x: number; y: number }) => {
    setState((current) => {
      if (!current.draft) {
        return current
      }

      const nextForces: StabilForceGps[] = [
        ...current.draft.forces,
        {
          point: { x: point.x, y: point.y },
          force: { x: 0, y: 0 },
        },
      ]

      return {
        ...current,
        draft: { ...current.draft, forces: nextForces },
        selectedForceIndex: nextForces.length - 1,
      }
    })
  }, [])

  const updateForce = useCallback((index: number, force: StabilForceGps) => {
    setState((current) => {
      if (!current.draft) {
        return current
      }

      return {
        ...current,
        draft: {
          ...current.draft,
          forces: current.draft.forces.map((item, itemIndex) =>
            itemIndex === index ? force : item,
          ),
        },
      }
    })
  }, [])

  const removeForce = useCallback((index: number) => {
    setState((current) => {
      if (!current.draft) {
        return current
      }

      const selected =
        current.selectedForceIndex == null
          ? null
          : current.selectedForceIndex === index
            ? null
            : current.selectedForceIndex > index
              ? current.selectedForceIndex - 1
              : current.selectedForceIndex

      return {
        ...current,
        draft: {
          ...current.draft,
          forces: current.draft.forces.filter((_, itemIndex) => itemIndex !== index),
        },
        selectedForceIndex: selected,
      }
    })
  }, [])

  const parsedGps: FloorGps | null =
    draft && isFloorGpsDraftValid(draft) ? draftToFloorGps(draft) : null

  const baseline = floor?.gps ?? null
  const isDirty =
    draft != null &&
    (baseline == null
      ? parsedGps != null
      : parsedGps == null || !sameFloorGps(baseline, parsedGps))
  const canSave = Boolean(
    draft && isFloorGpsDraftValid(draft) && parsedGps != null && isDirty,
  )

  return {
    draft,
    patchDraft,
    selectedForceIndex,
    setSelectedForceIndex,
    addForce,
    updateForce,
    removeForce,
    parsedGps,
    canSave,
    isDirty,
    hasExistingGps: Boolean(floor?.gps),
  }
}
