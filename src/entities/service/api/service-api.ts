import type { Service } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

export const serviceApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getService: builder.query<Service, string>({
      query: (id) => `services/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Service', id }],
    }),
    getServicesByIds: builder.query<Service[], string[]>({
      async queryFn(ids, _api, _extraOptions, baseQuery) {
        return fetchDocumentsByIds<Service>(ids, 'services', baseQuery)
      },
      providesTags: (result) =>
        result
          ? result.map(({ id }) => ({ type: 'Service' as const, id }))
          : [],
    }),
    updateService: builder.mutation<Service, Service>({
      query: (service) => ({
        url: `services/${service.id}`,
        method: 'PUT',
        body: service,
      }),
      invalidatesTags: (_result, _error, service) => [
        { type: 'Service', id: service.id },
      ],
    }),
  }),
})

export const {
  useGetServiceQuery,
  useGetServicesByIdsQuery,
  useUpdateServiceMutation,
} = serviceApi
