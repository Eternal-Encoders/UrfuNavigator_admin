import { useCallback, useState } from 'react'

import {
  useCreateBuildingFloorMutation,
  useDeleteBuildingFloorMutation,
  useUpdateBuildingMutation,
  type Building,
} from '@/entities/building'
import { useUpdateFloorMutation, type Floor } from '@/entities/floor'

import {
  buildingAfterFloorEdit,
  emptyFloorCreateDraft,
  floorIdsByElevation,
  floorToEditDraft,
  isFloorDraftValid,
  toFloorCreateBody,
  toFloorUpdate,
  type FloorEditDraft,
} from './floor-edit'

type EditorState =
  | {
      mode: 'create'
      draft: FloorEditDraft
    }
  | {
      mode: 'edit'
      floor: Floor
      draft: FloorEditDraft
    }

function mutationErrorMessage(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') {
    return fallback
  }

  if ('data' in error && error.data != null && error.data !== '') {
    return typeof error.data === 'string' ? error.data : fallback
  }

  if ('error' in error && typeof error.error === 'string' && error.error) {
    return error.error
  }

  return fallback
}

function sameIds(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function nextElevationHint(floors: Floor[]): number {
  if (floors.length === 0) {
    return 0
  }

  return Math.max(...floors.map((floor) => floor.elevation)) + 1
}

export function useFloorEdit(building: Building | undefined, floors: Floor[]) {
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Floor | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [createFloor, createState] = useCreateBuildingFloorMutation()
  const [updateFloor, floorState] = useUpdateFloorMutation()
  const [updateBuilding, buildingState] = useUpdateBuildingMutation()
  const [deleteFloor, deleteState] = useDeleteBuildingFloorMutation()
  const saving = createState.isLoading || floorState.isLoading || buildingState.isLoading
  const deleting = deleteState.isLoading

  const openCreate = useCallback(() => {
    setSaveError(null)
    setEditor({ mode: 'create', draft: emptyFloorCreateDraft(nextElevationHint(floors)) })
  }, [floors])

  const openEdit = useCallback((floor: Floor) => {
    setSaveError(null)
    setEditor({ mode: 'edit', floor, draft: floorToEditDraft(floor) })
  }, [])

  const closeEditor = useCallback(() => {
    if (createState.isLoading || floorState.isLoading || buildingState.isLoading) {
      return
    }

    setEditor(null)
    setSaveError(null)
  }, [buildingState.isLoading, createState.isLoading, floorState.isLoading])

  const setDraft = useCallback((draft: FloorEditDraft) => {
    setEditor((current) => (current ? { ...current, draft } : current))
  }, [])

  const canSave = Boolean(editor && isFloorDraftValid(editor.draft) && !saving)

  const submit = useCallback(async () => {
    if (!editor || !building || !canSave) {
      return
    }

    setSaveError(null)

    try {
      if (editor.mode === 'create') {
        const body = toFloorCreateBody(building.id, editor.draft)
        const created = await createFloor({
          buildingId: building.id,
          body,
        }).unwrap()
        const linkedIds = [...building.floors, created.id]
        const orderedIds = floorIdsByElevation(linkedIds, [
          ...floors.map((floor) => ({ id: floor.id, elevation: floor.elevation })),
          { id: created.id, elevation: body.elevation },
        ])

        if (!sameIds(linkedIds, orderedIds)) {
          await updateBuilding({ ...building, floors: orderedIds }).unwrap()
        }
      } else {
        const updated = toFloorUpdate(editor.floor, editor.draft)
        await updateFloor(updated).unwrap()
        const nextBuilding = buildingAfterFloorEdit(building, floors, updated)
        if (nextBuilding) {
          await updateBuilding(nextBuilding).unwrap()
        }
      }

      setEditor(null)
    } catch (error) {
      setSaveError(
        mutationErrorMessage(
          error,
          editor.mode === 'create'
            ? 'Could not create the floor.'
            : 'Could not save the floor.',
        ),
      )
    }
  }, [
    building,
    canSave,
    createFloor,
    editor,
    floors,
    updateBuilding,
    updateFloor,
  ])

  const requestDelete = useCallback((floor: Floor) => {
    setDeleteError(null)
    setPendingDelete(floor)
  }, [])

  const cancelDelete = useCallback(() => {
    if (deleteState.isLoading) {
      return
    }

    setPendingDelete(null)
    setDeleteError(null)
  }, [deleteState.isLoading])

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete || !building) {
      return
    }

    setDeleteError(null)

    try {
      await deleteFloor({
        buildingId: building.id,
        floorId: pendingDelete.id,
      }).unwrap()
      setPendingDelete(null)
    } catch (error) {
      setDeleteError(mutationErrorMessage(error, 'Could not delete the floor.'))
    }
  }, [building, deleteFloor, pendingDelete])

  return {
    editor,
    openCreate,
    openEdit,
    closeEditor,
    setDraft,
    submit,
    saving,
    saveError,
    canSave,
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleting,
    deleteError,
  }
}
