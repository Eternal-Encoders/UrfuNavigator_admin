import { useState } from 'react'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Label,
} from '@/shared/ui'

import {
  calibrationExportName,
  exportCalibrationPoints,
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
  selectedIndex: number | null
  placeHint: string | null
  onUndo: () => void
  onClear: () => void
  onRemove: (index: number) => void
  onSelect: (index: number | null) => void
  onEnableLocation: () => void
}

function statusLabel(status: GeolocationStatus) {
  switch (status) {
    case 'idle':
      return 'Location off'
    case 'requesting':
      return 'Requesting permission…'
    case 'watching':
      return 'Live GPS'
    case 'denied':
      return 'Permission denied'
    case 'unsupported':
      return 'Unsupported'
    case 'insecure':
      return 'Needs HTTPS'
    case 'error':
      return 'GPS error'
    default:
      return 'Waiting…'
  }
}

const POOR_ACCURACY_M = 30

export function CollectPanel({
  buildingName,
  floorName,
  fix,
  status,
  geoError,
  points,
  selectedIndex,
  placeHint,
  onUndo,
  onClear,
  onRemove,
  onSelect,
  onEnableLocation,
}: CollectPanelProps) {
  const [confirmClear, setConfirmClear] = useState(false)
  const [exportMessage, setExportMessage] = useState<string | null>(null)
  const accuracy = fix?.accuracy ?? null
  const poorAccuracy =
    accuracy != null && Number.isFinite(accuracy) && accuracy > POOR_ACCURACY_M

  async function handleExport() {
    setExportMessage(null)
    const result = await exportCalibrationPoints(
      points,
      calibrationExportName(buildingName, floorName),
    )
    if (result === 'copied') {
      setExportMessage('JSON copied to clipboard.')
    } else if (result === 'shared') {
      setExportMessage('Shared.')
    } else {
      setExportMessage('Download started.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Current fix
        </p>
        <p className="text-sm font-medium" role="status" aria-live="polite">
          {statusLabel(status)}
        </p>
        {(status === 'idle' || status === 'denied' || status === 'error') && (
          <Button size="sm" variant="outline" onClick={onEnableLocation}>
            {status === 'idle' ? 'Enable location' : 'Retry location'}
          </Button>
        )}
        {fix ? (
          <div className="space-y-1 font-mono text-xs text-muted-foreground">
            <p>lat {fix.latitude.toFixed(7)}</p>
            <p>lon {fix.longitude.toFixed(7)}</p>
            <p>
              alt{' '}
              {fix.altitude == null ? 'n/a' : `${fix.altitude.toFixed(2)} m`}
            </p>
            {accuracy != null && Number.isFinite(accuracy) && (
              <p className={poorAccuracy ? 'text-destructive' : undefined}>
                ±{accuracy.toFixed(0)} m
                {poorAccuracy ? ' (poor — wait for a better fix)' : ''}
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No position yet.</p>
        )}
        {geoError && <p className="text-sm text-destructive">{geoError}</p>}
        {placeHint && (
          <p className="text-sm text-destructive" role="status">
            {placeHint}
          </p>
        )}
        <p className="text-xs text-muted-foreground">
          Tap or click the floor plan to store the current GPS fix at that map point.
          Points are kept in this browser until you clear them.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="outline" disabled={points.length === 0} onClick={onUndo}>
          Undo
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={points.length === 0}
          onClick={() => setConfirmClear(true)}
        >
          Clear
        </Button>
        <Button size="sm" disabled={points.length === 0} onClick={() => void handleExport()}>
          Export JSON
        </Button>
      </div>
      {exportMessage && <p className="text-xs text-muted-foreground">{exportMessage}</p>}

      <div className="space-y-2">
        <Label>Points ({points.length})</Label>
        {points.length === 0 ? (
          <p className="text-sm text-muted-foreground">No calibration points yet.</p>
        ) : (
          <ul className="max-h-56 space-y-2 overflow-y-auto overscroll-contain pr-1 sm:max-h-72">
            {points.map((point, index) => (
              <li key={`${point.x}-${point.y}-${index}`}>
                <button
                  type="button"
                  className={`w-full rounded-md border p-2 text-left text-xs ${
                    selectedIndex === index
                      ? 'border-primary bg-primary/5'
                      : 'border-border/80'
                  }`}
                  onClick={() => onSelect(index)}
                >
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="font-medium">#{index + 1}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2"
                      onClick={(event) => {
                        event.stopPropagation()
                        onRemove(index)
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                  <p className="font-mono text-muted-foreground">
                    map {point.x.toFixed(1)}, {point.y.toFixed(1)}
                  </p>
                  <p className="font-mono text-muted-foreground">
                    gps {point.latitude.toFixed(6)}, {point.longitude.toFixed(6)},{' '}
                    {point.altitude == null ? 'alt n/a' : point.altitude.toFixed(2)}
                  </p>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear calibration points?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes all {points.length} collected point
              {points.length === 1 ? '' : 's'} stored in this browser for the floor.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                onClear()
                setConfirmClear(false)
              }}
            >
              Clear points
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
