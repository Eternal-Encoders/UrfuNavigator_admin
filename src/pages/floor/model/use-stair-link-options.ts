import { useMemo } from 'react'

import { useGetFloorsByIdsQuery, type Floor } from '@/entities/floor'
import { useGetGraphPointsByIdsQuery, type GraphPoint } from '@/entities/graph-point'
import { graphPointTypes } from '@/shared/api'

export interface StairLinkOption {
  point: GraphPoint
  floor: Floor
  label: string
}

export function useStairLinkOptions(
  buildingFloorIds: string[],
  currentFloorId: string,
  enabled: boolean,
) {
  const otherFloorIds = useMemo(
    () => buildingFloorIds.filter((id) => id !== currentFloorId),
    [buildingFloorIds, currentFloorId],
  )

  const { data: floors, isLoading: isFloorsLoading } = useGetFloorsByIdsQuery(
    otherFloorIds,
    { skip: !enabled || otherFloorIds.length === 0 },
  )

  const graphIds = useMemo(
    () => (floors ?? []).flatMap((floor) => floor.graph),
    [floors],
  )

  const { data: points, isLoading: isPointsLoading } = useGetGraphPointsByIdsQuery(
    graphIds,
    { skip: !enabled || graphIds.length === 0 },
  )

  const options = useMemo<StairLinkOption[]>(() => {
    if (!floors?.length || !points?.length) {
      return []
    }

    const floorById = new Map(floors.map((floor) => [floor.id, floor]))
    return points
      .filter((point) => point.types.includes(graphPointTypes.StairType))
      .flatMap((point) => {
        const floor = floorById.get(point.floorId)
        if (!floor) {
          return []
        }

        const name = point.displayableName?.trim() || point.id
        const floorName = floor.displayableName?.trim() || floor.id
        return [
          {
            point,
            floor,
            label: `${floorName} · ${name}`,
          },
        ]
      })
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [floors, points])

  return {
    options,
    isLoading:
      enabled &&
      otherFloorIds.length > 0 &&
      (isFloorsLoading || (graphIds.length > 0 && isPointsLoading)),
  }
}
