import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

import type { ColorSchema } from '../model/types'

export const colorSchemaApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getColorSchema: builder.query<ColorSchema, string>({
      query: (id) => `color-schemes/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'ColorSchema', id }],
    }),
    getColorSchemasByIds: builder.query<ColorSchema[], string[]>({
      async queryFn(ids, _api, _extraOptions, baseQuery) {
        return fetchDocumentsByIds<ColorSchema>(ids, 'color-schemes', baseQuery)
      },
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: 'ColorSchema' as const, id }))
          : [],
    }),
    listColorSchemas: builder.query<ColorSchema[], void>({
      query: () => 'color-schemes',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'ColorSchema' as const, id })),
              { type: 'ColorSchema', id: 'LIST' },
            ]
          : [{ type: 'ColorSchema', id: 'LIST' }],
    }),
  }),
})

export const {
  useGetColorSchemaQuery,
  useGetColorSchemasByIdsQuery,
  useListColorSchemasQuery,
} = colorSchemaApi
