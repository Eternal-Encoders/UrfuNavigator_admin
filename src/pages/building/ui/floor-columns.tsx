import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight, MapPinned, Pencil, Trash2 } from 'lucide-react'

import { formatOptional } from '@/shared/lib'
import { Button } from '@/shared/ui'

import type { OrderedFloor } from '../model/types'

function formatArrayCount(items: string[] | undefined): string {
  return String(items?.length ?? 0)
}

export function createBuildingFloorColumns(actions: {
  onOpen: (floorId: string) => void
  onGps: (floorId: string) => void
  onEdit: (floor: OrderedFloor) => void
  onDelete: (floor: OrderedFloor) => void
}): ColumnDef<OrderedFloor>[] {
  return [
    {
      accessorKey: 'order',
      header: '#',
      cell: ({ row }) => (
        <span className="font-mono text-muted-foreground">{row.getValue('order')}</span>
      ),
    },
    {
      accessorKey: 'displayableName',
      header: 'Name',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => actions.onOpen(row.original.id)}
          className="font-medium text-primary hover:underline"
        >
          {row.getValue('displayableName')}
        </button>
      ),
    },
    {
      accessorKey: 'elevation',
      header: 'Elevation',
      cell: ({ row }) => formatOptional(row.getValue('elevation')),
    },
    {
      id: 'size',
      header: 'Size',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatOptional(row.original.width)} × {formatOptional(row.original.height)}
        </span>
      ),
    },
    {
      id: 'rooms',
      header: 'Rooms',
      accessorFn: (row) => formatArrayCount(row.rooms),
    },
    {
      id: 'services',
      header: 'Services',
      accessorFn: (row) => formatArrayCount(row.services),
    },
    {
      id: 'graph',
      header: 'Graph',
      accessorFn: (row) => formatArrayCount(row.graph),
    },
    {
      id: 'gpsAltitude',
      header: 'GPS',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.gps ? `${formatOptional(row.original.gps.altitude)} m` : '—'}
        </span>
      ),
    },
    {
      id: 'actions',
      header: '',
      cell: ({ row }) => {
        const name = row.original.displayableName || row.original.id

        return (
          <div className="flex justify-end gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Edit ${name}`}
              onClick={() => actions.onEdit(row.original)}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Delete ${name}`}
              onClick={() => actions.onDelete(row.original)}
            >
              <Trash2 />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`GPS ${name}`}
              onClick={() => actions.onGps(row.original.id)}
            >
              <MapPinned />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => actions.onOpen(row.original.id)}>
              Open
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )
      },
    },
  ]
}
