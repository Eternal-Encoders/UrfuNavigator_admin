import type { AuditDocument, GraphPointType } from '@/shared/api'

export interface Translation {
  language: string
  value: string
}

export interface PointName {
  name: string
  translations: Translation[]
}

export interface WeekTime {
  start: number
  end: number
  isDayOff: boolean
}

export interface Week {
  monday: WeekTime
  tuesday: WeekTime
  wednesday: WeekTime
  thursday: WeekTime
  friday: WeekTime
  saturday: WeekTime
  sunday: WeekTime
}

export interface GraphPoint extends AuditDocument {
  buildingId: string
  floorId: string
  x: number
  y: number
  links: string[]
  types: GraphPointType[]
  names: PointName[]
  time: Week
  description: string
  info: string
  isPassFree: boolean
}
