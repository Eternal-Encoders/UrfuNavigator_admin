import { useCallback, useState } from 'react'

import { useDeleteBuildingMutation, type Building } from '@/entities/building'
import { getApiErrorMessage } from '@/shared/lib'

export function useBuildingDelete(onDeleted?: () => void) {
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
      onDeleted?.()
    } catch (error) {
      setDeleteError(getApiErrorMessage(error, 'Could not delete the building.'))
    }
  }, [deleteBuilding, onDeleted, pendingDelete])

  return {
    pendingDelete,
    requestDelete,
    cancelDelete,
    confirmDelete,
    deleting,
    deleteError,
  }
}
