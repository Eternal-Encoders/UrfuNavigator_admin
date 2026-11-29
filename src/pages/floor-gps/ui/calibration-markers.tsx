import { Circle, Group, Text } from 'react-konva'

import type { CalibrationPoint } from '../lib/calibration-point'

interface CalibrationMarkersProps {
  points: CalibrationPoint[]
  onSelect?: (index: number) => void
}

export function CalibrationMarkers({ points, onSelect }: CalibrationMarkersProps) {
  return (
    <Group>
      {points.map((point, index) => (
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
          <Circle radius={10} stroke="#111827" strokeWidth={3} fill="#F8FAFC" />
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
      ))}
    </Group>
  )
}
