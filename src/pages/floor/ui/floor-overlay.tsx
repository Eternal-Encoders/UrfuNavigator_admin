import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'

import type { GraphPoint } from '@/entities/graph-point'
import type { Floor } from '@/entities/floor'
import type { FloorPlanSelection, IColorSchema } from '@/shared/api'
import { Button, MapBottomSheet } from '@/shared/ui'
import type {
  FloorEditorDraft,
  GraphDraftPatch,
  HiddenFloorObject,
  RoomDraftPatch,
  SelectedFloorObject,
  ServiceDraftPatch,
} from '@/widgets/floor-map'

import { FloorLayerList } from './floor-layer-list'
import { SelectedObjectPanel } from './selected-object-panel'

interface FloorOverlayProps {
  buildingId: string
  buildingFloorIds: string[]
  floor: Floor
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  schemes: IColorSchema[]
  selectedObject: SelectedFloorObject | null
  pendingRemoteGraph: Record<string, GraphPoint>
  onSelect: (selection: FloorPlanSelection | null) => void
  onToggleHidden: (kind: HiddenFloorObject['kind'], id: string) => void
  onPatchRoom: (id: string, patch: RoomDraftPatch) => void
  onPatchService: (id: string, patch: ServiceDraftPatch) => void
  onPatchGraphPoint: (id: string, patch: GraphDraftPatch) => void
  onUnlinkGraphPoint: (id: string, peerId: string) => void
  onUnlinkRemoteGraphPoint: (localId: string, remote: GraphPoint) => void
  onLinkRemoteStair: (localId: string, remote: GraphPoint) => void
  onAddRoom: () => void
  onAddService: () => void
  onAddGraphPoint: () => void
  onDelete: (kind: SelectedFloorObject['kind'], id: string) => void
  canSave: boolean
  isSaving: boolean
  saveError: string | null
  onSave: () => void
  onFloorSize: (width: number, height: number) => void
  backgroundImage: {
    imageUrl: string | null
    x: number
    y: number
    width: number
    height: number
    opacity: number
    rotation: number
  }
  onBackgroundFile: (file: File) => Promise<void>
  onPatchBackground: (patch: {
    x?: number
    y?: number
    width?: number
    height?: number
    opacity?: number
    rotation?: number
  }) => void
  onClearBackground: () => void
  backgroundError: string | null
}

export function FloorOverlay({
  buildingId,
  buildingFloorIds,
  floor,
  draft,
  selection,
  hidden,
  schemes,
  selectedObject,
  pendingRemoteGraph,
  onSelect,
  onToggleHidden,
  onPatchRoom,
  onPatchService,
  onPatchGraphPoint,
  onUnlinkGraphPoint,
  onUnlinkRemoteGraphPoint,
  onLinkRemoteStair,
  onAddRoom,
  onAddService,
  onAddGraphPoint,
  onDelete,
  canSave,
  isSaving,
  saveError,
  onSave,
  onFloorSize,
  backgroundImage,
  onBackgroundFile,
  onPatchBackground,
  onClearBackground,
  backgroundError,
}: FloorOverlayProps) {
  const navigate = useNavigate()
  const [sheetOpen, setSheetOpen] = useState(true)
  const selectionKey = selectedObject
    ? `${selectedObject.kind}:${selectedObject.object.id}`
    : null

  useEffect(() => {
    if (selectionKey) {
      setSheetOpen(true)
    }
  }, [selectionKey])

  const sheetTitle = selectedObject
    ? selectedObject.object.displayableName || selectedObject.object.id
    : floor.displayableName
  const sheetSubtitle = selectedObject
    ? 'Selected · swipe down to hide'
    : 'Layers · swipe down to hide'

  const layerListProps = {
    buildingId,
    draft,
    selection,
    hidden,
    floor,
    onSelect,
    onToggleHidden,
    onAddRoom,
    onAddService,
    onAddGraphPoint,
    canSave,
    isSaving,
    saveError,
    onSave,
    onFloorSize,
    backgroundImage,
    onBackgroundFile,
    onPatchBackground,
    onClearBackground,
    backgroundError,
  } as const

  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      {/* Desktop: floating left / right panels */}
      <FloorLayerList {...layerListProps} layout="floating" />
      {selectedObject && (
        <SelectedObjectPanel
          key={`desktop-${selectionKey}`}
          selected={selectedObject}
          schemes={schemes}
          draft={draft}
          buildingFloorIds={buildingFloorIds}
          currentFloorId={floor.id}
          pendingRemoteGraph={pendingRemoteGraph}
          onPatchRoom={onPatchRoom}
          onPatchService={onPatchService}
          onPatchGraphPoint={onPatchGraphPoint}
          onUnlinkGraphPoint={onUnlinkGraphPoint}
          onUnlinkRemoteGraphPoint={onUnlinkRemoteGraphPoint}
          onLinkRemoteStair={onLinkRemoteStair}
          onDelete={onDelete}
          layout="floating"
        />
      )}

      {/* Phone: one swipeable bottom sheet — layers or inspector */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end md:hidden">
        <MapBottomSheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title={sheetTitle}
          subtitle={sheetSubtitle}
          trailing={
            <div className="flex shrink-0 items-center gap-1.5">
              <Button
                size="sm"
                variant="outline"
                className="h-8"
                onClick={(event) => {
                  event.stopPropagation()
                  navigate(`/buildings/${buildingId}/floors/${floor.id}/gps`)
                }}
              >
                GPS
              </Button>
              <Button
                size="sm"
                className="h-8"
                disabled={!canSave || isSaving}
                onClick={(event) => {
                  event.stopPropagation()
                  onSave()
                }}
              >
                {isSaving ? '…' : 'Save'}
              </Button>
            </div>
          }
        >
          {selectedObject ? (
            <SelectedObjectPanel
              key={`mobile-${selectionKey}`}
              selected={selectedObject}
              schemes={schemes}
              draft={draft}
              buildingFloorIds={buildingFloorIds}
              currentFloorId={floor.id}
              pendingRemoteGraph={pendingRemoteGraph}
              onPatchRoom={onPatchRoom}
              onPatchService={onPatchService}
              onPatchGraphPoint={onPatchGraphPoint}
              onUnlinkGraphPoint={onUnlinkGraphPoint}
              onUnlinkRemoteGraphPoint={onUnlinkRemoteGraphPoint}
              onLinkRemoteStair={onLinkRemoteStair}
              onDelete={onDelete}
              layout="embedded"
              onBackToLayers={() => onSelect(null)}
            />
          ) : (
            <FloorLayerList
              {...layerListProps}
              layout="embedded"
              hideChromeActions
            />
          )}
        </MapBottomSheet>
      </div>
    </div>
  )
}
