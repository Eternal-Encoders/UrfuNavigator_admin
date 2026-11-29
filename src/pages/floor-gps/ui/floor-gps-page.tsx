import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate } from 'react-router'

import {
  Button,
  Card,
  CardContent,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/shared/ui'
import { FloorGpsMap } from '@/widgets/floor-map'

import { projectGpsToMap } from '../lib/gps-math'
import { useCalibrationPoints } from '../model/use-calibration-points'
import { useFloorGpsDraft } from '../model/use-floor-gps-draft'
import { useFloorGpsPageData } from '../model/use-floor-gps-page-data'
import { useFloorGpsSave } from '../model/use-floor-gps-save'
import { useLiveGeolocation } from '../model/use-live-geolocation'
import { CalibrationMarkers } from './calibration-markers'
import { CollectPanel } from './collect-panel'
import { ModelPanel } from './model-panel'
import { StabilForceArrows } from './stabil-force-arrows'

type GpsTab = 'collect' | 'model'

export function FloorGpsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<GpsTab>('collect')
  const {
    buildingId,
    floorId,
    building,
    floor,
    rooms,
    services,
    schemes,
    isContentPending,
    isFloorError,
    hasLinkedDataError,
  } = useFloorGpsPageData()
  const { fix, status, error: geoError } = useLiveGeolocation()
  const calibration = useCalibrationPoints()
  const draftState = useFloorGpsDraft(floor, building?.gps)
  const { saveGps, clearGps, saving, error: saveError } = useFloorGpsSave(building, floor)

  const liveMarker = useMemo(() => {
    if (tab !== 'model' || !draftState.parsedGps || !fix) {
      return null
    }

    const point = projectGpsToMap(draftState.parsedGps, fix)
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      return null
    }

    return { x: point.x, y: point.y, rotation: 0 }
  }, [draftState.parsedGps, fix, tab])

  if (isContentPending) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading floor GPS…
        </CardContent>
      </Card>
    )
  }

  if (isFloorError || !floor || !building) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Floor not found.
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() =>
                navigate(buildingId ? `/buildings/${buildingId}` : '/buildings')
              }
            >
              Back to building
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (floor.buildingId !== buildingId) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          This floor does not belong to the selected building.
          <div className="mt-4">
            <Button
              variant="outline"
              onClick={() => navigate(`/buildings/${buildingId}`)}
            >
              Back to building
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  function handleMapClick(point: { x: number; y: number }) {
    if (tab === 'collect') {
      if (!fix) {
        return
      }
      calibration.addPoint(point, fix)
      return
    }

    draftState.addForce(point)
  }

  return (
    <div className="relative -m-6 flex min-h-0 flex-1 flex-col md:-m-8">
      {hasLinkedDataError && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-20 -translate-x-1/2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Some floor entities failed to load.
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <FloorGpsMap
          width={floor.width}
          height={floor.height}
          rooms={rooms}
          services={services}
          schemes={schemes}
          gpsMarker={liveMarker}
          clickEnabled
          onMapClick={handleMapClick}
        >
          {tab === 'collect' && (
            <CalibrationMarkers
              points={calibration.points}
              onSelect={calibration.removeAt}
            />
          )}
          {tab === 'model' && draftState.draft && (
            <StabilForceArrows
              forces={draftState.draft.forces}
              selectedIndex={draftState.selectedForceIndex}
              onSelect={draftState.setSelectedForceIndex}
            />
          )}
        </FloorGpsMap>

        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="pointer-events-auto absolute right-4 top-4 flex max-h-[calc(100%-2rem)] w-full max-w-md flex-col overflow-hidden rounded-lg border border-border/80 bg-card/90 shadow-sm backdrop-blur-sm">
            <div className="space-y-3 border-b border-border p-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-2"
                  onClick={() =>
                    navigate(`/buildings/${buildingId}/floors/${floorId}`)
                  }
                >
                  <ArrowLeft className="size-4" />
                  Floor editor
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(`/buildings/${buildingId}`)}
                >
                  Building
                </Button>
              </div>
              <div>
                <h2 className="truncate text-base font-semibold">
                  {floor.displayableName} · GPS
                </h2>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {floor.id}
                </p>
              </div>
            </div>

            <Tabs
              value={tab}
              onValueChange={(value) => setTab(value as GpsTab)}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="border-b border-border px-4 pt-3">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="collect">Collect</TabsTrigger>
                  <TabsTrigger value="model">Model</TabsTrigger>
                </TabsList>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                <TabsContent value="collect" className="mt-0">
                  <CollectPanel
                    buildingName={building.displayableName}
                    floorName={floor.displayableName}
                    fix={fix}
                    status={status}
                    geoError={geoError}
                    points={calibration.points}
                    onUndo={calibration.undo}
                    onClear={calibration.clear}
                    onRemove={calibration.removeAt}
                  />
                </TabsContent>
                <TabsContent value="model" className="mt-0">
                  {draftState.draft && (
                    <ModelPanel
                      draft={draftState.draft}
                      selectedForceIndex={draftState.selectedForceIndex}
                      canSave={draftState.canSave}
                      saving={saving}
                      hasExistingGps={draftState.hasExistingGps}
                      error={saveError}
                      onPatch={draftState.patchDraft}
                      onUpdateForce={draftState.updateForce}
                      onRemoveForce={draftState.removeForce}
                      onSelectForce={draftState.setSelectedForceIndex}
                      onSave={() => {
                        if (!draftState.parsedGps) {
                          return
                        }
                        void saveGps(draftState.parsedGps)
                      }}
                      onClear={() => {
                        void clearGps()
                      }}
                    />
                  )}
                </TabsContent>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  )
}
