import { useState } from 'react'
import type { KonvaEventObject, Node } from 'konva/lib/Node'
import { Circle, Group, Rect, Text } from 'react-konva'

import { designTokens } from '@/shared/lib'

import {
  resizeFloorEdge,
  type FloorEdge,
} from '../lib/floor-bounds'

const handleRadius = 10
const edges: FloorEdge[] = ['e', 's', 'se']

interface FloorBoundsProps {
  width: number
  height: number
  minWidth: number
  minHeight: number
  onSizeChange: (width: number, height: number) => void
}

function stopStageDrag(event: KonvaEventObject<MouseEvent | TouchEvent>) {
  event.cancelBubble = true
}

function toLocal(node: Node, position: { x: number; y: number }) {
  const parent = node.getParent()
  if (!parent) {
    return position
  }

  return parent.getAbsoluteTransform().copy().invert().point(position)
}

function toAbsolute(node: Node, position: { x: number; y: number }) {
  const parent = node.getParent()
  if (!parent) {
    return position
  }

  return parent.getAbsoluteTransform().point(position)
}

function screenScale(node: Node) {
  const scale = node.getStage()?.scaleX() ?? 1
  return scale > 0 ? 1 / scale : 1
}

function handlePosition(edge: FloorEdge, width: number, height: number) {
  if (edge === 'e') {
    return { x: width, y: height / 2 }
  }
  if (edge === 's') {
    return { x: width / 2, y: height }
  }

  return { x: width, y: height }
}

function cursorFor(edge: FloorEdge) {
  if (edge === 'e') {
    return 'ew-resize'
  }
  if (edge === 's') {
    return 'ns-resize'
  }

  return 'nwse-resize'
}

function setCursor(event: KonvaEventObject<MouseEvent>, cursor: string) {
  const container = event.target.getStage()?.container()
  if (container) {
    container.style.cursor = cursor
  }
}

export function FloorBounds({
  width,
  height,
  minWidth,
  minHeight,
  onSizeChange,
}: FloorBoundsProps) {
  const [live, setLive] = useState<{ width: number; height: number } | null>(null)
  const [labelScale, setLabelScale] = useState(1)
  const size = live ?? { width, height }

  function boundHandle(edge: FloorEdge, node: Node, position: { x: number; y: number }) {
    const local = toLocal(node, position)
    const next = resizeFloorEdge(edge, local.x, local.y, width, height, minWidth, minHeight)
    return toAbsolute(node, handlePosition(edge, next.width, next.height))
  }

  return (
    <Group>
      <Rect
        x={0}
        y={0}
        width={size.width}
        height={size.height}
        stroke={designTokens.colors.primary}
        strokeWidth={4}
        dash={[18, 12]}
        fillEnabled={false}
        listening={false}
      />
      {live && (
        <Group
          x={size.width}
          y={size.height}
          scaleX={labelScale}
          scaleY={labelScale}
          listening={false}
        >
          <Text
            x={-168}
            y={-28}
            width={160}
            align="right"
            text={`${size.width} × ${size.height}`}
            fontSize={13}
            fontStyle="bold"
            fill={designTokens.colors.foreground}
            stroke={designTokens.colors.card}
            strokeWidth={4}
            fillAfterStrokeEnabled
            listening={false}
          />
        </Group>
      )}
      {edges.map((edge) => {
        const position = handlePosition(edge, size.width, size.height)
        return (
          <Circle
            key={edge}
            x={position.x}
            y={position.y}
            radius={handleRadius}
            fill={designTokens.colors.card}
            stroke="#2F6FED"
            strokeWidth={3}
            draggable
            dragBoundFunc={function (position) {
              return boundHandle(edge, this, position)
            }}
            onMouseDown={stopStageDrag}
            onTouchStart={stopStageDrag}
            onClick={stopStageDrag}
            onTap={stopStageDrag}
            onMouseEnter={(event) => setCursor(event, cursorFor(edge))}
            onMouseLeave={(event) => setCursor(event, 'default')}
            onDragStart={(event) => {
              setLabelScale(screenScale(event.target))
            }}
            onDragMove={(event) => {
              setLive(
                resizeFloorEdge(
                  edge,
                  event.target.x(),
                  event.target.y(),
                  width,
                  height,
                  minWidth,
                  minHeight,
                ),
              )
            }}
            onDragEnd={(event) => {
              const next = resizeFloorEdge(
                edge,
                event.target.x(),
                event.target.y(),
                width,
                height,
                minWidth,
                minHeight,
              )
              setLive(null)
              onSizeChange(next.width, next.height)
            }}
          />
        )
      })}
    </Group>
  )
}
