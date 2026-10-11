import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useNavigate } from 'react-router'

import type { Floor } from '@/entities/floor'
import type { FloorPlanSelection } from '@/shared/api'
import { Button } from '@/shared/ui'
import {
  isHiddenFloorObject,
  type FloorEditorDraft,
  type HiddenFloorObject,
} from '@/widgets/floor-map'

interface FloorLayerListProps {
  buildingId: string
  draft: FloorEditorDraft
  selection: FloorPlanSelection | null
  hidden: HiddenFloorObject[]
  floor: Floor
  onSelect: (selection: FloorPlanSelection | null) => void
  onToggleHidden: (kind: HiddenFloorObject['kind'], id: string) => void
  canSave: boolean
  isSaving: boolean
  saveError: string | null
  onSave: () => void
}

const groups = [
  { kind: 'room', title: 'Rooms' },
  { kind: 'service', title: 'Services' },
  { kind: 'graph', title: 'Graph points' },
] as const

export function FloorLayerList({
  buildingId,
  draft,
  selection,
  hidden,
  floor,
  onSelect,
  onToggleHidden,
  canSave,
  isSaving,
  saveError,
  onSave,
}: FloorLayerListProps) {
  const navigate = useNavigate()
  const objects = {
    room: draft.rooms,
    service: draft.services,
    graph: draft.graph,
  }

  return (
    <div className="pointer-events-auto absolute left-4 top-4 flex max-h-[calc(100%-2rem)] w-full max-w-sm flex-col overflow-hidden rounded-lg border border-border/80 bg-card/90 shadow-sm backdrop-blur-sm">
      <div className="space-y-3 border-b border-border p-4">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          onClick={() => navigate(`/buildings/${buildingId}`)}
        >
          <ArrowLeft className="size-4" />
          Back to building
        </Button>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 space-y-1">
            <h2 className="truncate text-base font-semibold">{floor.displayableName}</h2>
            <p className="truncate font-mono text-xs text-muted-foreground">{floor.id}</p>
          </div>
          <Button size="sm" disabled={!canSave || isSaving} onClick={onSave}>
            {isSaving ? 'Saving…' : 'Save'}
          </Button>
        </div>
        {saveError && <p className="text-sm text-destructive">{saveError}</p>}
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
        {groups.map((group) => {
          const items = objects[group.kind]
          return (
            <section key={group.kind} className="space-y-1">
              <h3 className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {group.title}
              </h3>
              {items.length === 0 ? (
                <p className="px-2 py-1 text-sm text-muted-foreground">None</p>
              ) : (
                items.map((item) => {
                  const selected =
                    selection?.kind === group.kind && selection.id === item.id
                  const itemHidden = isHiddenFloorObject(hidden, group.kind, item.id)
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
                        onClick={() => onSelect({ kind: group.kind, id: item.id })}
                      >
                        <span className={itemHidden ? 'text-muted-foreground' : undefined}>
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
              )}
            </section>
          )
        })}
      </div>
    </div>
  )
}
