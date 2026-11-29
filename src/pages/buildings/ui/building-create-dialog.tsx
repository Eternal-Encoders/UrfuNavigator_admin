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

import type { BuildingCreateDraft } from '../model/building-create'

interface BuildingCreateDialogProps {
  open: boolean
  draft: BuildingCreateDraft
  saving: boolean
  canSave: boolean
  error: string | null
  onDraftChange: (draft: BuildingCreateDraft) => void
  onOpenChange: (open: boolean) => void
  onSubmit: () => void
}

export function BuildingCreateDialog({
  open,
  draft,
  saving,
  canSave,
  error,
  onDraftChange,
  onOpenChange,
  onSubmit,
}: BuildingCreateDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add building</DialogTitle>
          <DialogDescription>
            Name, optional map link, and coordinates. Latitude is from -90 to 90, longitude
            from -180 to 180. Floors and color schemas can be added after creation.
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
            <Label htmlFor="create-building-name">Name</Label>
            <Input
              id="create-building-name"
              value={draft.displayableName}
              onChange={(event) =>
                onDraftChange({ ...draft, displayableName: event.target.value })
              }
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="create-building-url">URL</Label>
            <Input
              id="create-building-url"
              value={draft.url}
              onChange={(event) => onDraftChange({ ...draft, url: event.target.value })}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="create-building-latitude">Latitude</Label>
              <Input
                id="create-building-latitude"
                type="number"
                step="any"
                value={draft.latitude}
                onChange={(event) =>
                  onDraftChange({ ...draft, latitude: event.target.value })
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-building-longitude">Longitude</Label>
              <Input
                id="create-building-longitude"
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
              {saving ? 'Creating…' : 'Create'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
