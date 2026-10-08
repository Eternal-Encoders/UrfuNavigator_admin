export type {
  AlignX,
  AlignY,
  FloorPlanEdit,
  FloorPlanEditor,
  FloorPlanGraphPoint,
  FloorPlanModel,
  FloorPlanPoint,
  FloorPlanSelection,
  IColorSchema,
  IColorTheme,
  IContainerShape,
  IDoorShape,
  IIconShape,
  IPointShape,
  IPolyShape,
  IRectangleShape,
  IRoom,
  IService,
  IShape,
  ITextShape,
  MapTheme,
} from '@eternal-encoders/konva-floor-plan'

export const graphPointTypes = {
  CorridorsType: 'corridor',
  AuditoriumType: 'auditorium',
  DinningType: 'dinning',
  ExitType: 'exit',
  StairType: 'stair',
  ToiletMType: 'toilet-m',
  ToiletWType: 'toilet-w',
  CafeType: 'cafe',
  VendingType: 'vending',
  CoworkingType: 'coworking',
  AtmType: 'atm',
  WardrobeType: 'wardrobe',
  PrintType: 'print',
  DeaneryType: 'deanery',
  StudentsType: 'students',
  OtherType: 'other',
} as const

export type GraphPointType = (typeof graphPointTypes)[keyof typeof graphPointTypes]

export interface AuditDocument {
  id: string
  displayableName: string
  createdAt: string
  updatedAt: string
  author: string
  lastUpdatedBy: string
}
