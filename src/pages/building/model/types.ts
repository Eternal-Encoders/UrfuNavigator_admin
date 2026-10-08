import type { ColorSchema } from '@/entities/color-schema'
import type { Floor } from '@/entities/floor'

export type OrderedFloor = Floor & { order: number }
export type OrderedColorSchema = ColorSchema & { order: number }
