import type { GraphPoint } from '@/entities/graph-point'

function withLink(links: string[], peerId: string): string[] {
  return links.includes(peerId) ? links : [...links, peerId]
}

function withoutLink(links: string[], peerId: string): string[] {
  return links.filter((link) => link !== peerId)
}

function replacePoint(
  graph: GraphPoint[],
  id: string,
  updater: (point: GraphPoint) => GraphPoint,
): GraphPoint[] {
  return graph.map((point) => (point.id === id ? updater(point) : point))
}

/** BFS shortest path of point ids from `fromId` to `toId`. Empty if unreachable. */
export function shortestPath(
  graph: GraphPoint[],
  fromId: string,
  toId: string,
): GraphPoint[] {
  const byId = new Map(graph.map((point) => [point.id, point]))
  const start = byId.get(fromId)
  const end = byId.get(toId)
  if (!start || !end) {
    return []
  }

  if (fromId === toId) {
    return [start]
  }

  const queue: string[] = [fromId]
  const visited = new Set<string>([fromId])
  const parent = new Map<string, string>()

  while (queue.length > 0) {
    const currentId = queue.shift()
    if (!currentId) {
      break
    }

    const current = byId.get(currentId)
    if (!current) {
      continue
    }

    for (const linkedId of current.links) {
      if (visited.has(linkedId) || !byId.has(linkedId)) {
        continue
      }

      visited.add(linkedId)
      parent.set(linkedId, currentId)
      if (linkedId === toId) {
        const pathIds = [linkedId]
        let walk: string | undefined = currentId
        while (walk) {
          pathIds.unshift(walk)
          walk = parent.get(walk)
        }
        return pathIds
          .map((id) => byId.get(id))
          .filter((point): point is GraphPoint => Boolean(point))
      }

      queue.push(linkedId)
    }
  }

  return []
}

/**
 * Align every point on the shortest path between `fromId` and `toId`
 * to the axis with the smaller average step delta, snapping to `toId`'s coordinate.
 */
export function alignPathPoints(
  graph: GraphPoint[],
  fromId: string,
  toId: string,
): GraphPoint[] {
  const path = shortestPath(graph, fromId, toId)
  if (path.length < 2) {
    return graph
  }

  const target = path[path.length - 1]
  let deltaX = 0
  let deltaY = 0
  for (let i = 1; i < path.length; i += 1) {
    deltaX += Math.abs(path[i].x - path[i - 1].x)
    deltaY += Math.abs(path[i].y - path[i - 1].y)
  }
  deltaX /= path.length
  deltaY /= path.length

  const pathIds = new Set(path.map((point) => point.id))
  const snapX = deltaX <= deltaY

  return graph.map((point) => {
    if (!pathIds.has(point.id)) {
      return point
    }

    return snapX
      ? { ...point, x: target.x }
      : { ...point, y: target.y }
  })
}

export function setLink(
  graph: GraphPoint[],
  aId: string,
  bId: string,
): GraphPoint[] {
  if (aId === bId) {
    return graph
  }

  const a = graph.find((point) => point.id === aId)
  const b = graph.find((point) => point.id === bId)
  if (!a || !b) {
    return graph
  }

  return replacePoint(
    replacePoint(graph, aId, (point) => ({
      ...point,
      links: withLink(point.links, bId),
    })),
    bId,
    (point) => ({
      ...point,
      links: withLink(point.links, aId),
    }),
  )
}

export function removeLink(
  graph: GraphPoint[],
  aId: string,
  bId: string,
): GraphPoint[] {
  if (aId === bId) {
    return graph
  }

  return replacePoint(
    replacePoint(graph, aId, (point) => ({
      ...point,
      links: withoutLink(point.links, bId),
    })),
    bId,
    (point) => ({
      ...point,
      links: withoutLink(point.links, aId),
    }),
  )
}

/** Add a bidirectional link if missing; remove it if present. */
export function toggleLink(
  graph: GraphPoint[],
  aId: string,
  bId: string,
): GraphPoint[] {
  if (aId === bId) {
    return graph
  }

  const a = graph.find((point) => point.id === aId)
  if (!a) {
    return graph
  }

  return a.links.includes(bId)
    ? removeLink(graph, aId, bId)
    : setLink(graph, aId, bId)
}

export function addLinkToPoint(point: GraphPoint, peerId: string): GraphPoint {
  if (point.id === peerId) {
    return point
  }

  return { ...point, links: withLink(point.links, peerId) }
}

export function removeLinkFromPoint(point: GraphPoint, peerId: string): GraphPoint {
  return { ...point, links: withoutLink(point.links, peerId) }
}
