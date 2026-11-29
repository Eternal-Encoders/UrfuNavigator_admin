import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight, FolderOpen, Trash2 } from 'lucide-react'

import type { Building } from '@/entities/building'
import { formatCoordinates, formatDateTime } from '@/shared/lib'
import { Button } from '@/shared/ui'

export function createBuildingColumns(actions: {
  onOpen: (buildingId: string) => void
  onDelete: (building: Building) => void
}): ColumnDef<Building>[] {
  return [
    {
      accessorKey: 'displayableName',
      header: 'Building',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => actions.onOpen(row.original.id)}
          className="flex items-center gap-2 font-medium text-primary hover:underline"
        >
          <FolderOpen className="size-4 shrink-0" />
          {row.getValue('displayableName')}
        </button>
      ),
    },
    {
      id: 'coordinates',
      header: 'Coordinates',
      accessorFn: (row) => formatCoordinates(row.latitude, row.longitude),
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {formatCoordinates(row.original.latitude, row.original.longitude)}
        </span>
      ),
    },
    {
      accessorKey: 'url',
      header: 'URL',
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.getValue('url') || '—'}</span>
      ),
    },
    {
      id: 'colorSchemasCount',
      header: 'Color schemas',
      accessorFn: (row) => row.colorSchemes?.length ?? 0,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.colorSchemes?.length ?? 0}
        </span>
      ),
    },
    {
      id: 'floorsCount',
      header: 'Floors',
      accessorFn: (row) => row.floors?.length ?? 0,
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.floors?.length ?? 0}</span>
      ),
    },
    {
      accessorKey: 'updatedAt',
      header: 'Updated',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatDateTime(row.getValue('updatedAt'))}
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
              aria-label={`Delete ${name}`}
              onClick={() => actions.onDelete(row.original)}
            >
              <Trash2 />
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
