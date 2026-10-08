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

import { createBuildingColumns } from './columns'

export function BuildingsPage() {
  const navigate = useNavigate()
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

    return createBuildingColumns((buildingId) => {
      navigate(`/buildings/${buildingId}`)
    })
  }, [data, navigate])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Buildings</CardTitle>
        <CardDescription>
          Each building is a folder containing ordered color schemas and floors.
        </CardDescription>
        <CardAction>
          <Button size="sm">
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
    </Card>
  )
}
