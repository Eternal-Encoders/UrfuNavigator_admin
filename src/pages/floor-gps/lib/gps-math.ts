import type { FloorGps, StabilForceGps } from '@/entities/floor'

const EQUATORIAL_RADIUS = 6378160
const POLAR_RADIUS = 6356774
const INTERPOLATION_RATE = 0.8

export interface GpsFix {
  latitude: number
  longitude: number
  altitude: number | null
  accuracy?: number | null
}

interface EcefPoint {
  x: number
  y: number
  z: number
}

interface MapPoint {
  x: number
  y: number
}

function flattenSpherical(point: GpsFix): EcefPoint {
  const latRad = point.latitude * (Math.PI / 180)
  const longRad = point.longitude * (Math.PI / 180)
  const e2 =
    (EQUATORIAL_RADIUS ** 2 - POLAR_RADIUS ** 2) / EQUATORIAL_RADIUS ** 2
  const nB = EQUATORIAL_RADIUS / Math.sqrt(1 - e2 * Math.sin(latRad) ** 2)
  const altitude = point.altitude ?? 0

  return {
    x: (nB + altitude) * Math.cos(latRad) * Math.cos(longRad),
    y: (nB + altitude) * Math.cos(latRad) * Math.sin(longRad),
    z:
      ((POLAR_RADIUS ** 2 / EQUATORIAL_RADIUS ** 2) * nB + altitude) *
      Math.sin(latRad),
  }
}

function idw(points: MapPoint[], scalars: number[], query: MapPoint): number {
  if (points.length === 0) {
    return 0
  }

  let weightSum = 0
  let prediction = 0

  for (let index = 0; index < points.length; index += 1) {
    const dx = points[index]!.x - query.x
    const dy = points[index]!.y - query.y
    const weight = 1 / (Math.sqrt(dx * dx + dy * dy) + 1e-12) ** 2
    weightSum += weight
    prediction += weight * scalars[index]!
  }

  return weightSum > 0 ? prediction / weightSum : 0
}

function residualCorrection(forces: StabilForceGps[], linearPred: MapPoint): MapPoint {
  if (forces.length === 0) {
    return { x: 0, y: 0 }
  }

  const points = forces.map((force) => force.point)
  return {
    x: idw(
      points,
      forces.map((force) => force.force.x),
      linearPred,
    ),
    y: idw(
      points,
      forces.map((force) => force.force.y),
      linearPred,
    ),
  }
}

/** Project a GPS fix through stored FloorGps linear coeffs + StabilForce IDW. */
export function projectGpsToMap(gps: FloorGps, fix: GpsFix): MapPoint {
  const ecef = flattenSpherical(fix)
  const linearPred = {
    x: gps.linear.x.a + gps.linear.x.b1 * ecef.x + gps.linear.x.b2 * ecef.y,
    y: gps.linear.y.a + gps.linear.y.b1 * ecef.x + gps.linear.y.b2 * ecef.y,
  }
  const loss = residualCorrection(gps.forces, linearPred)

  return {
    x: linearPred.x + loss.x * INTERPOLATION_RATE,
    y: linearPred.y + loss.y * INTERPOLATION_RATE,
  }
}
