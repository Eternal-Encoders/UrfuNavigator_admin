import type { AuditDocument, GraphPointType } from '@/shared/api'

export interface ColorTheme {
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

export interface ColorSchema extends AuditDocument {
  accentColor: string
  whiteColorTheme?: ColorTheme | null
  darkColorTheme?: ColorTheme | null
}
