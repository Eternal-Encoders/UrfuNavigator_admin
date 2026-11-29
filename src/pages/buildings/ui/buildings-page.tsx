import { Plus } from 'lucide-react'
import { useMemo } from 'react'
import { useNavigate } from 'react-router'

import { useListBuildingsQuery } from '@/entities/building'
import { isQueryPending } from '@/shared/lib'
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

import { useBuildingCreate } from '../model/use-building-create'
import { useBuildingDelete } from '../model/use-building-delete'
import { BuildingCreateDialog } from './building-create-dialog'
import { createBuildingColumns } from './columns'
import { DeleteBuildingDialog } from './delete-building-dialog'

export function BuildingsPage() {
  const navigate = useNavigate()
  const create = useBuildingCreate()
  const remove = useBuildingDelete()
  const {
    data,
    isLoading,
    isFetching,
    isError,
    error,
  } = useListBuildingsQuery()

  const isLoadingBuildings = isQueryPending(isLoading, isFetching, data)

  const columns = useMemo(() => {
    if (!data) {
      return []
    }

    return createBuildingColumns({
      onOpen: (buildingId) => {
        navigate(`/buildings/${buildingId}`)
      },
      onDelete: remove.requestDelete,
    })
  }, [data, navigate, remove.requestDelete])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Buildings</CardTitle>
        <CardDescription>
          Each building is a folder containing ordered color schemas and floors.
        </CardDescription>
        <CardAction>
          <Button size="sm" onClick={create.openCreate}>
            <Plus className="size-4" />
            Add building
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {isLoadingBuildings && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Loading buildings…
          </p>
        )}
        {isError && (
          <p className="py-8 text-center text-sm text-destructive">
            Failed to load buildings
            {'status' in (error ?? {}) ? `: ${String((error as { status: unknown }).status)}` : ''}
          </p>
        )}
        {data && !isError && (
          <DataTable
            columns={columns}
            data={data}
            searchKey="displayableName"
            searchPlaceholder="Search buildings…"
          />
        )}
      </CardContent>
      {create.draft ? (
        <BuildingCreateDialog
          open
          draft={create.draft}
          saving={create.saving}
          canSave={create.canSave}
          error={create.saveError}
          onDraftChange={create.setDraft}
          onOpenChange={(open) => {
            if (!open) {
              create.closeEditor()
            }
          }}
          onSubmit={() => {
            void create.submit()
          }}
        />
      ) : null}
      <DeleteBuildingDialog
        building={remove.pendingDelete}
        deleting={remove.deleting}
        error={remove.deleteError}
        onOpenChange={(open) => {
          if (!open) {
            remove.cancelDelete()
          }
        }}
        onConfirm={() => {
          void remove.confirmDelete()
        }}
      />
    </Card>
  )
}
