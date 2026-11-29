import { useEffect, useRef, useState } from 'react'

export interface FloorBackgroundHelper {
  imageUrl: string | null
  x: number
  y: number
  width: number
  height: number
  opacity: number
  rotation: number
}

function likelyTiff(file: File) {
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return (
    name.endsWith('.tif') ||
    name.endsWith('.tiff') ||
    type === 'image/tiff' ||
    type === 'image/tif'
  )
}

function emptyBackground(): FloorBackgroundHelper {
  return {
    imageUrl: null,
    x: 0,
    y: 0,
    width: 0,
    height: 0,
    opacity: 0.5,
    rotation: 0,
  }
}

function clampOpacity(opacity: number) {
  if (!Number.isFinite(opacity)) {
    return 0.5
  }
  return Math.max(0, Math.min(1, opacity))
}

function clampSize(value: number) {
  if (!Number.isFinite(value)) {
    return 0
  }
  return Math.max(1, value)
}

function clampCoordinate(value: number) {
  if (!Number.isFinite(value)) {
    return 0
  }
  return value
}

function clampRotation(rotation: number) {
  if (!Number.isFinite(rotation)) {
    return 0
  }
  return rotation
}

export function useFloorBackgroundHelper(floorId: string | null) {
  const [background, setBackground] = useState<FloorBackgroundHelper>(() =>
    emptyBackground(),
  )
  const [error, setError] = useState<string | null>(null)
  const [trackedFloorId, setTrackedFloorId] = useState<string | null>(null)
  const imageUrlRef = useRef<string | null>(null)

  if (floorId && floorId !== trackedFloorId) {
    setTrackedFloorId(floorId)
    setBackground((current) => {
      if (current.imageUrl) {
        URL.revokeObjectURL(current.imageUrl)
      }
      imageUrlRef.current = null
      setError(null)
      return emptyBackground()
    })
  }

  useEffect(() => {
    return () => {
      if (imageUrlRef.current) {
        URL.revokeObjectURL(imageUrlRef.current)
      }
    }
  }, [])

  async function setFile(file: File, floorWidth: number, floorHeight: number) {
    if (likelyTiff(file)) {
      setError(
        'TIFF images are not supported by this browser. Convert to PNG or JPEG and try again.',
      )
      return
    }

    const imageUrl = URL.createObjectURL(file)
    const image = new window.Image()
    image.src = imageUrl

    try {
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('Failed to load image.'))
      })
    } catch {
      URL.revokeObjectURL(imageUrl)
      setError(
        'Failed to load image. Use PNG, JPEG, WEBP, or GIF.',
      )
      return
    }

    setBackground((current) => {
      if (current.imageUrl) {
        URL.revokeObjectURL(current.imageUrl)
      }

      const sourceWidth = image.naturalWidth || floorWidth || 100
      const sourceHeight = image.naturalHeight || floorHeight || 100
      const fitScale =
        floorWidth > 0 && floorHeight > 0
          ? Math.min(floorWidth / sourceWidth, floorHeight / sourceHeight, 1)
          : 1

      const next = {
        imageUrl,
        x: 0,
        y: 0,
        width: clampSize(sourceWidth * fitScale),
        height: clampSize(sourceHeight * fitScale),
        opacity: current.opacity,
        rotation: 0,
      }
      imageUrlRef.current = imageUrl
      return next
    })
    setError(null)
  }

  function patchBackground(patch: Partial<FloorBackgroundHelper>) {
    setBackground((current) => {
      if (!current.imageUrl) {
        return current
      }

      return {
        ...current,
        ...patch,
        x:
          patch.x == null
            ? current.x
            : clampCoordinate(patch.x),
        y:
          patch.y == null
            ? current.y
            : clampCoordinate(patch.y),
        width:
          patch.width == null
            ? current.width
            : clampSize(patch.width),
        height:
          patch.height == null
            ? current.height
            : clampSize(patch.height),
        opacity:
          patch.opacity == null
            ? current.opacity
            : clampOpacity(patch.opacity),
        rotation:
          patch.rotation == null
            ? current.rotation
            : clampRotation(patch.rotation),
      }
    })
  }

  function clearBackground() {
    setBackground((current) => {
      if (current.imageUrl) {
        URL.revokeObjectURL(current.imageUrl)
      }
      imageUrlRef.current = null
      return emptyBackground()
    })
    setError(null)
  }

  return {
    background,
    error,
    setFile,
    patchBackground,
    clearBackground,
  }
}
