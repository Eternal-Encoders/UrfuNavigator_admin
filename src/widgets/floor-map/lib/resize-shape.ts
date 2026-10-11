import type { IPolyShape, IRectangleShape } from '@/shared/api'

export type RectangleHandle = 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'

const minimumSize = 1

function resizeAxis(
  start: number,
  size: number,
  nextEdge: number,
  moveStart: boolean,
): { start: number; size: number } {
  if (!moveStart) {
    return { start, size: Math.max(minimumSize, nextEdge - start) }
  }

  const end = start + size
  const nextSize = Math.max(minimumSize, end - nextEdge)
  return { start: end - nextSize, size: nextSize }
}

export function resizeRectangle(
  shape: IRectangleShape,
  handle: RectangleHandle,
  x: number,
  y: number,
): IRectangleShape {
  const movesLeft = handle === 'nw' || handle === 'w' || handle === 'sw'
  const movesRight = handle === 'ne' || handle === 'e' || handle === 'se'
  const movesTop = handle === 'nw' || handle === 'n' || handle === 'ne'
  const movesBottom = handle === 'sw' || handle === 's' || handle === 'se'

  let nextX = shape.x
  let nextY = shape.y
  let width = shape.width
  let height = shape.height

  if (movesLeft || movesRight) {
    const horizontal = resizeAxis(shape.x, shape.width, x, movesLeft)
    nextX = horizontal.start
    width = horizontal.size
  }

  if (movesTop || movesBottom) {
    const vertical = resizeAxis(shape.y, shape.height, y, movesTop)
    nextY = vertical.start
    height = vertical.size
  }

  return { ...shape, x: nextX, y: nextY, width, height }
}

export function movePolyVertex(
  shape: IPolyShape,
  index: number,
  floorX: number,
  floorY: number,
): IPolyShape {
  return {
    ...shape,
    points: shape.points.map((point, pointIndex) =>
      pointIndex === index
        ? { x: floorX - shape.x, y: floorY - shape.y }
        : point,
    ),
  }
}
