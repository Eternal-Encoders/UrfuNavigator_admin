import { Circle, Group, Text } from 'react-konva'

import type { CalibrationPoint } from '../lib/calibration-point'

interface CalibrationMarkersProps {
  points: CalibrationPoint[]
  selectedIndex?: number | null
  onSelect?: (index: number) => void
}

/** Invisible hit radius in floor units — sized for ~44px at typical phone fit. */
const HIT_RADIUS = 28
const VISUAL_RADIUS = 10

export function CalibrationMarkers({
  points,
  selectedIndex = null,
  onSelect,
}: CalibrationMarkersProps) {
  return (
    <Group>
      {points.map((point, index) => {
        const selected = selectedIndex === index
        return (
          <Group
            key={`${point.x}-${point.y}-${index}`}
            x={point.x}
            y={point.y}
            onClick={(event) => {
              event.cancelBubble = true
              onSelect?.(index)
            }}
            onTap={(event) => {
              event.cancelBubble = true
              onSelect?.(index)
            }}
          >
            <Circle radius={HIT_RADIUS} fill="transparent" />
            <Circle
              radius={VISUAL_RADIUS}
              stroke={selected ? '#2563EB' : '#111827'}
              strokeWidth={selected ? 4 : 3}
              fill="#F8FAFC"
              listening={false}
            />
            <Text
              text={String(index + 1)}
              fontSize={12}
              fontStyle="bold"
              fill="#111827"
              offsetX={4}
              offsetY={6}
              listening={false}
            />
          </Group>
        )
      })}
    </Group>
  )
}
