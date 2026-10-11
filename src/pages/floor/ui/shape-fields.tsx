import { doorWalls } from '@eternal-encoders/konva-floor-plan'

import type { AlignX, AlignY, IDoorShape, IShape } from '@/shared/api'

import { NumberField, SelectField, TextField } from './editor-field'

const alignOptions = [
  { value: 'LEFT', label: 'Left' },
  { value: 'RIGHT', label: 'Right' },
  { value: 'CENTER', label: 'Center' },
  { value: 'TOP', label: 'Top' },
  { value: 'BOTTOM', label: 'Bottom' },
]

interface ShapeFieldsProps {
  shape: IShape
  onChange: (shape: IShape) => void
  parentShape?: IShape
}

export function ShapeFields({ shape, onChange, parentShape }: ShapeFieldsProps) {
  switch (shape.type) {
    case 'point':
      return (
        <>
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
        </>
      )
    case 'rectangle':
      return (
        <>
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          <NumberField
            label="Width"
            value={shape.width}
            onChange={(width) => onChange({ ...shape, width })}
          />
          <NumberField
            label="Height"
            value={shape.height}
            onChange={(height) => onChange({ ...shape, height })}
          />
        </>
      )
    case 'poly':
      return (
        <>
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          {shape.points.map((point, index) => (
            <div key={index} className="grid grid-cols-2 gap-2">
              <NumberField
                label={`Point ${index + 1} X`}
                value={point.x}
                onChange={(x) =>
                  onChange({
                    ...shape,
                    points: shape.points.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, x } : item,
                    ),
                  })
                }
              />
              <NumberField
                label={`Point ${index + 1} Y`}
                value={point.y}
                onChange={(y) =>
                  onChange({
                    ...shape,
                    points: shape.points.map((item, itemIndex) =>
                      itemIndex === index ? { ...item, y } : item,
                    ),
                  })
                }
              />
            </div>
          ))}
        </>
      )
    case 'text':
      return (
        <>
          <TextField
            label="Text"
            value={shape.text}
            onChange={(text) => onChange({ ...shape, text })}
          />
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          <SelectField
            label="Align X"
            value={shape.alignX}
            options={alignOptions.filter((option) => option.value !== 'TOP' && option.value !== 'BOTTOM')}
            onChange={(alignX) => onChange({ ...shape, alignX: alignX as AlignX })}
          />
          <SelectField
            label="Align Y"
            value={shape.alignY}
            options={alignOptions.filter((option) => option.value !== 'LEFT' && option.value !== 'RIGHT')}
            onChange={(alignY) => onChange({ ...shape, alignY: alignY as AlignY })}
          />
        </>
      )
    case 'icon':
      return (
        <>
          <TextField
            label="Icon"
            value={shape.icon}
            onChange={(icon) => onChange({ ...shape, icon })}
          />
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          <NumberField
            label="Width"
            value={shape.width}
            onChange={(width) => onChange({ ...shape, width })}
          />
          <NumberField
            label="Height"
            value={shape.height}
            onChange={(height) => onChange({ ...shape, height })}
          />
        </>
      )
    case 'door':
      return (
        <DoorFields
          door={shape}
          parentShape={parentShape}
          onChange={onChange}
        />
      )
    case 'container':
      return (
        <>
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          <NumberField
            label="Width"
            value={shape.width}
            onChange={(width) => onChange({ ...shape, width })}
          />
          <NumberField
            label="Height"
            value={shape.height}
            onChange={(height) => onChange({ ...shape, height })}
          />
          <SelectField
            label="Align X"
            value={shape.alignX}
            options={alignOptions.filter((option) => option.value !== 'TOP' && option.value !== 'BOTTOM')}
            onChange={(alignX) => onChange({ ...shape, alignX: alignX as AlignX })}
          />
          <SelectField
            label="Align Y"
            value={shape.alignY}
            options={alignOptions.filter((option) => option.value !== 'LEFT' && option.value !== 'RIGHT')}
            onChange={(alignY) => onChange({ ...shape, alignY: alignY as AlignY })}
          />
          <ChildShapeList
            title="Shape children"
            shapes={shape.children}
            parentShape={shape}
            onChange={(children) => onChange({ ...shape, children })}
          />
        </>
      )
  }
}

function DoorFields({
  door,
  parentShape,
  onChange,
}: {
  door: IDoorShape
  parentShape?: IShape
  onChange: (shape: IShape) => void
}) {
  const walls = parentShape ? doorWalls(parentShape) : []
  const wallIds = walls.map((_, index) => index)
  if (!wallIds.includes(door.wallId)) {
    wallIds.push(door.wallId)
  }

  return (
    <>
      {walls.length > 0 ? (
        <SelectField
          label="Wall"
          value={String(door.wallId)}
          options={wallIds.map((wallId) => {
            const wall = walls[wallId]
            const label = wall
              ? `Wall ${wallId} (${wall.x1}, ${wall.y1}) to (${wall.x2}, ${wall.y2})`
              : `Wall ${wallId}`
            return { value: String(wallId), label }
          })}
          onChange={(value) => onChange({ ...door, wallId: Number(value) })}
        />
      ) : (
        <NumberField
          label="Wall"
          value={door.wallId}
          onChange={(wallId) => onChange({ ...door, wallId })}
        />
      )}
      <NumberField
        label="Length"
        value={door.length}
        onChange={(length) => onChange({ ...door, length })}
      />
      <NumberField
        label="Offset"
        value={door.offset}
        onChange={(offset) => onChange({ ...door, offset })}
      />
    </>
  )
}

export function ChildShapeList({
  title,
  shapes,
  parentShape,
  onChange,
}: {
  title: string
  shapes: IShape[]
  parentShape: IShape
  onChange: (shapes: IShape[]) => void
}) {
  if (!shapes.length) {
    return null
  }

  return (
    <div className="space-y-3 border-t border-border pt-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      {shapes.map((shape, index) => (
        <div key={index} className="space-y-2 rounded-md border border-border p-2">
          <p className="text-sm font-medium capitalize">
            {shape.type} {index + 1}
          </p>
          <ShapeFields
            shape={shape}
            parentShape={parentShape}
            onChange={(next) =>
              onChange(shapes.map((item, itemIndex) => (itemIndex === index ? next : item)))
            }
          />
        </div>
      ))}
    </div>
  )
}
