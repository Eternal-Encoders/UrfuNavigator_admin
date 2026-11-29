import { useEffect, useRef, useState } from 'react'
import type { KonvaEventObject } from 'konva/lib/Node'
import type { Image as KonvaImageShape } from 'konva/lib/shapes/Image'
import type { Transformer as TransformerShape } from 'konva/lib/shapes/Transformer'
import { Image as KonvaImage, Rect, Transformer } from 'react-konva'

interface FloorBackgroundHelperProps {
  imageUrl: string
  x: number
  y: number
  width: number
  height: number
  opacity: number
  rotation: number
  onChange: (next: {
    x: number
    y: number
    width: number
    height: number
    rotation: number
  }) => void
}

function stopStageDrag(event: KonvaEventObject<MouseEvent | TouchEvent>) {
  event.cancelBubble = true
}

export function FloorBackgroundHelper({
  imageUrl,
  x,
  y,
  width,
  height,
  opacity,
  rotation,
  onChange,
}: FloorBackgroundHelperProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const imageRef = useRef<KonvaImageShape | null>(null)
  const transformerRef = useRef<TransformerShape | null>(null)
  const offsetX = width / 2
  const offsetY = height / 2
  const centerX = x + offsetX
  const centerY = y + offsetY

  useEffect(() => {
    const element = new window.Image()
    element.src = imageUrl
    element.onload = () => {
      setImage(element)
    }
    element.onerror = () => {
      setImage(null)
    }
  }, [imageUrl])

  useEffect(() => {
    const node = imageRef.current
    const transformer = transformerRef.current
    if (!node || !transformer) {
      return
    }

    transformer.nodes([node])
    transformer.getLayer()?.batchDraw()
  }, [image])

  if (!image) {
    return null
  }

  return (
    <>
      <KonvaImage
        ref={imageRef}
        image={image}
        x={centerX}
        y={centerY}
        offsetX={offsetX}
        offsetY={offsetY}
        width={width}
        height={height}
        opacity={opacity}
        rotation={rotation}
        draggable
        onMouseDown={stopStageDrag}
        onTouchStart={stopStageDrag}
        onClick={stopStageDrag}
        onTap={stopStageDrag}
        onDragEnd={(event) => {
          const nextWidth = width
          const nextHeight = height
          onChange({
            x: event.target.x() - nextWidth / 2,
            y: event.target.y() - nextHeight / 2,
            width: nextWidth,
            height: nextHeight,
            rotation,
          })
        }}
        onTransformEnd={() => {
          const node = imageRef.current
          if (!node) {
            return
          }

          const nextWidth = Math.max(1, node.width() * node.scaleX())
          const nextHeight = Math.max(1, node.height() * node.scaleY())
          const nextRotation = node.rotation()
          const nextX = node.x() - nextWidth / 2
          const nextY = node.y() - nextHeight / 2
          node.scaleX(1)
          node.scaleY(1)
          onChange({
            x: nextX,
            y: nextY,
            width: nextWidth,
            height: nextHeight,
            rotation: nextRotation,
          })
        }}
      />
      <Transformer
        ref={transformerRef}
        rotateEnabled
        keepRatio={false}
        ignoreStroke
        borderStroke="#2F6FED"
        anchorStroke="#2F6FED"
        anchorFill="#ffffff"
        anchorCornerRadius={4}
        boundBoxFunc={(_, next) => {
          if (next.width < 1 || next.height < 1) {
            return { ...next, width: Math.max(1, next.width), height: Math.max(1, next.height) }
          }
          return next
        }}
      />
      <Rect
        x={centerX}
        y={centerY}
        offsetX={offsetX}
        offsetY={offsetY}
        width={width}
        height={height}
        rotation={rotation}
        stroke="#2F6FED"
        dash={[8, 8]}
        listening={false}
      />
    </>
  )
}
