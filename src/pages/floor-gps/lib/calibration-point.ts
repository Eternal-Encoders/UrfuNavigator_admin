export interface CalibrationPoint {
  x: number
  y: number
  latitude: number
  longitude: number
  altitude: number
}

export function downloadCalibrationPoints(
  points: CalibrationPoint[],
  fileName: string,
) {
  const blob = new Blob([JSON.stringify(points)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

export function calibrationExportName(buildingName: string, floorName: string) {
  const safe = (value: string) => value.trim().replace(/[\\/:*?"<>|]+/g, '_') || 'floor'
  return `${safe(buildingName)}_${safe(floorName)}.json`
}
