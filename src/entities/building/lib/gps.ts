import type { BuildingGps } from '../model/types'

export function buildingGpsWithAltitude(
  gps: BuildingGps[] | null,
  floorId: string,
  altitude: number,
): BuildingGps[] {
  const entries = gps ?? []
  if (!entries.some((entry) => entry.floorId === floorId)) {
    return [...entries, { floorId, centreAltitude: altitude }]
  }

  return entries.map((entry) =>
    entry.floorId === floorId ? { ...entry, centreAltitude: altitude } : entry,
  )
}

export function buildingGpsWithoutFloor(
  gps: BuildingGps[] | null,
  floorId: string,
): BuildingGps[] | null {
  const next = (gps ?? []).filter((entry) => entry.floorId !== floorId)
  return next.length > 0 ? next : null
}
