import type { AuditDocument } from '@/shared/api'

export interface LinearGps {
  b1: number
  b2: number
  a: number
}

export interface StabilForceGps {
  point: {
    x: number
    y: number
  }
  force: {
    x: number
    y: number
  }
}

export interface FloorGps {
  altitude: number
  linear: {
    x: LinearGps
    y: LinearGps
  }
  forces: StabilForceGps[]
}

export interface Floor extends AuditDocument {
  buildingId: string
  elevation: number
  width: number
  height: number
  rooms: string[]
  services: string[]
  graph: string[]
  gps?: FloorGps | null
}
