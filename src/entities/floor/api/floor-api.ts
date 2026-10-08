import type { Floor } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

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
  }),
})

export const {
  useGetFloorQuery,
  useGetFloorsByIdsQuery,
  useListFloorsQuery,
} = floorApi
