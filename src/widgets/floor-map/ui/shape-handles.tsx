import type { KonvaEventObject } from 'konva/lib/Node'
import { Circle, Group } from 'react-konva'

import type { FloorPlanEdit, IPolyShape, IRectangleShape } from '@/shared/api'

import {
  movePolyVertex,
  resizeRectangle,
  type RectangleHandle,
} from '../lib/resize-shape'

const handleRadius = 8
const rectangleHandles: RectangleHandle[] = [
  'nw',
  'n',
  'ne',
  'e',
  'se',
  's',
  'sw',
  'w',
]

interface EditableShape {
  kind: 'room' | 'service'
  id: string
  shape: IRectangleShape | IPolyShape
}

interface ShapeHandlesProps {
  target: EditableShape | null
  onGeometryChange: (edit: FloorPlanEdit) => void
}

function stopStageDrag(event: KonvaEventObject<MouseEvent | TouchEvent>) {
  event.cancelBubble = true
}

function rectangleHandlePosition(shape: IRectangleShape, handle: RectangleHandle) {
  const right = shape.x + shape.width
  const bottom = shape.y + shape.height
  const midX = shape.x + shape.width / 2
  const midY = shape.y + shape.height / 2

  switch (handle) {
    case 'nw':
      return { x: shape.x, y: shape.y }
    case 'n':
      return { x: midX, y: shape.y }
    case 'ne':
      return { x: right, y: shape.y }
    case 'e':
      return { x: right, y: midY }
    case 'se':
      return { x: right, y: bottom }
    case 's':
      return { x: midX, y: bottom }
    case 'sw':
      return { x: shape.x, y: bottom }
    case 'w':
      return { x: shape.x, y: midY }
  }
}

function HandleCircle({
  x,
  y,
  onDragEnd,
}: {
  x: number
  y: number
  onDragEnd: (event: KonvaEventObject<DragEvent>) => void
}) {
  return (
    <Circle
      x={x}
      y={y}
      radius={handleRadius}
      fill="#ffffff"
      stroke="#2F6FED"
      strokeWidth={3}
      draggable
      onMouseDown={stopStageDrag}
      onTouchStart={stopStageDrag}
      onDragEnd={onDragEnd}
    />
  )
}

export function ShapeHandles({ target, onGeometryChange }: ShapeHandlesProps) {
  if (!target) {
    return null
  }

  if (target.shape.type === 'rectangle') {
    const shape = target.shape
    return (
      <Group>
        {rectangleHandles.map((handle) => {
          const position = rectangleHandlePosition(shape, handle)
          return (
            <HandleCircle
              key={handle}
              x={position.x}
              y={position.y}
              onDragEnd={(event) => {
                onGeometryChange({
                  kind: target.kind,
                  id: target.id,
                  shape: resizeRectangle(
                    shape,
                    handle,
                    event.target.x(),
                    event.target.y(),
                  ),
                })
              }}
            />
          )
        })}
      </Group>
    )
  }

  const shape = target.shape
  return (
    <Group>
      {shape.points.map((point, index) => (
        <HandleCircle
          key={index}
          x={shape.x + point.x}
          y={shape.y + point.y}
          onDragEnd={(event) => {
            onGeometryChange({
              kind: target.kind,
              id: target.id,
              shape: movePolyVertex(shape, index, event.target.x(), event.target.y()),
            })
          }}
        />
      ))}
    </Group>
  )
}

export type { EditableShape }
