import { useCallback, useState } from 'react'

import type { CalibrationPoint } from '../lib/calibration-point'
import type { GpsFix } from '../lib/gps-math'

export function useCalibrationPoints() {
  const [points, setPoints] = useState<CalibrationPoint[]>([])

  const addPoint = useCallback((mapPoint: { x: number; y: number }, fix: GpsFix) => {
    setPoints((current) => [
      ...current,
      {
        x: mapPoint.x,
        y: mapPoint.y,
        latitude: fix.latitude,
        longitude: fix.longitude,
        altitude: fix.altitude,
      },
    ])
  }, [])

  const removeAt = useCallback((index: number) => {
    setPoints((current) => current.filter((_, itemIndex) => itemIndex !== index))
  }, [])

  const undo = useCallback(() => {
    setPoints((current) => current.slice(0, -1))
  }, [])

  const clear = useCallback(() => {
    setPoints([])
  }, [])

  return { points, addPoint, removeAt, undo, clear }
}
