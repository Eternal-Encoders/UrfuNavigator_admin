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

import type { BuildingEditDraft } from '../model/building-edit'

interface BuildingEditDialogProps {
  open: boolean
  draft: BuildingEditDraft
  saving: boolean
  canSave: boolean
  error: string | null
  onDraftChange: (draft: BuildingEditDraft) => void
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}

export function BuildingEditDialog({
  open,
  draft,
  saving,
  canSave,
  error,
  onDraftChange,
  onOpenChange,
  onSubmit,
}: BuildingEditDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit building</DialogTitle>
          <DialogDescription>
            Name, map link, and coordinates. Latitude is from -90 to 90, longitude from
            -180 to 180.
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
            <Label htmlFor="building-name">Name</Label>
            <Input
              id="building-name"
              value={draft.displayableName}
              onChange={(event) =>
                onDraftChange({ ...draft, displayableName: event.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="building-url">URL</Label>
            <Input
              id="building-url"
              value={draft.url}
              onChange={(event) => onDraftChange({ ...draft, url: event.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="building-latitude">Latitude</Label>
              <Input
                id="building-latitude"
                type="number"
                step="any"
                value={draft.latitude}
                onChange={(event) =>
                  onDraftChange({ ...draft, latitude: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="building-longitude">Longitude</Label>
              <Input
                id="building-longitude"
                type="number"
                step="any"
                value={draft.longitude}
                onChange={(event) =>
                  onDraftChange({ ...draft, longitude: event.target.value })
                }
              />
            </div>
          </div>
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
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
