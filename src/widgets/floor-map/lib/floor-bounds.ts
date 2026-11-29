import type { IShape } from '@/shared/api'

import type { FloorEditorDraft } from './apply-edit'

const minimumSize = 1
const graphPointRadius = 7

export type FloorEdge = 'e' | 's' | 'se'

interface Corner {
  maxX: number
  maxY: number
}

function grow(corner: Corner, x: number, y: number) {
  corner.maxX = Math.max(corner.maxX, x)
  corner.maxY = Math.max(corner.maxY, y)
}

function includeShape(corner: Corner, shape: IShape, originX: number, originY: number) {
  switch (shape.type) {
    case 'point':
    case 'text':
      grow(corner, originX + shape.x, originY + shape.y)
      return
    case 'rectangle':
    case 'icon':
      grow(corner, originX + shape.x, originY + shape.y)
      grow(
        corner,
        originX + shape.x + shape.width,
        originY + shape.y + shape.height,
      )
      return
    case 'poly':
      for (const point of shape.points) {
        grow(corner, originX + shape.x + point.x, originY + shape.y + point.y)
      }
      return
    case 'container':
      grow(corner, originX + shape.x, originY + shape.y)
      grow(
        corner,
        originX + shape.x + shape.width,
        originY + shape.y + shape.height,
      )
      for (const child of shape.children) {
        includeShape(corner, child, originX + shape.x, originY + shape.y)
      }
      return
    case 'door':
      return
  }
}

function shapeOrigin(shape: IShape) {
  return shape.type === 'door' ? { x: 0, y: 0 } : { x: shape.x, y: shape.y }
}

function includeObject(corner: Corner, shape: IShape, children: IShape[] = []) {
  includeShape(corner, shape, 0, 0)
  const origin = shapeOrigin(shape)
  for (const child of children) {
    includeShape(corner, child, origin.x, origin.y)
  }
}

function includeGraphPoint(corner: Corner, point: { x: number; y: number }) {
  grow(corner, point.x + graphPointRadius, point.y + graphPointRadius)
}

export function contentExtent(draft: Pick<FloorEditorDraft, 'rooms' | 'services' | 'graph'>): {
  width: number
  height: number
} {
  const corner: Corner = { maxX: 0, maxY: 0 }
  for (const room of draft.rooms) {
    includeObject(corner, room.shape, room.children)
  }
  for (const service of draft.services) {
    includeObject(corner, service.shape)
  }
  for (const point of draft.graph) {
    includeGraphPoint(corner, point)
  }

  return {
    width: Math.max(minimumSize, Math.ceil(corner.maxX)),
    height: Math.max(minimumSize, Math.ceil(corner.maxY)),
  }
}

function finiteAtLeast(value: number, minimum: number) {
  if (!Number.isFinite(value)) {
    return minimum
  }

  return Math.max(minimum, Math.round(value))
}

export function clampFloorSize(
  draft: FloorEditorDraft,
  width: number,
  height: number,
): { width: number; height: number } {
  const extent = contentExtent(draft)
  return {
    width: finiteAtLeast(width, extent.width),
    height: finiteAtLeast(height, extent.height),
  }
}

export function resizeFloorEdge(
  edge: FloorEdge,
  x: number,
  y: number,
  width: number,
  height: number,
  minWidth: number,
  minHeight: number,
): { width: number; height: number } {
  const nextWidth = finiteAtLeast(x, minWidth)
  const nextHeight = finiteAtLeast(y, minHeight)
  if (edge === 'e') {
    return { width: nextWidth, height }
  }
  if (edge === 's') {
    return { width, height: nextHeight }
  }

  return { width: nextWidth, height: nextHeight }
}
