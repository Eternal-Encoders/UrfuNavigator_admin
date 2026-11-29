import type { BuildingCreateBody } from '@/entities/building'

export interface BuildingCreateDraft {
  displayableName: string
  url: string
  latitude: string
  longitude: string
}

export function emptyBuildingCreateDraft(): BuildingCreateDraft {
  return {
    displayableName: '',
    url: '',
    latitude: '0',
    longitude: '0',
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

export function isBuildingCreateDraftValid(draft: BuildingCreateDraft): boolean {
  return (
    draft.displayableName.trim() !== '' &&
    inRange(draft.latitude, -90, 90) &&
    inRange(draft.longitude, -180, 180)
  )
}

export function toBuildingCreateBody(draft: BuildingCreateDraft): BuildingCreateBody {
  return {
    displayableName: draft.displayableName.trim(),
    floors: [],
    url: draft.url.trim(),
    latitude: Number(draft.latitude.trim()),
    longitude: Number(draft.longitude.trim()),
    icon: '',
    colorSchemes: [],
    gps: null,
  }
}
