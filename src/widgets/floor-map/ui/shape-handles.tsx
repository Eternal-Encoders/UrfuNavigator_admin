import type { KonvaEventObject, Node } from 'konva/lib/Node'
import { Circle, Group } from 'react-konva'

import type { FloorPlanEdit, IPolyShape, IRectangleShape, IShape } from '@/shared/api'

import {
  clampDoorCenter,
  collectDoorHandles,
  doorCenter,
  offsetFromCenter,
  replaceShapeAtPath,
  type DoorHandleTarget,
} from '../lib/door-placement'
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

interface HandleTarget {
  kind: 'room' | 'service'
  id: string
  shape: IShape
  children: IShape[]
}

interface ShapeHandlesProps {
  target: HandleTarget | null
  onGeometryChange: (edit: FloorPlanEdit) => void
  onChildrenChange: (id: string, children: IShape[]) => void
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
  dragBoundFunc,
}: {
  x: number
  y: number
  onDragEnd: (event: KonvaEventObject<DragEvent>) => void
  dragBoundFunc?: (this: Node, pos: { x: number; y: number }) => { x: number; y: number }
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
      dragBoundFunc={dragBoundFunc}
      onMouseDown={stopStageDrag}
      onTouchStart={stopStageDrag}
      onDragEnd={onDragEnd}
    />
  )
}

function DoorHandle({
  doorTarget,
  onDragEnd,
}: {
  doorTarget: DoorHandleTarget
  onDragEnd: (x: number, y: number) => void
}) {
  const position = doorCenter(doorTarget.door, doorTarget.parentShape)
  if (!position) {
    return null
  }

  return (
    <HandleCircle
      x={position.x}
      y={position.y}
      dragBoundFunc={function (pos) {
        const parent = this.getParent()
        if (!parent) {
          return pos
        }

        const local = parent.getAbsoluteTransform().copy().invert().point(pos)
        const clamped = clampDoorCenter(
          doorTarget.door,
          doorTarget.parentShape,
          local.x,
          local.y,
        )
        return parent.getAbsoluteTransform().point(clamped)
      }}
      onDragEnd={(event) => onDragEnd(event.target.x(), event.target.y())}
    />
  )
}

export function ShapeHandles({
  target,
  onGeometryChange,
  onChildrenChange,
}: ShapeHandlesProps) {
  if (!target) {
    return null
  }

  const current = target
  const doors = collectDoorHandles(current.shape, current.children)

  function applyDoor(doorTarget: DoorHandleTarget, x: number, y: number) {
    const nextDoor = offsetFromCenter(doorTarget.door, doorTarget.parentShape, x, y)
    if (doorTarget.location === 'children') {
      onChildrenChange(
        current.id,
        replaceShapeAtPath(current.children, doorTarget.path, nextDoor),
      )
      return
    }

    if (current.shape.type !== 'container') {
      return
    }

    onGeometryChange({
      kind: current.kind,
      id: current.id,
      shape: {
        ...current.shape,
        children: replaceShapeAtPath(current.shape.children, doorTarget.path, nextDoor),
      },
    })
  }

  return (
    <Group>
      {target.shape.type === 'rectangle' &&
        rectangleHandles.map((handle) => {
          const shape = target.shape as IRectangleShape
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
                  shape: resizeRectangle(shape, handle, event.target.x(), event.target.y()),
                })
              }}
            />
          )
        })}
      {target.shape.type === 'poly' &&
        (target.shape as IPolyShape).points.map((point, index) => {
          const shape = target.shape as IPolyShape
          return (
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
          )
        })}
      {doors.map((doorTarget) => (
        <DoorHandle
          key={`${doorTarget.location}-${doorTarget.path.join('-')}`}
          doorTarget={doorTarget}
          onDragEnd={(x, y) => applyDoor(doorTarget, x, y)}
        />
      ))}
    </Group>
  )
}

export type { HandleTarget }
