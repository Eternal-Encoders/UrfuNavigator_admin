import type { GraphPoint } from '@/entities/graph-point'
import type { Floor } from '@/entities/floor'
import type { FloorPlanSelection, IColorSchema } from '@/shared/api'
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
  return (
    <div className="pointer-events-none absolute inset-0 z-10">
      <FloorLayerList
        buildingId={buildingId}
        draft={draft}
        selection={selection}
        hidden={hidden}
        floor={floor}
        onSelect={onSelect}
        onToggleHidden={onToggleHidden}
        onAddRoom={onAddRoom}
        onAddService={onAddService}
        onAddGraphPoint={onAddGraphPoint}
        canSave={canSave}
        isSaving={isSaving}
        saveError={saveError}
        onSave={onSave}
        onFloorSize={onFloorSize}
        backgroundImage={backgroundImage}
        onBackgroundFile={onBackgroundFile}
        onPatchBackground={onPatchBackground}
        onClearBackground={onClearBackground}
        backgroundError={backgroundError}
      />

      {selectedObject && (
        <SelectedObjectPanel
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
        />
      )}
    </div>
  )
}
