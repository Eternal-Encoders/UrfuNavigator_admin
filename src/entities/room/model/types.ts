import type { AuditDocument, GraphPointType, IShape } from '@/shared/api'

export interface Room extends AuditDocument {
  shape: IShape
  pointId: string | null
  type: GraphPointType | null
  children: IShape[]
  colorSchema: string | null
  isBorder: boolean
  isFill: boolean
}
