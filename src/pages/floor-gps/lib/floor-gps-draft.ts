import type { BuildingGps } from '@/entities/building'
import type { FloorGps, StabilForceGps } from '@/entities/floor'

export interface FloorGpsDraft {
  altitude: string
  linearX: { a: string; b1: string; b2: string }
  linearY: { a: string; b1: string; b2: string }
  forces: StabilForceGps[]
}

function linearToDraft(value: { a: number; b1: number; b2: number }) {
  return {
    a: String(value.a),
    b1: String(value.b1),
    b2: String(value.b2),
  }
}

export function emptyFloorGpsDraft(
  buildingGps: BuildingGps[] | null,
  floorId: string,
): FloorGpsDraft {
  const altitude =
    buildingGps?.find((entry) => entry.floorId === floorId)?.centreAltitude ?? 0

  return {
    altitude: String(altitude),
    linearX: { a: '0', b1: '0', b2: '0' },
    linearY: { a: '0', b1: '0', b2: '0' },
    forces: [],
  }
}

export function floorGpsToDraft(gps: FloorGps): FloorGpsDraft {
  return {
    altitude: String(gps.altitude),
    linearX: linearToDraft(gps.linear.x),
    linearY: linearToDraft(gps.linear.y),
    forces: gps.forces.map((force) => ({
      point: { ...force.point },
      force: { ...force.force },
    })),
  }
}

export function isFiniteNumberString(value: string): boolean {
  const trimmed = value.trim()
  return trimmed !== '' && Number.isFinite(Number(trimmed))
}

export function isFloorGpsDraftValid(draft: FloorGpsDraft): boolean {
  return (
    isFiniteNumberString(draft.altitude) &&
    isFiniteNumberString(draft.linearX.a) &&
    isFiniteNumberString(draft.linearX.b1) &&
    isFiniteNumberString(draft.linearX.b2) &&
    isFiniteNumberString(draft.linearY.a) &&
    isFiniteNumberString(draft.linearY.b1) &&
    isFiniteNumberString(draft.linearY.b2) &&
    draft.forces.every(
      (force) =>
        Number.isFinite(force.point.x) &&
        Number.isFinite(force.point.y) &&
        Number.isFinite(force.force.x) &&
        Number.isFinite(force.force.y),
    )
  )
}

export function draftToFloorGps(draft: FloorGpsDraft): FloorGps {
  return {
    altitude: Number(draft.altitude.trim()),
    linear: {
      x: {
        a: Number(draft.linearX.a.trim()),
        b1: Number(draft.linearX.b1.trim()),
        b2: Number(draft.linearX.b2.trim()),
      },
      y: {
        a: Number(draft.linearY.a.trim()),
        b1: Number(draft.linearY.b1.trim()),
        b2: Number(draft.linearY.b2.trim()),
      },
    },
    forces: draft.forces.map((force) => ({
      point: { x: force.point.x, y: force.point.y },
      force: { x: force.force.x, y: force.force.y },
    })),
  }
}

export function sameFloorGps(
  left: FloorGps | null | undefined,
  right: FloorGps | null | undefined,
): boolean {
  return JSON.stringify(left ?? null) === JSON.stringify(right ?? null)
}
