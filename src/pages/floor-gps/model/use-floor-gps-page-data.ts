import { useMemo } from 'react'
import { useParams } from 'react-router'

import { useGetBuildingQuery } from '@/entities/building'
import { toMapColorSchema, useGetColorSchemasByIdsQuery } from '@/entities/color-schema'
import { useGetFloorQuery, type Floor } from '@/entities/floor'
import { useGetRoomsByIdsQuery, type Room } from '@/entities/room'
import { useGetServicesByIdsQuery, type Service } from '@/entities/service'
import type { IColorSchema } from '@/shared/api'
import { isQueryPending, orderByIds } from '@/shared/lib'

export function useFloorGpsPageData() {
  const { buildingId = '', floorId = '' } = useParams<{
    buildingId: string
    floorId: string
  }>()

  const {
    data: building,
    isLoading: isBuildingLoading,
    isFetching: isBuildingFetching,
    isError: isBuildingError,
  } = useGetBuildingQuery(buildingId, { skip: !buildingId })

  const {
    data: floor,
    isLoading: isFloorLoading,
    isFetching: isFloorFetching,
    isError: isFloorError,
  } = useGetFloorQuery(floorId, { skip: !floorId })

  const roomIds = useMemo(() => floor?.rooms ?? [], [floor?.rooms])
  const serviceIds = useMemo(() => floor?.services ?? [], [floor?.services])
  const colorSchemeIds = useMemo(
    () => building?.colorSchemes ?? [],
    [building?.colorSchemes],
  )

  const {
    data: fetchedRooms,
    isLoading: isRoomsLoading,
    isFetching: isRoomsFetching,
    isError: isRoomsError,
  } = useGetRoomsByIdsQuery(roomIds, { skip: !floor })

  const {
    data: fetchedServices,
    isLoading: isServicesLoading,
    isFetching: isServicesFetching,
    isError: isServicesError,
  } = useGetServicesByIdsQuery(serviceIds, { skip: !floor })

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
  const isFloorPending = isQueryPending(isFloorLoading, isFloorFetching, floor)
  const isRoomsPending =
    roomIds.length > 0 &&
    isQueryPending(isRoomsLoading, isRoomsFetching, fetchedRooms)
  const isServicesPending =
    serviceIds.length > 0 &&
    isQueryPending(isServicesLoading, isServicesFetching, fetchedServices)
  const isSchemasPending =
    colorSchemeIds.length > 0 &&
    isQueryPending(isSchemasLoading, isSchemasFetching, fetchedColorSchemes)

  const rooms = useMemo(
    () => orderByIds(fetchedRooms ?? [], roomIds),
    [fetchedRooms, roomIds],
  )
  const services = useMemo(
    () => orderByIds(fetchedServices ?? [], serviceIds),
    [fetchedServices, serviceIds],
  )
  const schemes = useMemo<IColorSchema[]>(
    () => orderByIds(fetchedColorSchemes ?? [], colorSchemeIds).map(toMapColorSchema),
    [fetchedColorSchemes, colorSchemeIds],
  )

  return {
    buildingId,
    floorId,
    building,
    floor: floor as Floor | undefined,
    rooms: rooms as Room[],
    services: services as Service[],
    schemes,
    isContentPending:
      isBuildingPending ||
      isFloorPending ||
      isRoomsPending ||
      isServicesPending ||
      isSchemasPending,
    isFloorError,
    hasLinkedDataError:
      isBuildingError || isRoomsError || isServicesError || isSchemasError,
  }
}
