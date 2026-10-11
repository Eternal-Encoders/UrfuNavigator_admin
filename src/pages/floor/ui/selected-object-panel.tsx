import { useState } from 'react'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { AuditDocument, GraphPointType, IColorSchema } from '@/shared/api'
import { graphPointTypes } from '@/shared/api'
import { formatDateTime, formatOptional } from '@/shared/lib'
import { Button, DetailField } from '@/shared/ui'
import type {
  GraphDraftPatch,
  RoomDraftPatch,
  SelectedFloorObject,
  ServiceDraftPatch,
} from '@/widgets/floor-map'

import { CheckboxField, NumberField, SelectField, TextField } from './editor-field'
import { ChildShapeList, ShapeFields } from './shape-fields'

interface SelectedObjectPanelProps {
  selected: SelectedFloorObject
  schemes: IColorSchema[]
  onPatchRoom: (id: string, patch: RoomDraftPatch) => void
  onPatchService: (id: string, patch: ServiceDraftPatch) => void
  onPatchGraphPoint: (id: string, patch: GraphDraftPatch) => void
  onDelete: (kind: SelectedFloorObject['kind'], id: string) => void
}

const kindLabels: Record<SelectedFloorObject['kind'], string> = {
  room: 'Room',
  service: 'Service',
  graph: 'Graph point',
}

const typeOptions = [
  { value: '', label: 'None' },
  ...Object.values(graphPointTypes).map((type) => ({ value: type, label: type })),
]

function formatList(items: string[] | null | undefined): string {
  if (!items?.length) {
    return '—'
  }

  return items.join(', ')
}

function AuditFields({ document }: { document: AuditDocument }) {
  return (
    <>
      <DetailField label="Created" value={formatDateTime(document.createdAt)} />
      <DetailField label="Updated" value={formatDateTime(document.updatedAt)} />
      <DetailField label="Author" value={formatOptional(document.author)} mono />
      <DetailField
        label="Last updated by"
        value={formatOptional(document.lastUpdatedBy)}
        mono
      />
    </>
  )
}

function schemaOptions(schemes: IColorSchema[]) {
  return [
    { value: '', label: 'None' },
    ...schemes.map((scheme) => ({
      value: scheme.id,
      label: scheme.displayableName || scheme.id,
    })),
  ]
}

function RoomFields({
  room,
  schemes,
  onPatch,
}: {
  room: Room
  schemes: IColorSchema[]
  onPatch: (patch: RoomDraftPatch) => void
}) {
  return (
    <>
      <DetailField label="ID" value={room.id} mono />
      <TextField
        label="Display name"
        value={room.displayableName}
        onChange={(displayableName) => onPatch({ displayableName })}
      />
      <TextField
        label="Point ID"
        value={room.pointId ?? ''}
        onChange={(pointId) => onPatch({ pointId: pointId || null })}
      />
      <SelectField
        label="Type"
        value={room.type ?? ''}
        options={typeOptions}
        onChange={(type) =>
          onPatch({ type: type ? (type as GraphPointType) : null })
        }
      />
      <SelectField
        label="Color schema"
        value={room.colorSchema ?? ''}
        options={schemaOptions(schemes)}
        onChange={(colorSchema) => onPatch({ colorSchema: colorSchema || null })}
      />
      <CheckboxField
        label="Border"
        checked={room.isBorder}
        onChange={(isBorder) => onPatch({ isBorder })}
      />
      <CheckboxField
        label="Fill"
        checked={room.isFill}
        onChange={(isFill) => onPatch({ isFill })}
      />
      <ShapeFields shape={room.shape} onChange={(shape) => onPatch({ shape })} />
      <ChildShapeList
        title="Children"
        shapes={room.children}
        parentShape={room.shape}
        onChange={(children) => onPatch({ children })}
      />
      <AuditFields document={room} />
    </>
  )
}

