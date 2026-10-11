import type { IPolyShape, IRectangleShape } from '@/shared/api'

export function rectangleToPoly(shape: IRectangleShape): IPolyShape {
  return {
    type: 'poly',
    x: shape.x,
    y: shape.y,
    points: [
      { x: 0, y: 0 },
      { x: shape.width, y: 0 },
      { x: shape.width, y: shape.height },
      { x: 0, y: shape.height },
    ],
  }
}

export function polyToRectangle(shape: IPolyShape): IRectangleShape {
  const xs = shape.points.map((point) => point.x)
  const ys = shape.points.map((point) => point.y)
  const minX = xs.length > 0 ? Math.min(...xs) : 0
  const minY = ys.length > 0 ? Math.min(...ys) : 0
  const maxX = xs.length > 0 ? Math.max(...xs) : 0
  const maxY = ys.length > 0 ? Math.max(...ys) : 0

  return {
    type: 'rectangle',
    x: shape.x + minX,
    y: shape.y + minY,
    width: Math.max(maxX - minX, 1),
    height: Math.max(maxY - minY, 1),
  }
}

export function addPolyPoint(shape: IPolyShape): IPolyShape {
  const last = shape.points[shape.points.length - 1] ?? { x: 0, y: 0 }
  return {
    ...shape,
    points: [...shape.points, { x: last.x + 20, y: last.y + 20 }],
  }
}

export function removePolyPoint(shape: IPolyShape, index: number): IPolyShape {
  if (shape.points.length <= 3) {
    return shape
  }

  return {
    ...shape,
    points: shape.points.filter((_, pointIndex) => pointIndex !== index),
  }
}
