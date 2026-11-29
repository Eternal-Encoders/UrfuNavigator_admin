import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@/shared/ui'

import type { FloorEditDraft } from '../model/floor-edit'

interface FloorEditDialogProps {
  open: boolean
  mode: 'create' | 'edit'
  draft: FloorEditDraft
  saving: boolean
  canSave: boolean
  error: string | null
  onDraftChange: (draft: FloorEditDraft) => void
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}

export function FloorEditDialog({
  open,
  mode,
  draft,
  saving,
  canSave,
  error,
  onDraftChange,
  onOpenChange,
  onSubmit,
}: FloorEditDialogProps) {
  const isCreate = mode === 'create'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isCreate ? 'Add floor' : 'Edit floor'}</DialogTitle>
          <DialogDescription>
            {isCreate
              ? 'Name and elevation. A higher elevation places the floor later in the building list. Canvas size starts at 1000×1000 and can be changed in the floor editor.'
              : 'A higher elevation moves this floor later in the building list. GPS altitude, when this floor has GPS, is also written to the building entry for this floor.'}
          </DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (canSave) {
              onSubmit()
            }
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="floor-name">Name</Label>
            <Input
              id="floor-name"
              value={draft.displayableName}
              onChange={(event) =>
                onDraftChange({ ...draft, displayableName: event.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="floor-elevation">Elevation</Label>
            <Input
              id="floor-elevation"
              type="number"
              step="any"
              value={draft.elevation}
              onChange={(event) =>
                onDraftChange({ ...draft, elevation: event.target.value })
              }
            />
          </div>
          {draft.altitude != null ? (
            <div className="space-y-1.5">
              <Label htmlFor="floor-altitude">GPS altitude</Label>
              <Input
                id="floor-altitude"
                type="number"
                step="any"
                value={draft.altitude}
                onChange={(event) =>
                  onDraftChange({ ...draft, altitude: event.target.value })
                }
              />
            </div>
          ) : null}
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!canSave}>
              {saving ? (isCreate ? 'Creating…' : 'Saving…') : isCreate ? 'Create' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
