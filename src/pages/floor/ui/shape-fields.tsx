import { doorWalls } from '@eternal-encoders/konva-floor-plan'

import type { AlignX, AlignY, IDoorShape, IPolyShape, IRectangleShape, IShape } from '@/shared/api'
import { Button } from '@/shared/ui'
import { clampDoor } from '@/widgets/floor-map'

import { addPolyPoint, polyToRectangle, rectangleToPoly, removePolyPoint } from '../lib/convert-shape'
import { createChildShape } from '../lib/create-child'
import { NumberField, SelectField, TextField } from './editor-field'

const geometryOptions = [
  { value: 'rectangle', label: 'Rectangle' },
  { value: 'poly', label: 'Polygon' },
]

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
          <GeometryTypeField shape={shape} onChange={onChange} />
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
          <GeometryTypeField shape={shape} onChange={onChange} />
          <NumberField label="X" value={shape.x} onChange={(x) => onChange({ ...shape, x })} />
          <NumberField label="Y" value={shape.y} onChange={(y) => onChange({ ...shape, y })} />
          {shape.points.map((point, index) => (
            <div key={index} className="flex items-end gap-2">
              <div className="grid flex-1 grid-cols-2 gap-2">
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
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={shape.points.length <= 3}
                onClick={() => onChange(removePolyPoint(shape, index))}
              >
                Remove
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => onChange(addPolyPoint(shape))}>
            Add point
          </Button>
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

function GeometryTypeField({
  shape,
  onChange,
}: {
  shape: IRectangleShape | IPolyShape
  onChange: (shape: IShape) => void
}) {
  return (
    <SelectField
      label="Shape"
      value={shape.type}
      options={geometryOptions}
      onChange={(value) => {
        if (value === shape.type) {
          return
        }

        onChange(value === 'poly' ? rectangleToPoly(shape as IRectangleShape) : polyToRectangle(shape as IPolyShape))
      }}
    />
  )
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
          onChange={(value) =>
            onChange(clampDoor({ ...door, wallId: Number(value) }, parentShape))
          }
        />
      ) : (
        <NumberField
          label="Wall"
          value={door.wallId}
          onChange={(wallId) => onChange(clampDoor({ ...door, wallId }, parentShape))}
        />
      )}
      <NumberField
        label="Length"
        value={door.length}
        onChange={(length) => onChange(clampDoor({ ...door, length }, parentShape))}
      />
      <NumberField
        label="Offset"
        value={door.offset}
        onChange={(offset) => onChange(clampDoor({ ...door, offset }, parentShape))}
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
  return (
    <div className="space-y-3 border-t border-border pt-3">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {title}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...shapes, createChildShape('door', parentShape)])}
        >
          Add door
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...shapes, createChildShape('text', parentShape)])}
        >
          Add text
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => onChange([...shapes, createChildShape('icon', parentShape)])}
        >
          Add icon
        </Button>
      </div>
      {shapes.length === 0 ? (
        <p className="text-sm text-muted-foreground">None</p>
      ) : (
        shapes.map((shape, index) => (
          <div key={index} className="space-y-2 rounded-md border border-border p-2">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium capitalize">
                {shape.type} {index + 1}
              </p>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={() => onChange(shapes.filter((_, itemIndex) => itemIndex !== index))}
              >
                Remove
              </Button>
            </div>
            <ShapeFields
              shape={shape}
              parentShape={parentShape}
              onChange={(next) =>
                onChange(shapes.map((item, itemIndex) => (itemIndex === index ? next : item)))
              }
            />
          </div>
        ))
      )}
    </div>
  )
}
