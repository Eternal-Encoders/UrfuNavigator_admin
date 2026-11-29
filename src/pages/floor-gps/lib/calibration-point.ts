export interface CalibrationPoint {
  x: number
  y: number
  latitude: number
  longitude: number
  altitude: number | null
  accuracy?: number | null
}

export async function exportCalibrationPoints(
  points: CalibrationPoint[],
  fileName: string,
): Promise<'shared' | 'copied' | 'downloaded'> {
  const payload = JSON.stringify(points, null, 2)
  const blob = new Blob([payload], { type: 'application/json' })
  const file = new File([blob], fileName, { type: 'application/json' })

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const canShare =
        typeof navigator.canShare !== 'function' || navigator.canShare({ files: [file] })
      if (canShare) {
        await navigator.share({ files: [file], title: fileName })
        return 'shared'
      }
    } catch {
      // Fall through to copy / download.
    }
  }

  try {
    await navigator.clipboard.writeText(payload)
    return 'copied'
  } catch {
    // Fall through to download.
  }

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(url), 1_000)
  return 'downloaded'
}

/** @deprecated Prefer exportCalibrationPoints for mobile-safe export. */
export function downloadCalibrationPoints(
  points: CalibrationPoint[],
  fileName: string,
) {
  void exportCalibrationPoints(points, fileName)
}

export function calibrationExportName(buildingName: string, floorName: string) {
  const safe = (value: string) => value.trim().replace(/[\\/:*?"<>|]+/g, '_') || 'floor'
  return `${safe(buildingName)}_${safe(floorName)}.json`
}
