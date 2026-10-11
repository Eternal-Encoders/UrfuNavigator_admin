import type { IDoorShape, IIconShape, IShape, ITextShape } from '@/shared/api'
import { clampDoor } from '@/widgets/floor-map'

export function createChildShape(
  type: 'door' | 'text' | 'icon',
  parent: IShape,
): IDoorShape | ITextShape | IIconShape {
  if (type === 'door') {
    return clampDoor({ type: 'door', wallId: 0, length: 40, offset: 0 }, parent)
  }

  if (type === 'text') {
    return {
      type: 'text',
      x: 0,
      y: 0,
      text: 'Text',
      alignX: 'CENTER',
      alignY: 'CENTER',
    }
  }

  return { type: 'icon', x: 0, y: 0, width: 40, height: 40, icon: '' }
}
