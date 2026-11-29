import type { Room } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

export type FloorRoomCreateBody = Omit<
  Room,
  'id' | 'createdAt' | 'updatedAt' | 'author' | 'lastUpdatedBy'
>

interface CreateFloorRoomArgs {
  floorId: string
  body: FloorRoomCreateBody
}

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
    createFloorRoom: builder.mutation<{ id: string }, CreateFloorRoomArgs>({
      query: ({ floorId, body }) => ({
        url: `floors/${floorId}/rooms`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { floorId }) => [
        { type: 'Floor', id: floorId },
        { type: 'Room', id: 'LIST' },
      ],
    }),
    updateRoom: builder.mutation<Room, Room>({
      query: (room) => ({
        url: `rooms/${room.id}`,
        method: 'PUT',
        body: room,
      }),
      invalidatesTags: (_result, _error, room) => [{ type: 'Room', id: room.id }],
    }),
  }),
})

export const {
  useGetRoomQuery,
  useGetRoomsByIdsQuery,
  useCreateFloorRoomMutation,
  useUpdateRoomMutation,
} = roomApi
