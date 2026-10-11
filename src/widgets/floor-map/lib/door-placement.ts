import { doorWalls } from '@eternal-encoders/konva-floor-plan'

import type { IDoorShape, IShape } from '@/shared/api'

export interface DoorHandleTarget {
  door: IDoorShape
  parentShape: IShape
  location: 'children' | 'shape'
  path: number[]
}

interface WallAxis {
  horizontal: boolean
  start: number
  end: number
  cross: number
}

const minimumLength = 1

function wallAxis(parent: IShape, wallId: number): WallAxis | null {
  const wall = doorWalls(parent)[wallId]
  if (!wall) {
    return null
  }

  const horizontal = Math.abs(wall.x2 - wall.x1) >= Math.abs(wall.y2 - wall.y1)
  if (horizontal) {
    return {
      horizontal: true,
      start: Math.min(wall.x1, wall.x2),
      end: Math.max(wall.x1, wall.x2),
      cross: wall.y1,
    }
  }

  return {
    horizontal: false,
    start: Math.min(wall.y1, wall.y2),
    end: Math.max(wall.y1, wall.y2),
    cross: wall.x1,
  }
}

export function clampDoor(door: IDoorShape, parent?: IShape): IDoorShape {
  if (!parent) {
    return door
  }

  const axis = wallAxis(parent, door.wallId)
  if (!axis) {
    return door
  }

  const span = Math.max(axis.end - axis.start, minimumLength)
  const length = Math.min(Math.max(door.length, minimumLength), span)
  const offset = Math.min(Math.max(door.offset, axis.start), axis.end - length)
  return { ...door, length, offset }
}

export function doorCenter(
  door: IDoorShape,
  parent: IShape,
): { x: number; y: number } | null {
  const axis = wallAxis(parent, door.wallId)
  if (!axis) {
    return null
  }

  const clamped = clampDoor(door, parent)
  const center = clamped.offset + clamped.length / 2
  if (axis.horizontal) {
    return { x: center, y: axis.cross }
  }

  return { x: axis.cross, y: center }
}

export function clampDoorCenter(
  door: IDoorShape,
  parent: IShape,
  x: number,
  y: number,
): { x: number; y: number } {
  const axis = wallAxis(parent, door.wallId)
  if (!axis) {
    return { x, y }
  }

  const clamped = clampDoor(door, parent)
  const half = clamped.length / 2
  const along = axis.horizontal ? x : y
  const limited = Math.min(Math.max(along, axis.start + half), axis.end - half)
  if (axis.horizontal) {
    return { x: limited, y: axis.cross }
  }

  return { x: axis.cross, y: limited }
}

export function offsetFromCenter(
  door: IDoorShape,
  parent: IShape,
  floorX: number,
  floorY: number,
): IDoorShape {
  const axis = wallAxis(parent, door.wallId)
  if (!axis) {
    return door
  }

  const along = axis.horizontal ? floorX : floorY
  return clampDoor({ ...door, offset: along - door.length / 2 }, parent)
}

export function replaceShapeAtPath(
  shapes: IShape[],
  path: number[],
  next: IShape,
): IShape[] {
  const [index, ...rest] = path
  if (index == null) {
    return shapes
  }

  return shapes.map((shape, shapeIndex) => {
    if (shapeIndex !== index) {
      return shape
    }

    if (rest.length === 0) {
      return next
    }

    if (shape.type !== 'container') {
      return shape
    }

    return { ...shape, children: replaceShapeAtPath(shape.children, rest, next) }
  })
}

function walkDoors(
  shapes: IShape[],
  parent: IShape,
  location: DoorHandleTarget['location'],
  prefix: number[],
  out: DoorHandleTarget[],
) {
  shapes.forEach((shape, index) => {
    const path = [...prefix, index]
    if (shape.type === 'door') {
      out.push({ door: shape, parentShape: parent, location, path })
    }

    if (shape.type === 'container') {
      walkDoors(shape.children, shape, location, path, out)
    }
  })
}

export function collectDoorHandles(
  shape: IShape,
  children: IShape[],
): DoorHandleTarget[] {
  const handles: DoorHandleTarget[] = []
  walkDoors(children, shape, 'children', [], handles)
  if (shape.type === 'container') {
    walkDoors(shape.children, shape, 'shape', [], handles)
  }

  return handles
}
