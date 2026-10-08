import type { Room } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

export const roomApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRoom: builder.query<Room, string>({
      query: (id) => `rooms/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Room', id }],
    }),
    getRoomsByIds: builder.query<Room[], string[]>({
      async queryFn(ids, _api, _extraOptions, baseQuery) {
        return fetchDocumentsByIds<Room>(ids, 'rooms', baseQuery)
      },
      providesTags: (result) =>
        result ? result.map(({ id }) => ({ type: 'Room' as const, id })) : [],
    }),
  }),
})

export const { useGetRoomQuery, useGetRoomsByIdsQuery } = roomApi
