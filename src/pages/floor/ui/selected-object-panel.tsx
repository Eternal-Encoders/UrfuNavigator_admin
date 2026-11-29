import { useMemo, useState } from 'react'
import { ArrowLeft } from 'lucide-react'

import type { GraphPoint } from '@/entities/graph-point'
import type { Room } from '@/entities/room'
import type { Service } from '@/entities/service'
import type { AuditDocument, GraphPointType, IColorSchema } from '@/shared/api'
import { graphPointTypes } from '@/shared/api'
import { cn, formatDateTime, formatOptional } from '@/shared/lib'
import { Button, DetailField } from '@/shared/ui'
import type {
  FloorEditorDraft,
  GraphDraftPatch,
  RoomDraftPatch,
  SelectedFloorObject,
  ServiceDraftPatch,
} from '@/widgets/floor-map'

import { useStairLinkOptions } from '../model/use-stair-link-options'
import { CheckboxField, NumberField, SelectField, TextField } from './editor-field'
import { ChildShapeList, ShapeFields } from './shape-fields'

interface SelectedObjectPanelProps {
  selected: SelectedFloorObject
  schemes: IColorSchema[]
  draft: FloorEditorDraft
  buildingFloorIds: string[]
  currentFloorId: string
  pendingRemoteGraph: Record<string, GraphPoint>
  onPatchRoom: (id: string, patch: RoomDraftPatch) => void
  onPatchService: (id: string, patch: ServiceDraftPatch) => void
  onPatchGraphPoint: (id: string, patch: GraphDraftPatch) => void
  onUnlinkGraphPoint: (id: string, peerId: string) => void
  onUnlinkRemoteGraphPoint: (localId: string, remote: GraphPoint) => void
  onLinkRemoteStair: (localId: string, remote: GraphPoint) => void
  onDelete: (kind: SelectedFloorObject['kind'], id: string) => void
  layout?: 'floating' | 'embedded'
  onBackToLayers?: () => void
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
  draft,
  buildingFloorIds,
  currentFloorId,
  pendingRemoteGraph,
  onPatch,
  onUnlink,
  onUnlinkRemote,
  onLinkRemote,
}: {
  point: GraphPoint
  draft: FloorEditorDraft
  buildingFloorIds: string[]
  currentFloorId: string
  pendingRemoteGraph: Record<string, GraphPoint>
  onPatch: (patch: GraphDraftPatch) => void
  onUnlink: (peerId: string) => void
  onUnlinkRemote: (remote: GraphPoint) => void
  onLinkRemote: (remote: GraphPoint) => void
}) {
  const isStair = point.types.includes(graphPointTypes.StairType)
  const { options: stairOptions, isLoading: isStairsLoading } = useStairLinkOptions(
    buildingFloorIds,
    currentFloorId,
    isStair,
  )

  const draftById = useMemo(
    () => new Map(draft.graph.map((item) => [item.id, item])),
    [draft.graph],
  )

  const stairById = useMemo(
    () => new Map(stairOptions.map((option) => [option.point.id, option])),
    [stairOptions],
  )

  const availableStairs = useMemo(
    () =>
      stairOptions.filter(
        (option) =>
          option.point.id !== point.id && !point.links.includes(option.point.id),
      ),
    [stairOptions, point.id, point.links],
  )

  function toggleType(type: GraphPointType, checked: boolean) {
    const types = checked
      ? [...point.types, type]
      : point.types.filter((item) => item !== type)
    onPatch({ types })
  }

  function linkLabel(peerId: string): string {
    const local = draftById.get(peerId)
    if (local) {
      return local.displayableName?.trim() || peerId
    }

    const pending = pendingRemoteGraph[peerId]
    if (pending) {
      const stair = stairById.get(peerId)
      if (stair) {
        return stair.label
      }
      return pending.displayableName?.trim() || peerId
    }

    const stair = stairById.get(peerId)
    if (stair) {
      return stair.label
    }

    return peerId
  }

  function removeLink(peerId: string) {
    const local = draftById.get(peerId)
    if (local) {
      onUnlink(peerId)
      return
    }

    const remote =
      pendingRemoteGraph[peerId] ?? stairById.get(peerId)?.point
    if (remote) {
      onUnlinkRemote(remote)
      return
    }

    onUnlink(peerId)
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
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Links
        </p>
        {point.links.length === 0 ? (
          <p className="text-sm text-muted-foreground">No links</p>
        ) : (
          <ul className="space-y-1">
            {point.links.map((peerId) => (
              <li
                key={peerId}
                className="flex items-center justify-between gap-2 rounded-md border border-border/60 px-2 py-1.5"
              >
                <span className="min-w-0 truncate font-mono text-xs" title={peerId}>
                  {linkLabel(peerId)}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 shrink-0 px-2"
                  onClick={() => removeLink(peerId)}
                >
                  Remove
                </Button>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          Ctrl-click another point to toggle a link. Shift-click to align the path.
        </p>
      </div>
      {isStair && (
        <div className="space-y-2">
          <SelectField
            label="Link stair on other floor"
            value=""
            options={[
              {
                value: '',
                label: isStairsLoading ? 'Loading stairs…' : 'Select stair…',
              },
              ...availableStairs.map((option) => ({
                value: option.point.id,
                label: option.label,
              })),
            ]}
            onChange={(value) => {
              if (!value) {
                return
              }
              const option = stairById.get(value)
              if (option) {
                onLinkRemote(option.point)
              }
            }}
          />
        </div>
      )}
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
  draft,
  buildingFloorIds,
  currentFloorId,
  pendingRemoteGraph,
  onPatchRoom,
  onPatchService,
  onPatchGraphPoint,
  onUnlinkGraphPoint,
  onUnlinkRemoteGraphPoint,
  onLinkRemoteStair,
  onDelete,
  layout = 'floating',
  onBackToLayers,
}: SelectedObjectPanelProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const embedded = layout === 'embedded'

  return (
    <div
      className={cn(
        'overflow-y-auto',
        embedded
          ? 'p-4'
          : 'pointer-events-auto absolute right-4 top-4 hidden max-h-[calc(100%-2rem)] w-full max-w-sm rounded-lg border border-border/80 bg-card/90 p-4 shadow-sm backdrop-blur-sm md:block',
      )}
    >
      <div className="space-y-1 border-b border-border pb-3">
        {onBackToLayers && (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 mb-1"
            onClick={onBackToLayers}
          >
            <ArrowLeft className="size-4" />
            Layers
          </Button>
        )}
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
            draft={draft}
            buildingFloorIds={buildingFloorIds}
            currentFloorId={currentFloorId}
            pendingRemoteGraph={pendingRemoteGraph}
            onPatch={(patch) => onPatchGraphPoint(selected.object.id, patch)}
            onUnlink={(peerId) => onUnlinkGraphPoint(selected.object.id, peerId)}
            onUnlinkRemote={(remote) =>
              onUnlinkRemoteGraphPoint(selected.object.id, remote)
            }
            onLinkRemote={(remote) => onLinkRemoteStair(selected.object.id, remote)}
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
