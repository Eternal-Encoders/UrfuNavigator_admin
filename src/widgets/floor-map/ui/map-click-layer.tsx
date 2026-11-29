import { useRef } from 'react'
import type { KonvaEventObject } from 'konva/lib/Node'
import { Rect } from 'react-konva'

interface MapClickLayerProps {
  width: number
  height: number
  enabled?: boolean
  onMapClick: (point: { x: number; y: number }) => void
}

export function MapClickLayer({
  width,
  height,
  enabled = true,
  onMapClick,
}: MapClickLayerProps) {
  const pointerDown = useRef<{ x: number; y: number } | null>(null)

  if (!enabled || width <= 0 || height <= 0) {
    return null
  }

  function rememberPointer(event: KonvaEventObject<MouseEvent | TouchEvent>) {
    const pointer = event.target.getStage()?.getPointerPosition()
    pointerDown.current = pointer ? { x: pointer.x, y: pointer.y } : null
  }

  function handleClick(event: KonvaEventObject<MouseEvent | TouchEvent>) {
    const stage = event.target.getStage()
    const pointer = stage?.getPointerPosition()
    const origin = pointerDown.current
    pointerDown.current = null

    if (!stage || !pointer) {
      return
    }

    if (origin) {
      const dx = pointer.x - origin.x
      const dy = pointer.y - origin.y
      // ~10px movement counts as a pan, not a tap (finger jitter on phones).
      if (dx * dx + dy * dy > 100) {
        return
      }
    }

    const local = stage.getAbsoluteTransform().copy().invert().point(pointer)
    onMapClick({
      x: Math.min(Math.max(local.x, 0), width),
      y: Math.min(Math.max(local.y, 0), height),
    })
  }

  return (
    <Rect
      x={0}
      y={0}
      width={width}
      height={height}
      fill="transparent"
      onMouseDown={rememberPointer}
      onTouchStart={rememberPointer}
      onClick={handleClick}
      onTap={handleClick}
    />
  )
}
