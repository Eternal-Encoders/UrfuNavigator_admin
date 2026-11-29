import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

import type { GraphPoint } from '../model/types'

export type FloorGraphPointCreateBody = Omit<
  GraphPoint,
  'id' | 'createdAt' | 'updatedAt' | 'author' | 'lastUpdatedBy'
>

interface CreateFloorGraphPointArgs {
  floorId: string
  body: FloorGraphPointCreateBody
}

export const graphPointApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getGraphPoint: builder.query<GraphPoint, string>({
      query: (id) => `graph-points/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'GraphPoint', id }],
    }),
    getGraphPointsByIds: builder.query<GraphPoint[], string[]>({
      async queryFn(ids, _api, _extraOptions, baseQuery) {
        return fetchDocumentsByIds<GraphPoint>(ids, 'graph-points', baseQuery)
      },
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: 'GraphPoint' as const, id }))
          : [],
    }),
    createFloorGraphPoint: builder.mutation<{ id: string }, CreateFloorGraphPointArgs>({
      query: ({ floorId, body }) => ({
        url: `floors/${floorId}/graph-points`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { floorId }) => [
        { type: 'Floor', id: floorId },
        { type: 'GraphPoint', id: 'LIST' },
      ],
    }),
    updateGraphPoint: builder.mutation<GraphPoint, GraphPoint>({
      query: (point) => ({
        url: `graph-points/${point.id}`,
        method: 'PUT',
        body: point,
      }),
      invalidatesTags: (_result, _error, point) => [
        { type: 'GraphPoint', id: point.id },
      ],
    }),
  }),
})

export const {
  useGetGraphPointQuery,
  useGetGraphPointsByIdsQuery,
  useCreateFloorGraphPointMutation,
  useUpdateGraphPointMutation,
} = graphPointApi
