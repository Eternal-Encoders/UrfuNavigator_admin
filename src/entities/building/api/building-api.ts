import type { Building } from '../model/types'
import { apiSlice } from '@/shared/api'

export const buildingApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    listBuildings: builder.query<Building[], void>({
      query: () => 'buildings',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Building' as const, id })),
              { type: 'Building', id: 'LIST' },
            ]
          : [{ type: 'Building', id: 'LIST' }],
    }),
    getBuilding: builder.query<Building, string>({
      query: (id) => `buildings/${id}`,
      providesTags: (_result, _error, id) => [{ type: 'Building', id }],
    }),
  }),
})

export const { useListBuildingsQuery, useGetBuildingQuery } = buildingApi
