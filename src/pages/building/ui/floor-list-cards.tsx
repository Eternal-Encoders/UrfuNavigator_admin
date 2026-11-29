import { useMemo, useState } from 'react'
import { ChevronRight, MapPinned, Pencil, Trash2 } from 'lucide-react'

import { formatOptional } from '@/shared/lib'
import { Button, Input } from '@/shared/ui'

import type { OrderedFloor } from '../model/types'

interface FloorListCardsProps {
  floors: OrderedFloor[]
  onOpen: (floorId: string) => void
  onGps: (floorId: string) => void
  onEdit: (floor: OrderedFloor) => void
  onDelete: (floor: OrderedFloor) => void
}

export function FloorListCards({
  floors,
  onOpen,
  onGps,
  onEdit,
  onDelete,
}: FloorListCardsProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) {
      return floors
    }
    return floors.filter((floor) =>
      (floor.displayableName || floor.id).toLowerCase().includes(needle),
    )
  }, [floors, query])

  return (
    <div className="space-y-3">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search floors…"
        aria-label="Search floors"
      />
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No floors match “{query.trim()}”.
        </p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((floor) => {
            const name = floor.displayableName || floor.id
            const roomCount = floor.rooms?.length ?? 0
            const serviceCount = floor.services?.length ?? 0
            const graphCount = floor.graph?.length ?? 0
            const gpsLabel = floor.gps
              ? `${formatOptional(floor.gps.altitude)} m`
              : '—'

            return (
              <li
                key={floor.id}
                className="rounded-xl border border-border/80 bg-card p-3 shadow-xs"
              >
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => onOpen(floor.id)}
                >
                  <p className="truncate font-medium text-foreground">{name}</p>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    elev {formatOptional(floor.elevation)} ·{' '}
                    {formatOptional(floor.width)}×{formatOptional(floor.height)} ·{' '}
                    {roomCount}/{serviceCount}/{graphCount} · GPS {gpsLabel}
                  </p>
                </button>
                <div className="mt-3 flex items-center gap-1">
                  <Button
                    size="sm"
                    className="min-h-10 flex-1"
                    onClick={() => onOpen(floor.id)}
                  >
                    Open
                    <ChevronRight className="size-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10"
                    aria-label={`Edit ${name}`}
                    onClick={() => onEdit(floor)}
                  >
                    <Pencil />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10"
                    aria-label={`GPS ${name}`}
                    onClick={() => onGps(floor.id)}
                  >
                    <MapPinned />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="size-10"
                    aria-label={`Delete ${name}`}
                    onClick={() => onDelete(floor)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
