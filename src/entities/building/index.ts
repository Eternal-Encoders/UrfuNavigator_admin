export {
  useCreateBuildingColorSchemaMutation,
  useCreateBuildingFloorMutation,
  useCreateBuildingMutation,
  useDeleteBuildingColorSchemaMutation,
  useDeleteBuildingFloorMutation,
  useDeleteBuildingMutation,
  useGetBuildingQuery,
  useListBuildingsQuery,
  useUpdateBuildingMutation,
} from './api/building-api'
export { buildingGpsWithAltitude, buildingGpsWithoutFloor } from './lib/gps'
export type {
  Building,
  BuildingColorSchemaInput,
  BuildingColorThemeInput,
  BuildingCreateBody,
  BuildingFloorCreateBody,
  BuildingGps,
} from './model/types'
