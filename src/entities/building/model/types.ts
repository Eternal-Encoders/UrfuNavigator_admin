import type { AuditDocument, GraphPointType } from '@/shared/api'

export interface BuildingGps {
  centreAltitude: number
  floorId: string
}

export interface BuildingColorThemeInput {
  buildingBorder?: string | null
  buildingFill?: string | null
  buildingBackground?: string | null
  roomBorder?: string | null
  roomFill?: string | null
  roomText?: string | null
  roomTypeBorder?: Partial<Record<GraphPointType, string>>
  roomTypeFill?: Partial<Record<GraphPointType, string>>
  roomTypeText?: Partial<Record<GraphPointType, string>>
}

export interface BuildingColorSchemaInput {
  displayableName: string
  accentColor: string
  whiteColorTheme?: BuildingColorThemeInput | null
  darkColorTheme?: BuildingColorThemeInput | null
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

export type BuildingCreateBody = Omit<
  Building,
  'id' | 'createdAt' | 'updatedAt' | 'author' | 'lastUpdatedBy'
>

export interface BuildingFloorCreateBody {
  displayableName: string
  buildingId: string
  elevation: number
  width: number
  height: number
  rooms: string[]
  services: string[]
  graph: string[]
  gps?: {
    altitude: number
    linear: {
      x: { b1: number; b2: number; a: number }
      y: { b1: number; b2: number; a: number }
    }
    forces: {
      point: { x: number; y: number }
      force: { x: number; y: number }
    }[]
  } | null
}
