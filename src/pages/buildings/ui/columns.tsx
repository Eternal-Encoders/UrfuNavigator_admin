import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight, FolderOpen } from 'lucide-react'

import type { Building } from '@/entities/building'
import { formatCoordinates, formatDateTime } from '@/shared/lib'
import { Button } from '@/shared/ui'

export function createBuildingColumns(
  onOpen: (buildingId: string) => void,
): ColumnDef<Building>[] {
  return [
    {
      accessorKey: 'displayableName',
      header: 'Building',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => onOpen(row.original.id)}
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
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onOpen(row.original.id)}
        >
          Open
          <ChevronRight className="size-4" />
        </Button>
      ),
    },
  ]
}
