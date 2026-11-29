import type { Floor } from '@/entities/floor'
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

interface DeleteFloorDialogProps {
  floor: Floor | null
  deleting: boolean
  error: string | null
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function DeleteFloorDialog({
  floor,
  deleting,
  error,
  onOpenChange,
  onConfirm,
}: DeleteFloorDialogProps) {
  const name = floor?.displayableName || floor?.id || 'This floor'
  const roomCount = floor?.rooms.length ?? 0
  const serviceCount = floor?.services.length ?? 0
  const graphCount = floor?.graph.length ?? 0

  return (
    <AlertDialog open={floor !== null} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete floor</AlertDialogTitle>
          <AlertDialogDescription>
            {name} will be unlinked from this building and deleted, including its{' '}
            {roomCount} room{roomCount === 1 ? '' : 's'}, {serviceCount} service
            {serviceCount === 1 ? '' : 's'}, and {graphCount} graph point
            {graphCount === 1 ? '' : 's'}.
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
