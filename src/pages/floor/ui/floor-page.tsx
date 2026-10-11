import { useNavigate } from 'react-router'

import { Button, Card, CardContent } from '@/shared/ui'
import {
  FloorMap,
  resolveSelectedObject,
  useFloorEditor,
} from '@/widgets/floor-map'

import { useFloorPageData } from '../model/use-floor-page-data'
import { floorDraftsEqual, useSaveFloorDraft } from '../model/use-save-floor-draft'
import { FloorOverlay } from './floor-overlay'

export function FloorPage() {
  const navigate = useNavigate()
  const {
    buildingId,
    floor,
    rooms,
    services,
    graphPoints,
    schemes,
    isContentPending,
    isFloorError,
    hasLinkedDataError,
  } = useFloorPageData()
  const editor = useFloorEditor({
    floorId: floor?.id ?? '',
    width: floor?.width ?? 0,
    height: floor?.height ?? 0,
    rooms,
    services,
    graph: graphPoints,
    ready: !isContentPending && Boolean(floor),
  })
  const { save, isSaving, error: saveError } = useSaveFloorDraft(floor?.id ?? '')
  const selectedObject = resolveSelectedObject(editor.draft, editor.selection)
  const canSave = !floorDraftsEqual(editor.baseline, editor.draft)

  async function handleSave() {
    const saved = editor.draft
    const ok = await save(editor.baseline, saved)
    if (ok) {
      editor.acceptBaseline(saved)
    }
  }

  if (isContentPending) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading floor…
        </CardContent>
      </Card>
    )
  }

  if (isFloorError || !floor) {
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

  return (
    <div className="relative -m-6 flex min-h-0 flex-1 flex-col md:-m-8">
      {hasLinkedDataError && (
        <div className="pointer-events-none absolute left-1/2 top-20 z-20 -translate-x-1/2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          Some floor entities failed to load.
        </div>
      )}

      <div className="relative min-h-0 flex-1">
        <FloorMap
          draft={editor.draft}
          selection={editor.selection}
          hidden={editor.hidden}
          schemes={schemes}
          onSelect={editor.setSelection}
          onGeometryChange={editor.applyEdit}
          onChildrenChange={(id, children) => editor.updateRoom(id, { children })}
        />
        <FloorOverlay
          buildingId={buildingId}
          floor={floor}
          draft={editor.draft}
          selection={editor.selection}
          hidden={editor.hidden}
          schemes={schemes}
          selectedObject={selectedObject}
          onSelect={editor.setSelection}
          onToggleHidden={editor.toggleHidden}
          onPatchRoom={editor.updateRoom}
          onPatchService={editor.updateService}
          onPatchGraphPoint={editor.updateGraphPoint}
          onDelete={editor.deleteObject}
          canSave={canSave}
          isSaving={isSaving}
          saveError={saveError}
          onSave={() => {
            void handleSave()
          }}
        />
      </div>
    </div>
  )
}
