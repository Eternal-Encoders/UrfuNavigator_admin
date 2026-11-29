import { useCallback, useState } from 'react'

import { useUpdateBuildingMutation, type Building } from '@/entities/building'
import { getApiErrorMessage } from '@/shared/lib'

import {
  buildingToEditDraft,
  isBuildingDraftValid,
  toBuildingUpdate,
  type BuildingEditDraft,
} from './building-edit'

export function useBuildingEdit(building: Building | undefined) {
  const [draft, setDraft] = useState<BuildingEditDraft | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [updateBuilding, updateState] = useUpdateBuildingMutation()
  const saving = updateState.isLoading

  const openEdit = useCallback(() => {
    if (!building) {
      return
    }

    setSaveError(null)
    setDraft(buildingToEditDraft(building))
  }, [building])

  const closeEditor = useCallback(() => {
    if (updateState.isLoading) {
      return
    }

    setDraft(null)
    setSaveError(null)
  }, [updateState.isLoading])

  const canSave = Boolean(draft && isBuildingDraftValid(draft) && !saving)

  const submit = useCallback(async () => {
    if (!building || !draft || !canSave) {
      return
    }

    setSaveError(null)

    try {
      await updateBuilding(toBuildingUpdate(building, draft)).unwrap()
      setDraft(null)
    } catch (error) {
      setSaveError(getApiErrorMessage(error, 'Could not save the building.'))
    }
  }, [building, canSave, draft, updateBuilding])

  return {
    draft,
    openEdit,
    closeEditor,
    setDraft,
    submit,
    saving,
    saveError,
    canSave,
  }
}
