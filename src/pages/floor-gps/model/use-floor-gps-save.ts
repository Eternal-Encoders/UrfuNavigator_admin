import { useCallback, useState } from 'react'

import {
  buildingGpsWithAltitude,
  buildingGpsWithoutFloor,
  useUpdateBuildingMutation,
  type Building,
} from '@/entities/building'
import { useUpdateFloorMutation, type Floor, type FloorGps } from '@/entities/floor'

function mutationErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') {
    return fallback
  }

  if ('data' in error && error.data != null && error.data !== '') {
    return typeof error.data === 'string' ? error.data : fallback
  }

  if ('error' in error && typeof error.error === 'string' && error.error) {
    return error.error
  }

  return fallback
}

export function useFloorGpsSave(building: Building | undefined, floor: Floor | undefined) {
  const [updateFloor, floorState] = useUpdateFloorMutation()
  const [updateBuilding, buildingState] = useUpdateBuildingMutation()
  const [error, setError] = useState<string | null>(null)
  const saving = floorState.isLoading || buildingState.isLoading

  const saveGps = useCallback(
    async (gps: FloorGps) => {
      if (!building || !floor) {
        return false
      }

      setError(null)

      try {
        await updateFloor({ ...floor, gps }).unwrap()

        const nextGps = buildingGpsWithAltitude(building.gps, floor.id, gps.altitude)
        const altitudeChanged =
          (building.gps ?? []).find((entry) => entry.floorId === floor.id)
            ?.centreAltitude !== gps.altitude ||
          !(building.gps ?? []).some((entry) => entry.floorId === floor.id)

        if (altitudeChanged) {
          await updateBuilding({ ...building, gps: nextGps }).unwrap()
        }

        return true
      } catch (caught) {
        setError(mutationErrorMessage(caught, 'Failed to save floor GPS.'))
        return false
      }
    },
    [building, floor, updateBuilding, updateFloor],
  )

  const clearGps = useCallback(async () => {
    if (!building || !floor) {
      return false
    }

    setError(null)

    try {
      const { gps: _removed, ...floorWithoutGps } = floor
      await updateFloor({ ...floorWithoutGps, gps: null }).unwrap()

      const nextBuildingGps = buildingGpsWithoutFloor(building.gps, floor.id)
      if (JSON.stringify(building.gps ?? null) !== JSON.stringify(nextBuildingGps)) {
        await updateBuilding({ ...building, gps: nextBuildingGps }).unwrap()
      }

      return true
    } catch (caught) {
      setError(mutationErrorMessage(caught, 'Failed to clear floor GPS.'))
      return false
    }
  }, [building, floor, updateBuilding, updateFloor])

  return { saveGps, clearGps, saving, error, setError }
}
