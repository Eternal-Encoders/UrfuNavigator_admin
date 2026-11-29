import { useCallback, useEffect, useRef, useState } from 'react'

import type { GpsFix } from '../lib/gps-math'

export type GeolocationStatus =
  | 'idle'
  | 'requesting'
  | 'watching'
  | 'denied'
  | 'unsupported'
  | 'insecure'
  | 'error'

const WATCH_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  maximumAge: 0,
  timeout: 15_000,
}

function initialStatus(): GeolocationStatus {
  if (!('geolocation' in navigator)) {
    return 'unsupported'
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return 'insecure'
  }
  return 'idle'
}

function initialError(): string | null {
  if (!('geolocation' in navigator)) {
    return 'Geolocation is not supported in this browser.'
  }
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return 'Location requires HTTPS (or localhost). Open the app over a secure connection.'
  }
  return null
}

export function useLiveGeolocation(enabled: boolean) {
  const [fix, setFix] = useState<GpsFix | null>(null)
  const [status, setStatus] = useState<GeolocationStatus>(initialStatus)
  const [error, setError] = useState<string | null>(initialError)
  const watchIdRef = useRef<number | null>(null)
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  const stopWatch = useCallback(() => {
    if (watchIdRef.current != null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current)
      watchIdRef.current = null
    }
  }, [])

  const startWatch = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('unsupported')
      setError('Geolocation is not supported in this browser.')
      return
    }
    if (!window.isSecureContext) {
      setStatus('insecure')
      setError(
        'Location requires HTTPS (or localhost). Open the app over a secure connection.',
      )
      return
    }

    stopWatch()
    setStatus('requesting')
    setError(null)

    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        if (!enabledRef.current) {
          return
        }
        setFix({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude,
          accuracy: position.coords.accuracy,
        })
        setStatus('watching')
        setError(null)
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setStatus('denied')
          setError(
            'Location permission denied. Enable location for this site in browser settings, then retry.',
          )
          stopWatch()
          return
        }

        setStatus('error')
        setError(geoError.message || 'Unable to read GPS position.')
      },
      WATCH_OPTIONS,
    )
  }, [stopWatch])

  useEffect(() => {
    if (!enabled) {
      stopWatch()
      setStatus((current) =>
        current === 'watching' || current === 'requesting' ? 'idle' : current,
      )
    }

    return () => {
      stopWatch()
    }
  }, [enabled, stopWatch])

  return { fix, status, error, startWatch, stopWatch }
}
