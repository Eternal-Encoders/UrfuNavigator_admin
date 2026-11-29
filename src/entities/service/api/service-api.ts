import type { Service } from '../model/types'
import { apiSlice, fetchDocumentsByIds } from '@/shared/api'

export type FloorServiceCreateBody = Omit<
  Service,
  'id' | 'createdAt' | 'updatedAt' | 'author' | 'lastUpdatedBy'
>

interface CreateFloorServiceArgs {
  floorId: string
  body: FloorServiceCreateBody
}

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
    createFloorService: builder.mutation<{ id: string }, CreateFloorServiceArgs>({
      query: ({ floorId, body }) => ({
        url: `floors/${floorId}/services`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { floorId }) => [
        { type: 'Floor', id: floorId },
        { type: 'Service', id: 'LIST' },
      ],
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
  useCreateFloorServiceMutation,
  useUpdateServiceMutation,
} = serviceApi
