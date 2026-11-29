import { Button, Label } from '@/shared/ui'

import {
  calibrationExportName,
  downloadCalibrationPoints,
  type CalibrationPoint,
} from '../lib/calibration-point'
import type { GpsFix } from '../lib/gps-math'
import type { GeolocationStatus } from '../model/use-live-geolocation'

interface CollectPanelProps {
  buildingName: string
  floorName: string
  fix: GpsFix | null
  status: GeolocationStatus
  geoError: string | null
  points: CalibrationPoint[]
  onUndo: () => void
  onClear: () => void
  onRemove: (index: number) => void
}

function statusLabel(status: GeolocationStatus) {
  switch (status) {
    case 'watching':
      return 'Live GPS'
    case 'denied':
      return 'Permission denied'
    case 'unsupported':
      return 'Unsupported'
    case 'error':
      return 'GPS error'
    default:
      return 'Waiting…'
  }
}

export function CollectPanel({
  buildingName,
  floorName,
  fix,
  status,
  geoError,
  points,
  onUndo,
  onClear,
  onRemove,
}: CollectPanelProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Current fix
        </p>
        <p className="text-sm font-medium">{statusLabel(status)}</p>
        {fix ? (
          <div className="space-y-1 font-mono text-xs text-muted-foreground">
            <p>lat {fix.latitude.toFixed(7)}</p>
            <p>lon {fix.longitude.toFixed(7)}</p>
            <p>alt {fix.altitude.toFixed(2)} m</p>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No position yet.</p>
        )}
        {geoError && <p className="text-sm text-destructive">{geoError}</p>}
        <p className="text-xs text-muted-foreground">
          Click the floor plan to store the current GPS fix at that map point.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          disabled={points.length === 0}
          onClick={onUndo}
        >
          Undo
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={points.length === 0}
          onClick={onClear}
        >
          Clear
        </Button>
        <Button
          size="sm"
          disabled={points.length === 0}
          onClick={() =>
            downloadCalibrationPoints(
              points,
              calibrationExportName(buildingName, floorName),
            )
          }
        >
          Download JSON
        </Button>
      </div>

      <div className="space-y-2">
        <Label>
          Points ({points.length})
        </Label>
        {points.length === 0 ? (
          <p className="text-sm text-muted-foreground">No calibration points yet.</p>
        ) : (
          <ul className="max-h-72 space-y-2 overflow-y-auto pr-1">
            {points.map((point, index) => (
              <li
                key={`${point.x}-${point.y}-${index}`}
                className="rounded-md border border-border/80 p-2 text-xs"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-medium">#{index + 1}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2"
                    onClick={() => onRemove(index)}
                  >
                    Remove
                  </Button>
                </div>
                <p className="font-mono text-muted-foreground">
                  map {point.x.toFixed(1)}, {point.y.toFixed(1)}
                </p>
                <p className="font-mono text-muted-foreground">
                  gps {point.latitude.toFixed(6)}, {point.longitude.toFixed(6)},{' '}
                  {point.altitude.toFixed(2)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
