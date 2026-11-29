import type { Building } from '@/entities/building'

export interface BuildingEditDraft {
  displayableName: string
  url: string
  latitude: string
  longitude: string
}

export function buildingToEditDraft(building: Building): BuildingEditDraft {
  return {
    displayableName: building.displayableName,
    url: building.url,
    latitude: String(building.latitude),
    longitude: String(building.longitude),
  }
}

function isFiniteDraftNumber(value: string): boolean {
  const trimmed = value.trim()
  return trimmed !== '' && Number.isFinite(Number(trimmed))
}

function inRange(value: string, min: number, max: number): boolean {
  if (!isFiniteDraftNumber(value)) {
    return false
  }

  const number = Number(value.trim())
  return number >= min && number <= max
}

export function isBuildingDraftValid(draft: BuildingEditDraft): boolean {
  return (
    draft.displayableName.trim() !== '' &&
    inRange(draft.latitude, -90, 90) &&
    inRange(draft.longitude, -180, 180)
  )
}

export function toBuildingUpdate(building: Building, draft: BuildingEditDraft): Building {
  return {
    ...building,
    displayableName: draft.displayableName.trim(),
    url: draft.url.trim(),
    latitude: Number(draft.latitude.trim()),
    longitude: Number(draft.longitude.trim()),
  }
}
