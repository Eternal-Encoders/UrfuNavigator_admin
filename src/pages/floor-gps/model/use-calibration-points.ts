import { useCallback, useEffect, useState } from 'react'

import type { CalibrationPoint } from '../lib/calibration-point'
import type { GpsFix } from '../lib/gps-math'

function storageKey(floorId: string) {
  return `urfu-floor-gps-calibration:${floorId}`
}

function readStoredPoints(floorId: string): CalibrationPoint[] {
  if (!floorId || typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(storageKey(floorId))
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) {
      return []
    }
    return parsed.filter((item): item is CalibrationPoint => {
      if (!item || typeof item !== 'object') {
        return false
      }
      const point = item as Partial<CalibrationPoint>
      return (
        typeof point.x === 'number' &&
        typeof point.y === 'number' &&
        typeof point.latitude === 'number' &&
        typeof point.longitude === 'number' &&
        (point.altitude === null || typeof point.altitude === 'number')
      )
    })
  } catch {
    return []
  }
}

export function useCalibrationPoints(floorId: string) {
  const [points, setPoints] = useState<CalibrationPoint[]>(() => readStoredPoints(floorId))
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  useEffect(() => {
    setPoints(readStoredPoints(floorId))
    setSelectedIndex(null)
  }, [floorId])

  useEffect(() => {
    if (!floorId) {
      return
    }

    try {
      if (points.length === 0) {
        window.localStorage.removeItem(storageKey(floorId))
      } else {
        window.localStorage.setItem(storageKey(floorId), JSON.stringify(points))
      }
    } catch {
      // Ignore quota / private-mode failures.
    }
  }, [floorId, points])

  useEffect(() => {
    if (points.length === 0) {
      return
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
      event.returnValue = ''
    }

    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [points.length])

  const addPoint = useCallback((mapPoint: { x: number; y: number }, fix: GpsFix) => {
    setPoints((current) => [
      ...current,
      {
        x: mapPoint.x,
        y: mapPoint.y,
        latitude: fix.latitude,
        longitude: fix.longitude,
        altitude: fix.altitude,
        accuracy: fix.accuracy ?? null,
      },
    ])
    setSelectedIndex(null)
  }, [])

  const removeAt = useCallback((index: number) => {
    setPoints((current) => current.filter((_, itemIndex) => itemIndex !== index))
    setSelectedIndex((current) => {
      if (current == null) {
        return null
      }
      if (current === index) {
        return null
      }
      return current > index ? current - 1 : current
    })
  }, [])

  const undo = useCallback(() => {
    setPoints((current) => current.slice(0, -1))
    setSelectedIndex(null)
  }, [])

  const clear = useCallback(() => {
    setPoints([])
    setSelectedIndex(null)
  }, [])

  return {
    points,
    selectedIndex,
    setSelectedIndex,
    addPoint,
    removeAt,
    undo,
    clear,
  }
}
