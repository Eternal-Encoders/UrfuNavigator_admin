import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

import type { GraphPoint } from '../model/types'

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
  useUpdateGraphPointMutation,
} = graphPointApi
