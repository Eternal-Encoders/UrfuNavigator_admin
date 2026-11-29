import { useEffect, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router'

import type { FloorPlanSelection } from '@/shared/api'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Card,
  CardContent,
} from '@/shared/ui'
import {
  FloorMap,
  resolveSelectedObject,
  useFloorEditor,
} from '@/widgets/floor-map'

import {
  createDraftGraphPoint,
  createDraftRoom,
  createDraftService,
} from '../lib/create-floor-object'
import { useFloorBackgroundHelper } from '../model/use-floor-background-helper'
import { useFloorPageData } from '../model/use-floor-page-data'
import { useModifierKeys } from '../model/use-modifier-keys'
import { floorEditorIsDirty, useSaveFloorDraft } from '../model/use-save-floor-draft'
import { FloorOverlay } from './floor-overlay'

export function FloorPage() {
  const navigate = useNavigate()
  const {
    buildingId,
    building,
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
  const { save, isSaving, error: saveError } = useSaveFloorDraft(floor)
  const { background, error: backgroundError, setFile, patchBackground, clearBackground } =
    useFloorBackgroundHelper(floor?.id ?? null)
  const { modifiers, isEditableTarget } = useModifierKeys()
  const selectedObject = resolveSelectedObject(editor.draft, editor.selection)
  const pendingRemote = Object.values(editor.pendingRemoteGraph)
  const isDirty = floorEditorIsDirty(
    editor.baseline,
    editor.draft,
    pendingRemote.length,
  )
  const canSave = isDirty

  const selectedGraphId =
    editor.selection?.kind === 'graph' ? editor.selection.id : null
  const { deleteObject } = editor
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)

  const blocker = useBlocker(isDirty)

  useEffect(() => {
    if (!isDirty) {
      return
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [isDirty])

  useEffect(() => {
    function onKeyUp(event: KeyboardEvent) {
      if (event.key !== 'Delete') {
        return
      }
      if (isEditableTarget(event.target)) {
        return
      }
      if (!selectedGraphId) {
        return
      }

      event.preventDefault()
      setDeleteConfirmOpen(true)
    }

    window.addEventListener('keyup', onKeyUp)
    return () => window.removeEventListener('keyup', onKeyUp)
  }, [isEditableTarget, selectedGraphId])

  async function handleSave() {
    const result = await save(editor.baseline, editor.draft, pendingRemote)
    if (!result) {
      return
    }

    if (result.complete) {
      editor.acceptSaved(result.draft, result.idMap)
      return
    }

    editor.acceptPartialSave(result.draft, result.baseline, result.idMap)
  }

  function handleSelect(selection: FloorPlanSelection | null) {
    if (
      selection?.kind === 'graph' &&
      editor.selection?.kind === 'graph' &&
      editor.selection.id !== selection.id &&
      (modifiers.current.ctrlKey || modifiers.current.shiftKey)
    ) {
      editor.handleGraphSelect(selection.id, modifiers.current)
      return
    }

    editor.setSelection(selection)
  }

  if (isContentPending) {
    return (
      <Card className="m-4 sm:m-6">
        <CardContent className="py-12 text-center text-muted-foreground">
          Loading floor…
        </CardContent>
      </Card>
    )
  }

  if (isFloorError || !floor) {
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
            Some floor entities failed to load. Editing is blocked until they load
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

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative min-h-0 flex-1">
        <FloorMap
          draft={editor.draft}
          selection={editor.selection}
          hidden={editor.hidden}
          schemes={schemes}
          onSelect={handleSelect}
          onGeometryChange={editor.applyEdit}
          onChildrenChange={(id, children) => editor.updateRoom(id, { children })}
          onFloorSize={editor.setFloorSize}
          backgroundImage={background}
          onBackgroundImageChange={patchBackground}
        />
        <FloorOverlay
          buildingId={buildingId}
          buildingFloorIds={building?.floors ?? []}
          floor={floor}
          draft={editor.draft}
          selection={editor.selection}
          hidden={editor.hidden}
          schemes={schemes}
          selectedObject={selectedObject}
          pendingRemoteGraph={editor.pendingRemoteGraph}
          onSelect={handleSelect}
          onToggleHidden={editor.toggleHidden}
          onPatchRoom={editor.updateRoom}
          onPatchService={editor.updateService}
          onPatchGraphPoint={editor.updateGraphPoint}
          onUnlinkGraphPoint={editor.unlinkGraphPoint}
          onUnlinkRemoteGraphPoint={editor.unlinkRemoteGraphPoint}
          onLinkRemoteStair={editor.linkRemoteStair}
          onAddRoom={() => {
            editor.addObject('room', createDraftRoom(editor.draft.width, editor.draft.height))
          }}
          onAddService={() => {
            editor.addObject(
              'service',
              createDraftService(editor.draft.width, editor.draft.height),
            )
          }}
          onAddGraphPoint={() => {
            editor.addGraphPoint(
              createDraftGraphPoint(
                floor.buildingId,
                floor.id,
                editor.draft.width,
                editor.draft.height,
              ),
            )
          }}
          onDelete={editor.deleteObject}
          canSave={canSave}
          isSaving={isSaving}
          saveError={saveError}
          onSave={() => {
            void handleSave()
          }}
          onFloorSize={editor.setFloorSize}
          backgroundImage={background}
          onBackgroundFile={async (file) => {
            await setFile(file, editor.draft.width, editor.draft.height)
          }}
          onPatchBackground={patchBackground}
          onClearBackground={clearBackground}
          backgroundError={backgroundError}
        />
      </div>

      <AlertDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete graph point?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the selected graph point from the local draft. Save to
              apply the deletion on the server.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (selectedGraphId) {
                  deleteObject('graph', selectedGraphId)
                }
                setDeleteConfirmOpen(false)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(open) => {
          if (!open && blocker.state === 'blocked') {
            blocker.reset?.()
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved floor edits. Leave anyway and discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => {
                if (blocker.state === 'blocked') {
                  blocker.reset?.()
                }
              }}
            >
              Stay
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (blocker.state === 'blocked') {
                  blocker.proceed?.()
                }
              }}
            >
              Leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
