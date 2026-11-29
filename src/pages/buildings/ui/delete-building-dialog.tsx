import type { Building } from '@/entities/building'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/ui'

interface DeleteBuildingDialogProps {
  building: Building | null
  deleting: boolean
  error: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DeleteBuildingDialog({
  building,
  deleting,
  error,
  onOpenChange,
  onConfirm,
}: DeleteBuildingDialogProps) {
  const name = building?.displayableName || building?.id || 'This building'
  const floorCount = building?.floors.length ?? 0
  const schemaCount = building?.colorSchemes.length ?? 0

  return (
    <AlertDialog open={building !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete building</AlertDialogTitle>
          <AlertDialogDescription>
            {name} will be permanently deleted, including its {floorCount} floor
            {floorCount === 1 ? '' : 's'}, {schemaCount} color schema
            {schemaCount === 1 ? '' : 's'}, and all rooms, services, and graph points on
            those floors.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={deleting}
            onClick={(event) => {
              event.preventDefault()
              onConfirm()
            }}
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
