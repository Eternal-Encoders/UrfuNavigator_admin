import { useCallback, useState } from 'react'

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

export function useBuildingDelete() {
  const [pendingDelete, setPendingDelete] = useState<Building | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleteBuilding, deleteState] = useDeleteBuildingMutation()
  const deleting = deleteState.isLoading

  const requestDelete = useCallback((building: Building) => {
    setDeleteError(null)
    setPendingDelete(building)
  }, [])

  const cancelDelete = useCallback(() => {
    if (deleteState.isLoading) {
      return
    }

    setPendingDelete(null)
    setDeleteError(null)
  }, [deleteState.isLoading])

  const confirmDelete = useCallback(async () => {
    if (!pendingDelete) {
      return
    }

    setDeleteError(null)

    try {
      await deleteBuilding(pendingDelete.id).unwrap()
      setPendingDelete(null)
    } catch (error) {
      setDeleteError(mutationErrorMessage(error, 'Could not delete the building.'))
    }
  }, [deleteBuilding, pendingDelete])

  return {
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleting,
    deleteError,
  }
}
