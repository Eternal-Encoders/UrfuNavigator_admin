import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router'

import {
  Button,
  Card,
  CardContent,
  MapBottomSheet,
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
import { ClearGpsDialog } from './clear-gps-dialog'
import { CollectPanel } from './collect-panel'
import { ModelPanel } from './model-panel'
import { StabilForceArrows } from './stabil-force-arrows'

type GpsTab = 'collect' | 'model'

export function FloorGpsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<GpsTab>('collect')
  const [sheetOpen, setSheetOpen] = useState(true)
  const [clearOpen, setClearOpen] = useState(false)
  const [placeHint, setPlaceHint] = useState<string | null>(null)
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
  const geoEnabled = tab === 'collect'
  const { fix, status, error: geoError, startWatch } = useLiveGeolocation(geoEnabled)
  const calibration = useCalibrationPoints(floorId)
  const draftState = useFloorGpsDraft(floor, building?.gps)
  const { saveGps, clearGps, saving, error: saveError } = useFloorGpsSave(building, floor)

  const liveMarker = useMemo(() => {
    if (tab !== 'model' || !draftState.hasExistingGps || !draftState.parsedGps || !fix) {
      return null
    }

    const point = projectGpsToMap(draftState.parsedGps, fix)
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      return null
    }

    return { x: point.x, y: point.y, rotation: 0 }
  }, [draftState.hasExistingGps, draftState.parsedGps, fix, tab])

  useEffect(() => {
    if (fix) {
      setPlaceHint(null)
    }
  }, [fix])

  if (isContentPending) {
    return (
      <Card className="m-4 sm:m-6">
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading floor GPS…
        </CardContent>
      </Card>
    )
  }

  if (isFloorError || !floor || !building) {
    return (
      <Card className="m-4 sm:m-6">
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
      <Card className="m-4 sm:m-6">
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

  if (hasLinkedDataError) {
    return (
      <Card className="m-4 sm:m-6">
        <CardContent className="space-y-4 py-12 text-center">
          <p className="text-muted-foreground">
            Some floor entities failed to load. GPS tools are blocked until they load
            successfully.
          </p>
          <div className="flex justify-center gap-2">
            <Button variant="outline" onClick={() => window.location.reload()}>
              Retry
            </Button>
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
        setPlaceHint('Waiting for a GPS fix. Enable location, then try again.')
        return
      }
      setPlaceHint(null)
      calibration.addPoint(point, fix)
      return
    }

    draftState.addForce(point)
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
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
              selectedIndex={calibration.selectedIndex}
              onSelect={calibration.setSelectedIndex}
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

        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-end md:justify-start md:items-end p-0 md:p-4">
          {/* Desktop docked panel */}
          <div className="pointer-events-auto hidden max-h-[calc(100%-2rem)] w-full max-w-md flex-col overflow-hidden rounded-lg border border-border/80 bg-card/95 shadow-sm backdrop-blur-sm md:flex">
            <div className="space-y-1 border-b border-border p-4">
              <h2 className="truncate text-base font-semibold">
                {floor.displayableName} · GPS
              </h2>
              <p className="truncate font-mono text-xs text-muted-foreground">
                {floor.id}
              </p>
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
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
                <TabsContent value="collect" className="mt-0">
                  <CollectPanel
                    buildingName={building.displayableName}
                    floorName={floor.displayableName}
                    fix={fix}
                    status={status}
                    geoError={geoError}
                    points={calibration.points}
                    selectedIndex={calibration.selectedIndex}
                    placeHint={placeHint}
                    onUndo={calibration.undo}
                    onClear={calibration.clear}
                    onRemove={calibration.removeAt}
                    onSelect={calibration.setSelectedIndex}
                    onEnableLocation={startWatch}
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
                      onRequestClear={() => setClearOpen(true)}
                    />
                  )}
                </TabsContent>
              </div>
            </Tabs>
          </div>

          {/* Phone swipeable bottom sheet */}
          <div className="md:hidden">
            <MapBottomSheet
              open={sheetOpen}
              onOpenChange={setSheetOpen}
              title={`${floor.displayableName} · GPS`}
              subtitle={
                tab === 'collect'
                  ? `Collect${calibration.points.length > 0 ? ` · ${calibration.points.length} points` : ''} · swipe to hide`
                  : 'Model · swipe to hide'
              }
            >
              <Tabs
                value={tab}
                onValueChange={(value) => setTab(value as GpsTab)}
                className="flex flex-col"
              >
                <div className="border-b border-border px-4 pt-3">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="collect">Collect</TabsTrigger>
                    <TabsTrigger value="model">Model</TabsTrigger>
                  </TabsList>
                </div>
                <div className="p-4">
                  <TabsContent value="collect" className="mt-0">
                    <CollectPanel
                      buildingName={building.displayableName}
                      floorName={floor.displayableName}
                      fix={fix}
                      status={status}
                      geoError={geoError}
                      points={calibration.points}
                      selectedIndex={calibration.selectedIndex}
                      placeHint={placeHint}
                      onUndo={calibration.undo}
                      onClear={calibration.clear}
                      onRemove={calibration.removeAt}
                      onSelect={calibration.setSelectedIndex}
                      onEnableLocation={startWatch}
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
                        onRequestClear={() => setClearOpen(true)}
                      />
                    )}
                  </TabsContent>
                </div>
              </Tabs>
            </MapBottomSheet>
          </div>
        </div>
      </div>

      <ClearGpsDialog
        open={clearOpen}
        clearing={saving}
        error={saveError}
        onOpenChange={setClearOpen}
        onConfirm={() => {
          void (async () => {
            const ok = await clearGps()
            if (ok) {
              setClearOpen(false)
            }
          })()
        }}
      />
    </div>
  )
}
