import { useMemo } from 'react'
import { FolderOpen, Layers, Palette, Plus } from 'lucide-react'

import { BuildingIcon } from '@/entities/icon'
import { DeleteBuildingDialog, useBuildingDelete } from '@/features/delete-building'
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
} from '@/shared/ui'

import { useBuildingDetail } from '../model/use-building-detail'
import { useBuildingEdit } from '../model/use-building-edit'
import { useColorSchemaActions } from '../model/use-color-schema-actions'
import { useFloorEdit } from '../model/use-floor-edit'
import { BuildingEditDialog } from './building-edit-dialog'
import { BuildingInfoSection } from './building-info-section'
import { createColorSchemaColumns } from './color-schema-columns'
import { ColorSchemaDialog, DeleteColorSchemaDialog } from './color-schema-dialog'
import { DeleteFloorDialog } from './delete-floor-dialog'
import { createBuildingFloorColumns } from './floor-columns'
import { FloorEditDialog } from './floor-edit-dialog'
import { FloorListCards } from './floor-list-cards'
import { SchemaListCards } from './schema-list-cards'

export function BuildingDetailPage() {
  const {
    buildingId,
    navigate,
    building,
    floorIds,
    colorSchemeIds,
    floors,
    colorSchemas,
    isBuildingPending,
    isBuildingError,
    isFloorsPending,
    isFloorsError,
    isSchemasPending,
    isSchemasError,
  } = useBuildingDetail()
  const schemas = useColorSchemaActions(buildingId)
  const buildingEdit = useBuildingEdit(building)
  const buildingDelete = useBuildingDelete(() => {
    navigate('/buildings')
  })
  const floorEdit = useFloorEdit(building, floors)

  const floorColumns = useMemo(
    () =>
      createBuildingFloorColumns({
        onOpen: (floorId) => navigate(`/buildings/${buildingId}/floors/${floorId}`),
        onGps: (floorId) =>
          navigate(`/buildings/${buildingId}/floors/${floorId}/gps`),
        onEdit: floorEdit.openEdit,
        onDelete: floorEdit.requestDelete,
      }),
    [buildingId, floorEdit.openEdit, floorEdit.requestDelete, navigate],
  )
  const colorSchemaColumns = useMemo(
    () =>
      createColorSchemaColumns({
        onEdit: schemas.openEdit,
        onDelete: schemas.requestDelete,
      }),
    [schemas.openEdit, schemas.requestDelete],
  )

  if (isBuildingPending) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading building…
        </CardContent>
      </Card>
    )
  }

  if (isBuildingError || !building) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Building not found.
          <div className="mt-4">
            <Button variant="outline" onClick={() => navigate('/buildings')}>
              Back to buildings
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          {building.icon ? (
            <BuildingIcon
              iconName={building.icon}
              alt={`${building.displayableName} icon`}
              className="size-10 shrink-0"
            />
          ) : (
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
              <FolderOpen className="size-5 text-primary" />
            </div>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-xl font-semibold">
              {building.displayableName}
            </h2>
            <p className="truncate font-mono text-xs text-muted-foreground sm:text-sm">
              {building.id}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
          <Button
            size="sm"
            variant="outline"
            className="min-h-10 w-full sm:min-h-8 sm:w-auto"
            onClick={buildingEdit.openEdit}
          >
            Edit building
          </Button>
          <Button
            size="sm"
            variant="destructive"
            className="min-h-10 w-full sm:min-h-8 sm:w-auto"
            onClick={() => buildingDelete.requestDelete(building)}
          >
            Delete
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="gap-3 @max-sm/card-header:grid-cols-1">
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <CardTitle>Floors</CardTitle>
              <CardDescription>
                {floorIds.length} floor{floorIds.length === 1 ? '' : 's'} in this
                building, ordered by elevation.
              </CardDescription>
            </div>
          </div>
          <CardAction className="@max-sm/card-header:col-start-1 @max-sm/card-header:row-start-auto @max-sm/card-header:justify-self-stretch">
            <Button
              size="sm"
              className="w-full sm:w-auto"
              onClick={floorEdit.openCreate}
            >
              <Plus className="size-4" />
              Add floor
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {isFloorsPending ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading floors…
            </p>
          ) : isFloorsError ? (
            <p className="py-8 text-center text-sm text-destructive">
              Failed to load floors.
            </p>
          ) : floors.length > 0 ? (
            <>
              <div className="md:hidden">
                <FloorListCards
                  floors={floors}
                  onOpen={(floorId) =>
                    navigate(`/buildings/${buildingId}/floors/${floorId}`)
                  }
                  onGps={(floorId) =>
                    navigate(`/buildings/${buildingId}/floors/${floorId}/gps`)
                  }
                  onEdit={floorEdit.openEdit}
                  onDelete={floorEdit.requestDelete}
                />
              </div>
              <div className="hidden md:block">
                <DataTable
                  columns={floorColumns}
                  data={floors}
                  searchKey="displayableName"
                  searchPlaceholder="Search floors…"
                />
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No floors linked to this building yet.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="gap-3 @max-sm/card-header:grid-cols-1">
          <div className="flex items-start gap-3">
            <Palette className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="min-w-0">
              <CardTitle>Color schemas</CardTitle>
              <CardDescription>
                {colorSchemeIds.length} schema
                {colorSchemeIds.length === 1 ? '' : 's'} used by rooms and services
                on this building.
              </CardDescription>
            </div>
          </div>
          <CardAction className="@max-sm/card-header:col-start-1 @max-sm/card-header:row-start-auto @max-sm/card-header:justify-self-stretch">
            <Button
              size="sm"
              className="w-full sm:w-auto"
              onClick={schemas.openCreate}
            >
              <Plus className="size-4" />
              Add schema
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {isSchemasPending ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Loading color schemas…
            </p>
          ) : isSchemasError ? (
            <p className="py-8 text-center text-sm text-destructive">
              Failed to load color schemas.
            </p>
          ) : colorSchemas.length > 0 ? (
            <>
              <div className="md:hidden">
                <SchemaListCards
                  schemas={colorSchemas}
                  onEdit={schemas.openEdit}
                  onDelete={schemas.requestDelete}
                />
              </div>
              <div className="hidden md:block">
                <DataTable
                  columns={colorSchemaColumns}
                  data={colorSchemas}
                  searchKey="displayableName"
                  searchPlaceholder="Search schemas…"
                />
              </div>
            </>
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No color schemas linked to this building yet.
            </p>
          )}
        </CardContent>
      </Card>

      <BuildingInfoSection building={building} />

      {buildingEdit.draft ? (
        <BuildingEditDialog
          open
          draft={buildingEdit.draft}
          saving={buildingEdit.saving}
          canSave={buildingEdit.canSave}
          error={buildingEdit.saveError}
          onDraftChange={buildingEdit.setDraft}
          onOpenChange={(open) => {
            if (!open) {
              buildingEdit.closeEditor()
            }
          }}
          onSubmit={() => {
            void buildingEdit.submit()
          }}
        />
      ) : null}
      {schemas.editor ? (
        <ColorSchemaDialog
          open
          mode={schemas.editor.mode}
          draft={schemas.editor.draft}
          saving={schemas.saving}
          canSave={schemas.canSave}
          error={schemas.saveError}
          onDraftChange={schemas.setDraft}
          onOpenChange={(open) => {
            if (!open) {
              schemas.closeEditor()
            }
          }}
          onSubmit={() => {
            void schemas.submit()
          }}
        />
      ) : null}
      {floorEdit.editor ? (
        <FloorEditDialog
          open
          mode={floorEdit.editor.mode}
          draft={floorEdit.editor.draft}
          saving={floorEdit.saving}
          canSave={floorEdit.canSave}
          error={floorEdit.saveError}
          onDraftChange={floorEdit.setDraft}
          onOpenChange={(open) => {
            if (!open) {
              floorEdit.closeEditor()
            }
          }}
          onSubmit={() => {
            void floorEdit.submit()
          }}
        />
      ) : null}
      <DeleteColorSchemaDialog
        schema={schemas.pendingDelete}
        deleting={schemas.deleting}
        error={schemas.deleteError}
        onOpenChange={(open) => {
          if (!open) {
            schemas.cancelDelete()
          }
        }}
        onConfirm={() => {
          void schemas.confirmDelete()
        }}
      />
      <DeleteFloorDialog
        floor={floorEdit.pendingDelete}
        deleting={floorEdit.deleting}
        error={floorEdit.deleteError}
        onOpenChange={(open) => {
          if (!open) {
            floorEdit.cancelDelete()
          }
        }}
        onConfirm={() => {
          void floorEdit.confirmDelete()
        }}
      />
      <DeleteBuildingDialog
        building={buildingDelete.pendingDelete}
        deleting={buildingDelete.deleting}
        error={buildingDelete.deleteError}
        onOpenChange={(open) => {
          if (!open) {
            buildingDelete.cancelDelete()
          }
        }}
        onConfirm={() => {
          void buildingDelete.confirmDelete()
        }}
      />
    </div>
  )
}
