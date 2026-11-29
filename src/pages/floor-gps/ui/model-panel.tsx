import type { StabilForceGps } from '@/entities/floor'
import { Button, Input, Label } from '@/shared/ui'

import type { FloorGpsDraft } from '../lib/floor-gps-draft'

interface ModelPanelProps {
  draft: FloorGpsDraft
  selectedForceIndex: number | null
  canSave: boolean
  saving: boolean
  hasExistingGps: boolean
  error: string | null
  onPatch: (patch: Partial<FloorGpsDraft>) => void
  onUpdateForce: (index: number, force: StabilForceGps) => void
  onRemoveForce: (index: number) => void
  onSelectForce: (index: number | null) => void
  onSave: () => void
  onRequestClear: () => void
}

function LinearFields({
  label,
  value,
  onChange,
}: {
  label: string
  value: FloorGpsDraft['linearX']
  onChange: (next: FloorGpsDraft['linearX']) => void
}) {
  return (
    <div className="space-y-2 rounded-md border border-border/80 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {(['a', 'b1', 'b2'] as const).map((key) => (
          <div key={key} className="space-y-1">
            <Label htmlFor={`${label}-${key}`}>{key}</Label>
            <Input
              id={`${label}-${key}`}
              value={value[key]}
              onChange={(event) => onChange({ ...value, [key]: event.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  )
}

export function ModelPanel({
  draft,
  selectedForceIndex,
  canSave,
  saving,
  hasExistingGps,
  error,
  onPatch,
  onUpdateForce,
  onRemoveForce,
  onSelectForce,
  onSave,
  onRequestClear,
}: ModelPanelProps) {
  const selectedForce =
    selectedForceIndex != null ? draft.forces[selectedForceIndex] : null

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={!canSave || saving} onClick={onSave}>
          {saving ? 'Saving…' : 'Save GPS'}
        </Button>
        <Button
          size="sm"
          variant="destructive"
          disabled={!hasExistingGps || saving}
          onClick={onRequestClear}
        >
          Clear GPS
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="space-y-1">
        <Label htmlFor="gps-altitude">Altitude (m)</Label>
        <Input
          id="gps-altitude"
          value={draft.altitude}
          onChange={(event) => onPatch({ altitude: event.target.value })}
        />
      </div>

      <LinearFields
        label="Linear X"
        value={draft.linearX}
        onChange={(linearX) => onPatch({ linearX })}
      />
      <LinearFields
        label="Linear Y"
        value={draft.linearY}
        onChange={(linearY) => onPatch({ linearY })}
      />

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          StabilForces ({draft.forces.length})
        </p>
        <p className="text-xs text-muted-foreground">
          Tap or click the map to add a force. Select an arrow to edit its vector.
        </p>
        {draft.forces.length === 0 ? (
          <p className="text-sm text-muted-foreground">No stabil forces yet.</p>
        ) : (
          <ul className="max-h-40 space-y-1 overflow-y-auto pr-1">
            {draft.forces.map((force, index) => (
              <li key={`${force.point.x}-${force.point.y}-${index}`}>
                <button
                  type="button"
                  className={`w-full rounded-md border px-2 py-1.5 text-left text-xs ${
                    selectedForceIndex === index
                      ? 'border-primary bg-primary/5'
                      : 'border-border/80'
                  }`}
                  onClick={() => onSelectForce(index)}
                >
                  #{index + 1} @ {force.point.x.toFixed(1)}, {force.point.y.toFixed(1)} →{' '}
                  {force.force.x.toFixed(1)}, {force.force.y.toFixed(1)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedForce && selectedForceIndex != null && (
        <div className="space-y-2 rounded-md border border-border/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Selected force #{selectedForceIndex + 1}
            </p>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 px-2"
              onClick={() => onRemoveForce(selectedForceIndex)}
            >
              Delete
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label htmlFor="force-point-x">Point X</Label>
              <Input
                id="force-point-x"
                value={String(selectedForce.point.x)}
                onChange={(event) =>
                  onUpdateForce(selectedForceIndex, {
                    ...selectedForce,
                    point: {
                      ...selectedForce.point,
                      x: Number(event.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="force-point-y">Point Y</Label>
              <Input
                id="force-point-y"
                value={String(selectedForce.point.y)}
                onChange={(event) =>
                  onUpdateForce(selectedForceIndex, {
                    ...selectedForce,
                    point: {
                      ...selectedForce.point,
                      y: Number(event.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="force-fx">Force X</Label>
              <Input
                id="force-fx"
                value={String(selectedForce.force.x)}
                onChange={(event) =>
                  onUpdateForce(selectedForceIndex, {
                    ...selectedForce,
                    force: {
                      ...selectedForce.force,
                      x: Number(event.target.value),
                    },
                  })
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="force-fy">Force Y</Label>
              <Input
                id="force-fy"
                value={String(selectedForce.force.y)}
                onChange={(event) =>
                  onUpdateForce(selectedForceIndex, {
                    ...selectedForce,
                    force: {
                      ...selectedForce.force,
                      y: Number(event.target.value),
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
