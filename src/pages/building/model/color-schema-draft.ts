import type { BuildingColorSchemaInput } from '@/entities/building'
import type { ColorSchema, ColorTheme } from '@/entities/color-schema'
import type { GraphPointType } from '@/shared/api'

export interface ColorThemeDraft {
  buildingBorder: string
  buildingFill: string
  buildingBackground: string
  roomBorder: string
  roomFill: string
  roomText: string
  roomTypeBorder: Partial<Record<GraphPointType, string>>
  roomTypeFill: Partial<Record<GraphPointType, string>>
  roomTypeText: Partial<Record<GraphPointType, string>>
}

export interface ColorSchemaDraft {
  displayableName: string
  accentColor: string
  whiteColorTheme: ColorThemeDraft
  darkColorTheme: ColorThemeDraft
}

const scalarKeys = [
  'buildingBorder',
  'buildingFill',
  'buildingBackground',
  'roomBorder',
  'roomFill',
  'roomText',
] as const

function emptyTheme(): ColorThemeDraft {
  return {
    buildingBorder: '',
    buildingFill: '',
    buildingBackground: '',
    roomBorder: '',
    roomFill: '',
    roomText: '',
    roomTypeBorder: {},
    roomTypeFill: {},
    roomTypeText: {},
  }
}

export function emptyColorSchemaDraft(): ColorSchemaDraft {
  return {
    displayableName: '',
    accentColor: '',
    whiteColorTheme: emptyTheme(),
    darkColorTheme: emptyTheme(),
  }
}

function themeToDraft(theme: ColorTheme | null | undefined): ColorThemeDraft {
  return {
    buildingBorder: theme?.buildingBorder ?? '',
    buildingFill: theme?.buildingFill ?? '',
    buildingBackground: theme?.buildingBackground ?? '',
    roomBorder: theme?.roomBorder ?? '',
    roomFill: theme?.roomFill ?? '',
    roomText: theme?.roomText ?? '',
    roomTypeBorder: { ...theme?.roomTypeBorder },
    roomTypeFill: { ...theme?.roomTypeFill },
    roomTypeText: { ...theme?.roomTypeText },
  }
}

export function colorSchemaToDraft(schema: ColorSchema): ColorSchemaDraft {
  return {
    displayableName: schema.displayableName,
    accentColor: schema.accentColor,
    whiteColorTheme: themeToDraft(schema.whiteColorTheme),
    darkColorTheme: themeToDraft(schema.darkColorTheme),
  }
}

function definedColor(value: string): string | undefined {
  const trimmed = value.trim()
  return trimmed ? trimmed : undefined
}

function compactColorMap(
  colors: Partial<Record<GraphPointType, string>>,
): Partial<Record<GraphPointType, string>> | undefined {
  const next: Partial<Record<GraphPointType, string>> = {}

  for (const [type, value] of Object.entries(colors) as [GraphPointType, string | undefined][]) {
    const color = value?.trim()
    if (color) {
      next[type] = color
    }
  }

  return Object.keys(next).length > 0 ? next : undefined
}

export function compactTheme(draft: ColorThemeDraft): ColorTheme | null {
  const theme: ColorTheme = {
    buildingBorder: definedColor(draft.buildingBorder),
    buildingFill: definedColor(draft.buildingFill),
    buildingBackground: definedColor(draft.buildingBackground),
    roomBorder: definedColor(draft.roomBorder),
    roomFill: definedColor(draft.roomFill),
    roomText: definedColor(draft.roomText),
    roomTypeBorder: compactColorMap(draft.roomTypeBorder),
    roomTypeFill: compactColorMap(draft.roomTypeFill),
    roomTypeText: compactColorMap(draft.roomTypeText),
  }

  const hasColor = scalarKeys.some((key) => Boolean(theme[key]))
  const hasTypeColor = Boolean(
    theme.roomTypeBorder || theme.roomTypeFill || theme.roomTypeText,
  )

  return hasColor || hasTypeColor ? theme : null
}

export function toColorSchemaCreateBody(draft: ColorSchemaDraft): BuildingColorSchemaInput {
  return {
    displayableName: draft.displayableName.trim(),
    accentColor: draft.accentColor.trim(),
    whiteColorTheme: compactTheme(draft.whiteColorTheme),
    darkColorTheme: compactTheme(draft.darkColorTheme),
  }
}

export function toColorSchemaUpdate(
  original: ColorSchema,
  draft: ColorSchemaDraft,
): ColorSchema {
  return {
    id: original.id,
    displayableName: draft.displayableName.trim(),
    createdAt: original.createdAt,
    updatedAt: original.updatedAt,
    author: original.author,
    lastUpdatedBy: original.lastUpdatedBy,
    accentColor: draft.accentColor.trim(),
    whiteColorTheme: compactTheme(draft.whiteColorTheme),
    darkColorTheme: compactTheme(draft.darkColorTheme),
  }
}