function ServiceFields({
  service,
  schemes,
  onPatch,
}: {
  service: Service
  schemes: IColorSchema[]
  onPatch: (patch: ServiceDraftPatch) => void
}) {
  return (
    <>
      <DetailField label="ID" value={service.id} mono />
      <TextField
        label="Display name"
        value={service.displayableName}
        onChange={(displayableName) => onPatch({ displayableName })}
      />
      <SelectField
        label="Color schema"
        value={service.colorSchema ?? ''}
        options={schemaOptions(schemes)}
        onChange={(colorSchema) => onPatch({ colorSchema: colorSchema || null })}
      />
      <CheckboxField
        label="Border"
        checked={service.isBorder}
        onChange={(isBorder) => onPatch({ isBorder })}
      />
      <CheckboxField
        label="Fill"
        checked={service.isFill}
        onChange={(isFill) => onPatch({ isFill })}
      />
      <ShapeFields
        shape={service.shape}
        onChange={(shape) => onPatch({ shape })}
      />
      <AuditFields document={service} />
    </>
  )
}

function GraphFields({
  point,
  onPatch,
}: {
  point: GraphPoint
  onPatch: (patch: GraphDraftPatch) => void
}) {
  function toggleType(type: GraphPointType, checked: boolean) {
    const types = checked
      ? [...point.types, type]
      : point.types.filter((item) => item !== type)
    onPatch({ types })
  }

  return (
    <>
      <DetailField label="ID" value={point.id} mono />
      <TextField
        label="Display name"
        value={point.displayableName}
        onChange={(displayableName) => onPatch({ displayableName })}
      />
      <NumberField label="X" value={point.x} onChange={(x) => onPatch({ x })} />
      <NumberField label="Y" value={point.y} onChange={(y) => onPatch({ y })} />
      <DetailField label="Building ID" value={point.buildingId} mono />
      <DetailField label="Floor ID" value={point.floorId} mono />
      <div className="space-y-1">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Types
        </p>
        <div className="space-y-1">
          {Object.values(graphPointTypes).map((type) => (
            <CheckboxField
              key={type}
              label={type}
              checked={point.types.includes(type)}
              onChange={(checked) => toggleType(type, checked)}
            />
          ))}
        </div>
      </div>
      <DetailField label="Links" value={formatList(point.links)} mono />
      <TextField
        label="Description"
        value={point.description}
        onChange={(description) => onPatch({ description })}
      />
      <TextField
        label="Info"
        value={point.info}
        onChange={(info) => onPatch({ info })}
      />
      <CheckboxField
        label="Pass free"
        checked={point.isPassFree}
        onChange={(isPassFree) => onPatch({ isPassFree })}
      />
      <AuditFields document={point} />
    </>
  )
}

export function SelectedObjectPanel({
  selected,
  schemes,
  onPatchRoom,
  onPatchService,
  onPatchGraphPoint,
  onDelete,
}: SelectedObjectPanelProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState(
    `${selected.kind}:${selected.object.id}`,
  )
  const target = `${selected.kind}:${selected.object.id}`
  if (target !== confirmTarget) {
    setConfirmTarget(target)
    setConfirmingDelete(false)
  }

  return (
    <div className="pointer-events-auto absolute right-4 top-4 max-h-[calc(100%-2rem)] w-full max-w-sm overflow-y-auto rounded-lg border border-border/80 bg-card/90 p-4 shadow-sm backdrop-blur-sm">
      <div className="space-y-1 border-b border-border pb-3">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {kindLabels[selected.kind]}
        </p>
        <h2 className="text-base font-semibold">{selected.object.displayableName}</h2>
      </div>

      <dl className="mt-3 space-y-3">
        {selected.kind === 'room' && (
          <RoomFields
            room={selected.object}
            schemes={schemes}
            onPatch={(patch) => onPatchRoom(selected.object.id, patch)}
          />
        )}
        {selected.kind === 'service' && (
          <ServiceFields
            service={selected.object}
            schemes={schemes}
            onPatch={(patch) => onPatchService(selected.object.id, patch)}
          />
        )}
        {selected.kind === 'graph' && (
          <GraphFields
            point={selected.object}
            onPatch={(patch) => onPatchGraphPoint(selected.object.id, patch)}
          />
        )}
      </dl>

      <div className="mt-4 border-t border-border pt-3">
        {confirmingDelete ? (
          <div className="flex gap-2">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => onDelete(selected.kind, selected.object.id)}
            >
              Confirm delete
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setConfirmingDelete(false)}
            >
              Cancel
            </Button>
          </div>
        ) : (
          <Button
            variant="destructive"
            size="sm"
            onClick={() => setConfirmingDelete(true)}
          >
            Delete
          </Button>
        )}
      </div>
    </div>
  )
}
