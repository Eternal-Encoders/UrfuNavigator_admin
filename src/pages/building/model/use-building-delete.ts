import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router'

import { useDeleteBuildingMutation, type Building } from '@/entities/building'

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

export function useBuildingDelete(building: Building | undefined) {
  const navigate = useNavigate()
  const [pending, setPending] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteBuilding, deleteState] = useDeleteBuildingMutation()
  const deleting = deleteState.isLoading

  const requestDelete = useCallback(() => {
    if (!building) {
      return
    }

    setDeleteError(null)
    setPending(true)
  }, [building])

  const cancelDelete = useCallback(() => {
    if (deleteState.isLoading) {
      return
    }

    setPending(false)
    setDeleteError(null)
  }, [deleteState.isLoading])

  const confirmDelete = useCallback(async () => {
    if (!building || !pending) {
      return
    }

    setDeleteError(null)

    try {
      await deleteBuilding(building.id).unwrap()
      setPending(false)
      navigate('/buildings')
    } catch (error) {
      setDeleteError(mutationErrorMessage(error, 'Could not delete the building.'))
    }
  }, [building, deleteBuilding, navigate, pending])

  return {
    pendingDelete: pending ? building ?? null : null,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleting,
    deleteError,
  }
}
