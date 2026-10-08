import type { IColorSchema, IColorTheme } from '@/shared/api'

import type { ColorSchema, ColorTheme } from '../model/types'

function definedColor(value: string | null | undefined): string | undefined {
  return value ? value : undefined
}

function toMapTheme(theme: ColorTheme | null | undefined): IColorTheme | undefined {
  if (!theme) {
    return undefined
  }

  return {
    buildingBorder: definedColor(theme.buildingBorder),
    buildingFill: definedColor(theme.buildingFill),
    buildingBackground: definedColor(theme.buildingBackground),
    roomBorder: definedColor(theme.roomBorder),
    roomFill: definedColor(theme.roomFill),
    roomText: definedColor(theme.roomText),
    roomTypeBorder: theme.roomTypeBorder,
    roomTypeFill: theme.roomTypeFill,
    roomTypeText: theme.roomTypeText,
  }
}

export function toMapColorSchema(schema: ColorSchema): IColorSchema {
  return {
    id: schema.id,
    displayableName: schema.displayableName,
    accentColor: schema.accentColor,
    whiteColorTheme: toMapTheme(schema.whiteColorTheme),
    darkColorTheme: toMapTheme(schema.darkColorTheme),
  }
}
