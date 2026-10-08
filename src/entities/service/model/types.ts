import type { AuditDocument, IShape } from '@/shared/api'

export interface Service extends AuditDocument {
  shape: IShape
  colorSchema: string | null
  isBorder: boolean
  isFill: boolean
}
