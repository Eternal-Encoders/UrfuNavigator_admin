import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router'

import { useGetBuildingQuery, type Building } from '@/entities/building'
import { useGetColorSchemasByIdsQuery } from '@/entities/color-schema'
import { useGetFloorsByIdsQuery } from '@/entities/floor'
import { isQueryPending, orderByIds } from '@/shared/lib'

import { createBuildingFloorColumns } from '../ui/floor-columns'
import type { OrderedColorSchema, OrderedFloor } from './types'

export function useBuildingDetail() {
  const navigate = useNavigate()
  const { buildingId = '' } = useParams<{ buildingId: string }>()

  const {
    data: building,
    isLoading: isBuildingLoading,
    isFetching: isBuildingFetching,
    isError: isBuildingError,
  } = useGetBuildingQuery(buildingId, { skip: !buildingId })

  const floorIds = useMemo(() => building?.floors ?? [], [building?.floors])
  const colorSchemeIds = useMemo(
    () => building?.colorSchemes ?? [],
    [building?.colorSchemes],
  )

  const {
    data: fetchedFloors,
    isLoading: isFloorsLoading,
    isFetching: isFloorsFetching,
    isError: isFloorsError,
  } = useGetFloorsByIdsQuery(floorIds, { skip: !building })

  const {
    data: fetchedColorSchemes,
    isLoading: isSchemasLoading,
    isFetching: isSchemasFetching,
    isError: isSchemasError,
  } = useGetColorSchemasByIdsQuery(colorSchemeIds, { skip: !building })

  const isBuildingPending = isQueryPending(
    isBuildingLoading,
    isBuildingFetching,
    building,
  )

  const isFloorsPending =
    floorIds.length > 0 &&
    isQueryPending(isFloorsLoading, isFloorsFetching, fetchedFloors)

  const isSchemasPending =
    colorSchemeIds.length > 0 &&
    isQueryPending(isSchemasLoading, isSchemasFetching, fetchedColorSchemes)

  const floors = useMemo<OrderedFloor[]>(
    () => orderByIds(fetchedFloors ?? [], floorIds),
    [fetchedFloors, floorIds],
  )

  const colorSchemas = useMemo<OrderedColorSchema[]>(
    () => orderByIds(fetchedColorSchemes ?? [], colorSchemeIds),
    [fetchedColorSchemes, colorSchemeIds],
  )

  const floorColumns = useMemo(
    () =>
      createBuildingFloorColumns((floorId) =>
        navigate(`/buildings/${buildingId}/floors/${floorId}`),
      ),
    [buildingId, navigate],
  )

  return {
    buildingId,
    navigate,
    building: building as Building | undefined,
    floorIds,
    colorSchemeIds,
    floors,
    colorSchemas,
    floorColumns,
    isBuildingPending,
    isBuildingError,
    isFloorsPending,
    isFloorsError,
    isSchemasPending,
    isSchemasError,
  }
}
