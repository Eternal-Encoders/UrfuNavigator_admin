import { ArrowLeft, FolderOpen, Layers, Palette, Plus } from 'lucide-react'

import { BuildingIcon } from '@/entities/icon'
import { Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, DataTable, Separator } from '@/shared/ui'

import { useBuildingDetail } from '../model/use-building-detail'
import { BuildingInfoSection } from './building-info-section'
import { colorSchemaColumns } from './color-schema-columns'

export function BuildingDetailPage() {
  const {
    navigate,
    building,
    floorIds,
    colorSchemeIds,
    floors,
    colorSchemas,
    floorColumns,
    isBuildingPending,
    isBuildingError,
    isFloorsPending,
    isFloorsError,
    isSchemasPending,
    isSchemasError,
  } = useBuildingDetail()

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
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-3">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2"
            onClick={() => navigate('/buildings')}
          >
            <ArrowLeft className="size-4" />
            All buildings
          </Button>
          <div className="flex items-center gap-3">
            {building.icon ? (
              <BuildingIcon
                iconName={building.icon}
                alt={`${building.displayableName} icon`}
                className="size-10"
              />
            ) : (
              <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10">
                <FolderOpen className="size-5 text-primary" />
              </div>
            )}
            <div>
              <h2 className="text-xl font-semibold">{building.displayableName}</h2>
              <p className="text-sm text-muted-foreground">{building.id}</p>
            </div>
          </div>
        </div>
        <Button size="sm" variant="outline">
          Edit building
        </Button>
      </div>

      <BuildingInfoSection building={building} floors={floors} />

      <Separator />

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <Palette className="mt-0.5 size-5 text-muted-foreground" />
            <div>
              <CardTitle>Color schemas</CardTitle>
              <CardDescription>
                Fetched by IDs from the building&apos;s colorSchemes field (
                {colorSchemeIds.length} linked).
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Button size="sm">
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
            <DataTable
              columns={colorSchemaColumns}
              data={colorSchemas}
              searchKey="displayableName"
              searchPlaceholder="Search schemas…"
            />
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No color schemas linked to this building yet.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-start gap-3">
            <Layers className="mt-0.5 size-5 text-muted-foreground" />
            <div>
              <CardTitle>Floors</CardTitle>
              <CardDescription>
                Fetched by IDs from the building&apos;s floors field ({floorIds.length}{' '}
                linked).
              </CardDescription>
            </div>
          </div>
          <CardAction>
            <Button size="sm">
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
            <DataTable
              columns={floorColumns}
              data={floors}
              searchKey="displayableName"
              searchPlaceholder="Search floors…"
            />
          ) : (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No floors linked to this building yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
