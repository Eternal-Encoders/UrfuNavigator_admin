import type { Floor } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

interface FloorChildDelete {
  floorId: string
  childId: string
}

function deleteFloorChild(kind: 'rooms' | 'services' | 'graph-points') {
  return ({ floorId, childId }: FloorChildDelete) => ({
    url: `floors/${floorId}/${kind}/${childId}`,
    method: 'DELETE' as const,
    responseHandler: async (response: Response) => {
      await response.text()
      return null
    },
  })
}

export const floorApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getFloor: builder.query<Floor, string>({
      query: (id) => `floors/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Floor', id }],
    }),
    getFloorsByIds: builder.query<Floor[], string[]>({
      async queryFn(ids, _api, _extraOptions, baseQuery) {
        return fetchDocumentsByIds<Floor>(ids, 'floors', baseQuery)
      },
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: 'Floor' as const, id }))
          : [],
    }),
    updateFloor: builder.mutation<Floor, Floor>({
      query: (floor) => ({
        url: `floors/${floor.id}`,
        method: 'PUT',
        body: floor,
      }),
      invalidatesTags: (_result, _error, floor) => [{ type: 'Floor', id: floor.id }],
    }),
    listFloors: builder.query<Floor[], void>({
      query: () => 'floors',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Floor' as const, id })),
              { type: 'Floor', id: 'LIST' },
            ]
          : [{ type: 'Floor', id: 'LIST' }],
    }),
    deleteFloorRoom: builder.mutation<null, FloorChildDelete>({
      query: deleteFloorChild('rooms'),
      invalidatesTags: (_result, _error, { floorId, childId }) => [
        { type: 'Floor', id: floorId },
        { type: 'Room', id: childId },
      ],
    }),
    deleteFloorService: builder.mutation<null, FloorChildDelete>({
      query: deleteFloorChild('services'),
      invalidatesTags: (_result, _error, { floorId, childId }) => [
        { type: 'Floor', id: floorId },
        { type: 'Service', id: childId },
      ],
    }),
    deleteFloorGraphPoint: builder.mutation<null, FloorChildDelete>({
      query: deleteFloorChild('graph-points'),
      invalidatesTags: (_result, _error, { floorId, childId }) => [
        { type: 'Floor', id: floorId },
        { type: 'GraphPoint', id: childId },
      ],
    }),
  }),
})

export const {
  useGetFloorQuery,
  useGetFloorsByIdsQuery,
  useListFloorsQuery,
  useUpdateFloorMutation,
  useDeleteFloorRoomMutation,
  useDeleteFloorServiceMutation,
  useDeleteFloorGraphPointMutation,
} = floorApi
