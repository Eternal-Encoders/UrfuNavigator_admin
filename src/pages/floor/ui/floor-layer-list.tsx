import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  ImagePlus,
  Plus,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'

import type { Floor } from '@/entities/floor'
import type { FloorPlanSelection } from '@/shared/api'
import { cn } from '@/shared/lib'
import { Button, Input } from '@/shared/ui'
import {
  isHiddenFloorObject,
  type FloorEditorDraft,
  type HiddenFloorObject,
} from '@/widgets/floor-map'

import { EditorField } from './editor-field'

interface FloorLayerListProps {
  buildingId: string
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  floor: Floor
  onSelect: (selection: FloorPlanSelection | null) => void
  onToggleHidden: (kind: HiddenFloorObject['kind'], id: string) => void
  onAddRoom: () => void
  onAddService: () => void
  onAddGraphPoint: () => void
  canSave: boolean
  isSaving: boolean
  saveError: string | null
  onSave: () => void
  onFloorSize: (width: number, height: number) => void
  backgroundImage: {
    imageUrl: string | null
    x: number
    y: number
    width: number
    height: number
    opacity: number
    rotation: number
  }
  onBackgroundFile: (file: File) => Promise<void>
  onPatchBackground: (patch: {
    x?: number
    y?: number
    width?: number
    height?: number
    opacity?: number
    rotation?: number
  }) => void
  onClearBackground: () => void
  backgroundError: string | null
  /**
   * `floating` — desktop absolute panel (default).
   * `embedded` — content only, for mobile bottom sheet.
   */
  layout?: 'floating' | 'embedded'
  /** Hide Save/GPS in the body when the parent sheet already shows them. */
  hideChromeActions?: boolean
}

function FloorSizeField({
  label,
  value,
  onCommit,
}: {
  label: string
  value: number
  onCommit: (value: number) => void
}) {
  const [text, setText] = useState<string | null>(null)

  return (
    <EditorField label={label}>
      <Input
        type="number"
        step="any"
        value={text ?? (Number.isFinite(value) ? value : '')}
        onFocus={() => setText(String(value))}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          const typed = text
          setText(null)
          if (typed == null) {
            return
          }

          const next = Number(typed)
          if (Number.isFinite(next) && next !== value) {
            onCommit(next)
          }
        }}
      />
    </EditorField>
  )
}

function NumberField({
  label,
  value,
  step = 'any',
  onCommit,
}: {
  label: string
  value: number
  step?: string
  onCommit: (value: number) => void
}) {
  const [text, setText] = useState<string | null>(null)

  return (
    <EditorField label={label}>
      <Input
        type="number"
        step={step}
        value={text ?? (Number.isFinite(value) ? value : '')}
        onFocus={() => setText(String(value))}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => {
          const typed = text
          setText(null)
          if (typed == null) {
            return
          }

          const next = Number(typed)
          if (Number.isFinite(next)) {
            onCommit(next)
          }
        }}
      />
    </EditorField>
  )
}

const groups = [
  { kind: 'room', title: 'Rooms', addLabel: 'Add room' },
  { kind: 'service', title: 'Services', addLabel: 'Add service' },
  { kind: 'graph', title: 'Graph points', addLabel: 'Add graph point' },
] as const

type LayerGroupKind = (typeof groups)[number]['kind']

const defaultOpenGroups: Record<LayerGroupKind, boolean> = {
  room: true,
  service: true,
  graph: true,
}

