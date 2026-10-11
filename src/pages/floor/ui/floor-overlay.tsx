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
  floor: Floor
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  schemes: IColorSchema[]
  selectedObject: SelectedFloorObject | null
  onSelect: (selection: FloorPlanSelection | null) => void
  onToggleHidden: (kind: HiddenFloorObject['kind'], id: string) => void
  onPatchRoom: (id: string, patch: RoomDraftPatch) => void
  onPatchService: (id: string, patch: ServiceDraftPatch) => void
  onPatchGraphPoint: (id: string, patch: GraphDraftPatch) => void
  onDelete: (kind: SelectedFloorObject['kind'], id: string) => void
  canSave: boolean
  isSaving: boolean
  saveError: string | null
  onSave: () => void
}

export function FloorOverlay({
  buildingId,
  floor,
  draft,
  selection,
  hidden,
  schemes,
  selectedObject,
  onSelect,
  onToggleHidden,
  onPatchRoom,
  onPatchService,
  onPatchGraphPoint,
  onDelete,
  canSave,
  isSaving,
  saveError,
  onSave,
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
        canSave={canSave}
        isSaving={isSaving}
        saveError={saveError}
        onSave={onSave}
      />

      {selectedObject && (
        <SelectedObjectPanel
          selected={selectedObject}
          schemes={schemes}
          onPatchRoom={onPatchRoom}
          onPatchService={onPatchService}
          onPatchGraphPoint={onPatchGraphPoint}
          onDelete={onDelete}
        />
      )}
    </div>
  )
}
