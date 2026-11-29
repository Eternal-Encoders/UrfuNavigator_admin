import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'

function localId() {
  return `local-${crypto.randomUUID()}`
}

function emptyAudit(displayableName: string) {
  return {
    id: localId(),
    displayableName,
    createdAt: '',
    updatedAt: '',
    author: '',
    lastUpdatedBy: '',
  }
}

function emptyWeek(): GraphPoint['time'] {
  const day = { start: 0, end: 0, isDayOff: false }
  return {
    monday: { ...day },
    tuesday: { ...day },
    wednesday: { ...day },
    thursday: { ...day },
    friday: { ...day },
    saturday: { ...day },
    sunday: { ...day },
  }
}

function centeredRect(floorWidth: number, floorHeight: number, size = 100) {
  const width = Math.min(size, Math.max(1, floorWidth || size))
  const height = Math.min(size, Math.max(1, floorHeight || size))
  return {
    type: 'rectangle' as const,
    x: Math.max(0, (floorWidth - width) / 2),
    y: Math.max(0, (floorHeight - height) / 2),
    width,
    height,
  }
}

function floorCenter(floorWidth: number, floorHeight: number) {
  return {
    x: Math.max(0, floorWidth / 2),
    y: Math.max(0, floorHeight / 2),
  }
}

export function createDraftRoom(floorWidth: number, floorHeight: number): Room {
  return {
    ...emptyAudit('New room'),
    shape: centeredRect(floorWidth, floorHeight),
    pointId: null,
    type: null,
    children: [],
    colorSchema: null,
    isBorder: true,
    isFill: true,
  }
}

export function createDraftService(floorWidth: number, floorHeight: number): Service {
  const center = floorCenter(floorWidth, floorHeight)
  return {
    ...emptyAudit('New service'),
    shape: { type: 'point', x: center.x, y: center.y },
    colorSchema: null,
    isBorder: true,
    isFill: true,
  }
}

export function createDraftGraphPoint(
  buildingId: string,
  floorId: string,
  floorWidth: number,
  floorHeight: number,
): GraphPoint {
  const center = floorCenter(floorWidth, floorHeight)
  return {
    ...emptyAudit('New point'),
    buildingId,
    floorId,
    x: center.x,
    y: center.y,
    links: [],
    types: [],
    names: [],
    time: emptyWeek(),
    description: '',
    info: '',
    isPassFree: false,
  }
}