export function FloorLayerList({
  buildingId,
  draft,
  selection,
  hidden,
  floor,
  onSelect,
  onToggleHidden,
  onAddRoom,
  onAddService,
  onAddGraphPoint,
  canSave,
  isSaving,
  saveError,
  onSave,
  onFloorSize,
  backgroundImage,
  onBackgroundFile,
  onPatchBackground,
  onClearBackground,
  backgroundError,
  layout = 'floating',
  hideChromeActions = false,
}: FloorLayerListProps) {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [openGroups, setOpenGroups] =
    useState<Record<LayerGroupKind, boolean>>(defaultOpenGroups)
  const objects = {
    room: draft.rooms,
    service: draft.services,
    graph: draft.graph,
  }
  const embedded = layout === 'embedded'

  useEffect(() => {
    if (!selection) {
      return
    }

    setOpenGroups((current) =>
      current[selection.kind] ? current : { ...current, [selection.kind]: true },
    )
  }, [selection])

  function toggleGroup(kind: LayerGroupKind) {
    setOpenGroups((current) => ({ ...current, [kind]: !current[kind] }))
  }

  return (
    <div
      className={cn(
        'flex flex-col overflow-hidden',
        embedded
          ? 'block'
          : 'pointer-events-auto absolute left-4 top-4 hidden max-h-[calc(100%-2rem)] w-full max-w-sm rounded-lg border border-border/80 bg-card/90 shadow-sm backdrop-blur-sm md:flex',
      )}
    >
      <div className="space-y-3 border-b border-border p-4">
        {!embedded && (
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2"
            onClick={() => navigate(`/buildings/${buildingId}`)}
          >
            <ArrowLeft className="size-4" />
            Back to building
          </Button>
        )}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            {!embedded && (
              <>
                <h2 className="truncate text-base font-semibold">
                  {floor.displayableName}
                </h2>
                <p className="truncate font-mono text-xs text-muted-foreground">
                  {floor.id}
                </p>
              </>
            )}
            {embedded && (
              <Button
                variant="ghost"
                size="sm"
                className="-ml-2"
                onClick={() => navigate(`/buildings/${buildingId}`)}
              >
                <ArrowLeft className="size-4" />
                Back to building
              </Button>
            )}
          </div>
          {!hideChromeActions && (
            <div className="flex shrink-0 gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  navigate(`/buildings/${buildingId}/floors/${floor.id}/gps`)
                }
              >
                GPS
              </Button>
              <Button size="sm" disabled={!canSave || isSaving} onClick={onSave}>
                {isSaving ? 'Saving…' : 'Save'}
              </Button>
            </div>
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FloorSizeField
            label="Width"
            value={draft.width}
            onCommit={(width) => onFloorSize(width, draft.height)}
          />
          <FloorSizeField
            label="Height"
            value={draft.height}
            onCommit={(height) => onFloorSize(draft.width, height)}
          />
        </div>
        <div className="space-y-2 rounded-md border border-border/80 p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Background helper
            </p>
            <div className="flex items-center gap-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <ImagePlus className="size-4" />
                {backgroundImage.imageUrl ? 'Replace' : 'Add image'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={!backgroundImage.imageUrl}
                aria-label="Remove background image"
                onClick={onClearBackground}
              >
                <Trash2 />
              </Button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0]
                if (!file) {
                  return
                }
                void onBackgroundFile(file).catch(() => {
                  // File-load errors are surfaced via backgroundError state.
                })
                event.target.value = ''
              }}
            />
          </div>
          {backgroundImage.imageUrl ? (
            <div className="grid grid-cols-2 gap-2">
              <NumberField
                label="X"
                value={backgroundImage.x}
                onCommit={(x) => onPatchBackground({ x })}
              />
              <NumberField
                label="Y"
                value={backgroundImage.y}
                onCommit={(y) => onPatchBackground({ y })}
              />
              <NumberField
                label="Width"
                value={backgroundImage.width}
                onCommit={(width) => onPatchBackground({ width })}
              />
              <NumberField
                label="Height"
                value={backgroundImage.height}
                onCommit={(height) => onPatchBackground({ height })}
              />
              <NumberField
                label="Opacity"
                value={backgroundImage.opacity}
                step="0.05"
                onCommit={(opacity) => onPatchBackground({ opacity })}
              />
              <NumberField
                label="Rotation"
                value={backgroundImage.rotation}
                step="1"
                onCommit={(rotation) => onPatchBackground({ rotation })}
              />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Add an image to use it as a temporary drawing guide.
            </p>
          )}
          {backgroundError && (
            <p className="text-sm text-destructive">{backgroundError}</p>
          )}
        </div>
        {saveError && <p className="text-sm text-destructive">{saveError}</p>}
      </div>

      <div
        className={cn(
          'space-y-4 p-4',
          !embedded && 'min-h-0 flex-1 overflow-y-auto',
        )}
      >
        {groups.map((group) => {
          const items = objects[group.kind]
          const isOpen = openGroups[group.kind]
          const onAdd =
            group.kind === 'room'
              ? onAddRoom
              : group.kind === 'service'
                ? onAddService
                : onAddGraphPoint
          return (
            <section key={group.kind} className="space-y-1">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="flex min-w-0 flex-1 items-center gap-1.5 rounded-md px-1 py-1 text-left hover:bg-muted/60"
                  aria-expanded={isOpen}
                  onClick={() => toggleGroup(group.kind)}
                >
                  {isOpen ? (
                    <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  <h3 className="truncate text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {group.title}
                  </h3>
                  <span className="font-mono text-xs text-muted-foreground">
                    {items.length}
                  </span>
                </button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={group.addLabel}
                  onClick={onAdd}
                >
                  <Plus />
                </Button>
              </div>
              {isOpen ? (
                items.length === 0 ? (
                  <p className="px-2 py-1 text-sm text-muted-foreground">None</p>
                ) : (
                  items.map((item) => {
                    const selected =
                      selection?.kind === group.kind && selection.id === item.id
                    const itemHidden = isHiddenFloorObject(
                      hidden,
                      group.kind,
                      item.id,
                    )
                    return (
                      <div
                        key={item.id}
                        className={
                          selected
                            ? 'flex items-center gap-1 rounded-md bg-muted'
                            : 'flex items-center gap-1 rounded-md'
                        }
                      >
                        <button
                          type="button"
                          className="min-w-0 flex-1 truncate px-2 py-1.5 text-left text-sm"
                          onClick={() =>
                            onSelect({ kind: group.kind, id: item.id })
                          }
                        >
                          <span
                            className={
                              itemHidden ? 'text-muted-foreground' : undefined
                            }
                          >
                            {item.displayableName || item.id}
                          </span>
                        </button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          aria-label={itemHidden ? 'Show object' : 'Hide object'}
                          onClick={() => onToggleHidden(group.kind, item.id)}
                        >
                          {itemHidden ? <EyeOff /> : <Eye />}
                        </Button>
                      </div>
                    )
                  })
                )
              ) : null}
            </section>
          )
        })}
      </div>
    </div>
  )
}
