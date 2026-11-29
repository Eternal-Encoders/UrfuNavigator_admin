import {
  buildingGpsWithAltitude,
  type Building,
  type BuildingFloorCreateBody,
  type BuildingGps,
} from '@/entities/building'
import type { Floor } from '@/entities/floor'

const defaultFloorWidth = 1000
const defaultFloorHeight = 1000

export interface FloorEditDraft {
  displayableName: string
  elevation: string
  altitude: string | null
}

export function emptyFloorCreateDraft(elevationHint = 0): FloorEditDraft {
  return {
    displayableName: '',
    elevation: String(elevationHint),
    altitude: null,
  }
}

export function floorToEditDraft(floor: Floor): FloorEditDraft {
  return {
    displayableName: floor.displayableName,
    elevation: String(floor.elevation),
    altitude: floor.gps ? String(floor.gps.altitude) : null,
  }
}

export function isFloorDraftValid(draft: FloorEditDraft): boolean {
  return (
    draft.displayableName.trim() !== '' &&
    isFiniteDraftNumber(draft.elevation) &&
    (draft.altitude == null || isFiniteDraftNumber(draft.altitude))
  )
}

export function toFloorCreateBody(
  buildingId: string,
  draft: FloorEditDraft,
): BuildingFloorCreateBody {
  return {
    displayableName: draft.displayableName.trim(),
    buildingId,
    elevation: Number(draft.elevation.trim()),
    width: defaultFloorWidth,
    height: defaultFloorHeight,
    rooms: [],
    services: [],
    graph: [],
    gps: null,
  }
}

export function isFiniteDraftNumber(value: string): boolean {
  const trimmed = value.trim()
  return trimmed !== '' && Number.isFinite(Number(trimmed))
}

export function toFloorUpdate(floor: Floor, draft: FloorEditDraft): Floor {
  const elevation = Number(draft.elevation.trim())
  const altitude = draft.altitude?.trim()

  return {
    id: floor.id,
    displayableName: draft.displayableName.trim(),
    createdAt: floor.createdAt,
    updatedAt: floor.updatedAt,
    author: floor.author,
    lastUpdatedBy: floor.lastUpdatedBy,
    buildingId: floor.buildingId,
    elevation,
    width: floor.width,
    height: floor.height,
    rooms: floor.rooms,
    services: floor.services,
    graph: floor.graph,
    gps:
      floor.gps && altitude != null
        ? { ...floor.gps, altitude: Number(altitude) }
        : floor.gps,
  }
}

export function floorIdsByElevation(
  floorIds: string[],
  floors: Pick<Floor, 'id' | 'elevation'>[],
): string[] {
  const elevation = new Map(floors.map((floor) => [floor.id, floor.elevation]))
  const index = new Map(floorIds.map((id, position) => [id, position]))
  const sortedKnown = floorIds
    .filter((id) => elevation.has(id))
    .sort((left, right) => {
      const delta = elevation.get(left)! - elevation.get(right)!
      if (delta !== 0) {
        return delta
      }

      return index.get(left)! - index.get(right)!
    })

  let cursor = 0
  return floorIds.map((id) => (elevation.has(id) ? sortedKnown[cursor++]! : id))
}

function sameIds(left: string[], right: string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index])
}

function sameGps(left: BuildingGps[] | null, right: BuildingGps[] | null): boolean {
  const before = left ?? []
  const after = right ?? []
  return (
    before.length === after.length &&
    before.every(
      (entry, index) =>
        entry.floorId === after[index]?.floorId &&
        entry.centreAltitude === after[index]?.centreAltitude,
    )
  )
}

export function buildingAfterFloorEdit(
  building: Building,
  floors: Floor[],
  updated: Floor,
): Building | null {
  const previous = floors.find((floor) => floor.id === updated.id)
  const elevationChanged = previous != null && previous.elevation !== updated.elevation
  const altitudeChanged =
    previous?.gps != null &&
    updated.gps != null &&
    previous.gps.altitude !== updated.gps.altitude

  const nextFloors = floors.map((floor) => (floor.id === updated.id ? updated : floor))
  const floorIds = elevationChanged
    ? floorIdsByElevation(building.floors, nextFloors)
    : building.floors
  const gps =
    altitudeChanged && updated.gps
      ? buildingGpsWithAltitude(building.gps, updated.id, updated.gps.altitude)
      : building.gps

  if (sameIds(building.floors, floorIds) && sameGps(building.gps, gps)) {
    return null
  }

  return {
    ...building,
    floors: floorIds,
    gps,
  }
}
