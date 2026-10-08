import type { ColumnDef } from '@tanstack/react-table'
import { ChevronRight } from 'lucide-react'

import { formatDateTime, formatOptional } from '@/shared/lib'
import { Button } from '@/shared/ui'

import type { OrderedFloor } from '../model/types'

function formatArrayCount(items: string[] | undefined): string {
  return String(items?.length ?? 0)
}

export function createBuildingFloorColumns(
  onOpen: (floorId: string) => void,
): ColumnDef<OrderedFloor>[] {
  return [
    {
      accessorKey: 'order',
      header: '#',
      cell: ({ row }) => (
        <span className="font-mono text-muted-foreground">{row.getValue('order')}</span>
      ),
    },
    {
      accessorKey: 'id',
      header: 'ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">{row.getValue('id')}</span>
      ),
    },
    {
      accessorKey: 'displayableName',
      header: 'Name',
      cell: ({ row }) => (
        <button
          type="button"
          onClick={() => onOpen(row.original.id)}
          className="font-medium text-primary hover:underline"
        >
          {row.getValue('displayableName')}
        </button>
      ),
    },
    {
      accessorKey: 'buildingId',
      header: 'Building ID',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {row.getValue('buildingId')}
        </span>
      ),
    },
    {
      accessorKey: 'elevation',
      header: 'Elevation',
      cell: ({ row }) => formatOptional(row.getValue('elevation')),
    },
    {
      accessorKey: 'width',
      header: 'Width',
      cell: ({ row }) => formatOptional(row.getValue('width')),
    },
    {
      accessorKey: 'height',
      header: 'Height',
      cell: ({ row }) => formatOptional(row.getValue('height')),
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
      header: 'Graph points',
      accessorFn: (row) => formatArrayCount(row.graph),
    },
    {
      id: 'gpsAltitude',
      header: 'GPS altitude',
      accessorFn: (row) => row.gps?.altitude,
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.gps ? `${formatOptional(row.original.gps.altitude)} m` : '—'}
        </span>
      ),
    },
    {
      accessorKey: 'author',
      header: 'Author',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {formatOptional(row.getValue('author'))}
        </span>
      ),
    },
    {
      accessorKey: 'lastUpdatedBy',
      header: 'Updated by',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          {formatOptional(row.getValue('lastUpdatedBy'))}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {formatDateTime(row.getValue('createdAt'))}
        </span>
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
        <Button variant="ghost" size="sm" onClick={() => onOpen(row.original.id)}>
          Open
          <ChevronRight className="size-4" />
        </Button>
      ),
    },
  ]
}
