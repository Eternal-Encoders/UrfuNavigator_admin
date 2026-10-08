import type { AuditDocument } from '@/shared/api'

export interface BuildingGps {
  centreAltitude: number
  floorId: string
}

export interface Building extends AuditDocument {
  floors: string[]
  url: string
  latitude: number
  longitude: number
  icon: string
  colorSchemes: string[]
  gps: BuildingGps[] | null
}
