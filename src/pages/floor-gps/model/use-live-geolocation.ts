import { useEffect, useState } from 'react'

import type { GpsFix } from '../lib/gps-math'

export type GeolocationStatus = 'idle' | 'watching' | 'denied' | 'unsupported' | 'error'

function initialStatus(): GeolocationStatus {
  return 'geolocation' in navigator ? 'watching' : 'unsupported'
}

export function useLiveGeolocation() {
  const [fix, setFix] = useState<GpsFix | null>(null)
  const [status, setStatus] = useState<GeolocationStatus>(initialStatus)
  const [error, setError] = useState<string | null>(() =>
    'geolocation' in navigator ? null : 'Geolocation is not supported in this browser.',
  )

  useEffect(() => {
    if (!('geolocation' in navigator)) {
      return
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        setFix({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          altitude: position.coords.altitude ?? 0,
        })
        setStatus('watching')
        setError(null)
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setStatus('denied')
          setError('Location permission denied.')
          return
        }

        setStatus('error')
        setError(geoError.message || 'Unable to read GPS position.')
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
      },
    )

    return () => navigator.geolocation.clearWatch(watchId)
  }, [])

  return { fix, status, error }
}
