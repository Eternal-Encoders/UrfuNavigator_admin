import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'

import { useCreateBuildingMutation } from '@/entities/building'

import {
  emptyBuildingCreateDraft,
  isBuildingCreateDraftValid,
  toBuildingCreateBody,
  type BuildingCreateDraft,
} from './building-create'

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

export function useBuildingCreate() {
  const navigate = useNavigate()
  const [draft, setDraft] = useState<BuildingCreateDraft | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [createBuilding, createState] = useCreateBuildingMutation()
  const saving = createState.isLoading

  const openCreate = useCallback(() => {
    setSaveError(null)
    setDraft(emptyBuildingCreateDraft())
  }, [])

  const closeEditor = useCallback(() => {
    if (createState.isLoading) {
      return
    }

    setDraft(null)
    setSaveError(null)
  }, [createState.isLoading])

  const canSave = Boolean(draft && isBuildingCreateDraftValid(draft) && !saving)

  const submit = useCallback(async () => {
    if (!draft || !canSave) {
      return
    }

    setSaveError(null)

    try {
      const created = await createBuilding(toBuildingCreateBody(draft)).unwrap()
      setDraft(null)
      navigate(`/buildings/${created.id}`)
    } catch (error) {
      setSaveError(mutationErrorMessage(error, 'Could not create the building.'))
    }
  }, [canSave, createBuilding, draft, navigate])

  return {
    draft,
    openCreate,
    closeEditor,
    setDraft,
    submit,
    saving,
    saveError,
    canSave,
  }
}
