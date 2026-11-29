import type {
  Building,
  BuildingColorSchemaInput,
  BuildingCreateBody,
  BuildingFloorCreateBody,
} from '../model/types'
import { apiSlice } from '@/shared/api'

interface CreateBuildingColorSchemaArgs {
  buildingId: string
  body: BuildingColorSchemaInput
}

interface CreateBuildingFloorArgs {
  buildingId: string
  body: BuildingFloorCreateBody
}

interface DeleteBuildingFloorArgs {
  buildingId: string
  floorId: string
}

interface DeleteBuildingColorSchemaArgs {
  buildingId: string
  schemaId: string
}

async function emptyDeleteResponse(response: Response) {
  await response.text()
  return null
}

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
    createBuilding: builder.mutation<{ id: string }, BuildingCreateBody>({
      query: (body) => ({
        url: 'buildings',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Building', id: 'LIST' }],
    }),
    updateBuilding: builder.mutation<Building, Building>({
      query: (building) => ({
        url: `buildings/${building.id}`,
        method: 'PUT',
        body: building,
      }),
      invalidatesTags: (_result, _error, building) => [
        { type: 'Building', id: building.id },
        { type: 'Building', id: 'LIST' },
      ],
    }),
    createBuildingFloor: builder.mutation<{ id: string }, CreateBuildingFloorArgs>({
      query: ({ buildingId, body }) => ({
        url: `buildings/${buildingId}/floors`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { buildingId }) => [
        { type: 'Building', id: buildingId },
        { type: 'Floor', id: 'LIST' },
      ],
    }),
    deleteBuilding: builder.mutation<null, string>({
      query: (id) => ({
        url: `buildings/${id}`,
        method: 'DELETE',
        responseHandler: emptyDeleteResponse,
      }),
      invalidatesTags: (_result, _error, id) => [
        { type: 'Building', id },
        { type: 'Building', id: 'LIST' },
        { type: 'Floor', id: 'LIST' },
        { type: 'ColorSchema', id: 'LIST' },
      ],
    }),
    deleteBuildingFloor: builder.mutation<null, DeleteBuildingFloorArgs>({
      query: ({ buildingId, floorId }) => ({
        url: `buildings/${buildingId}/floors/${floorId}`,
        method: 'DELETE',
        responseHandler: emptyDeleteResponse,
      }),
      invalidatesTags: (_result, _error, { buildingId, floorId }) => [
        { type: 'Building', id: buildingId },
        { type: 'Floor', id: floorId },
      ],
    }),
    createBuildingColorSchema: builder.mutation<
      { id: string },
      CreateBuildingColorSchemaArgs
    >({
      query: ({ buildingId, body }) => ({
        url: `buildings/${buildingId}/color-schemes`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (_result, _error, { buildingId }) => [
        { type: 'Building', id: buildingId },
        { type: 'ColorSchema', id: 'LIST' },
      ],
    }),
    deleteBuildingColorSchema: builder.mutation<null, DeleteBuildingColorSchemaArgs>({
      query: ({ buildingId, schemaId }) => ({
        url: `buildings/${buildingId}/color-schemes/${schemaId}`,
        method: 'DELETE',
        responseHandler: emptyDeleteResponse,
      }),
      invalidatesTags: (_result, _error, { buildingId, schemaId }) => [
        { type: 'Building', id: buildingId },
        { type: 'ColorSchema', id: schemaId },
      ],
    }),
  }),
})

export const {
  useListBuildingsQuery,
  useGetBuildingQuery,
  useCreateBuildingMutation,
  useUpdateBuildingMutation,
  useDeleteBuildingMutation,
  useCreateBuildingFloorMutation,
  useDeleteBuildingFloorMutation,
  useCreateBuildingColorSchemaMutation,
  useDeleteBuildingColorSchemaMutation,
} = buildingApi
