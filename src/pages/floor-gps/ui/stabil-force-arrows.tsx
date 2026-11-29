import { Arrow, Circle, Group } from 'react-konva'

import type { StabilForceGps } from '@/entities/floor'

interface StabilForceArrowsProps {
  forces: StabilForceGps[]
  selectedIndex: number | null
  onSelect: (index: number) => void
}

export function StabilForceArrows({
  forces,
  selectedIndex,
  onSelect,
}: StabilForceArrowsProps) {
  return (
    <Group>
      {forces.map((force, index) => {
        const selected = selectedIndex === index
        const tipX = force.point.x + force.force.x
        const tipY = force.point.y + force.force.y
        const hasVector = force.force.x !== 0 || force.force.y !== 0

        return (
          <Group
            key={`${force.point.x}-${force.point.y}-${index}`}
            onClick={(event) => {
              event.cancelBubble = true
              onSelect(index)
            }}
            onTap={(event) => {
              event.cancelBubble = true
              onSelect(index)
            }}
          >
            {hasVector && (
              <Arrow
                points={[force.point.x, force.point.y, tipX, tipY]}
                pointerLength={12}
                pointerWidth={10}
                stroke={selected ? '#2563EB' : '#DC2626'}
                fill={selected ? '#2563EB' : '#DC2626'}
                strokeWidth={selected ? 4 : 3}
              />
            )}
            <Circle
              x={force.point.x}
              y={force.point.y}
              radius={selected ? 10 : 8}
              fill={selected ? '#2563EB' : '#FEE2E2'}
              stroke={selected ? '#1D4ED8' : '#DC2626'}
              strokeWidth={2}
            />
          </Group>
        )
      })}
    </Group>
  )
}
