import type { ColumnDef } from '@tanstack/react-table'
import { Pencil, Trash2 } from 'lucide-react'

import { formatDateTime, formatOptional } from '@/shared/lib'
import { Button } from '@/shared/ui'

import type { OrderedColorSchema } from '../model/types'

function collectThemeColors(schema: OrderedColorSchema): string[] {
  const colors = new Set<string>()

  if (schema.accentColor) {
    colors.add(schema.accentColor)
  }

  for (const theme of [schema.whiteColorTheme, schema.darkColorTheme]) {
    if (!theme) {
      continue
    }

    for (const value of [
      theme.buildingBorder,
      theme.buildingFill,
      theme.buildingBackground,
      theme.roomBorder,
      theme.roomFill,
      theme.roomText,
    ]) {
      if (value) {
        colors.add(value)
      }
    }
  }

  return [...colors]
}

export function createColorSchemaColumns(actions: {
  onEdit: (schema: OrderedColorSchema) => void
  onDelete: (schema: OrderedColorSchema) => void
}): ColumnDef<OrderedColorSchema>[] {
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
      <span className="font-medium">{row.getValue('displayableName')}</span>
    ),
  },
  {
    accessorKey: 'accentColor',
    header: 'Accent',
    cell: ({ row }) => {
      const color = row.getValue('accentColor') as string
      if (!color) {
        return '—'
      }

      return (
        <span className="inline-flex items-center gap-2">
          <span
            className="size-4 rounded-full border"
            style={{ backgroundColor: color }}
          />
          <span className="font-mono text-xs text-muted-foreground">{color}</span>
        </span>
      )
    },
  },
  {
    id: 'whiteTheme',
    header: 'White theme',
    cell: ({ row }) => {
      const colors = collectThemeColors(row.original).slice(0, 4)
      return (
        <div className="flex flex-wrap gap-1">
          {colors.map((color) => (
            <span
              key={`white-${color}`}
              title={color}
              className="size-4 rounded-full border"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      )
    },
  },
  {
    id: 'darkTheme',
    header: 'Dark theme',
    cell: ({ row }) => {
      const theme = row.original.darkColorTheme
      const colors = [
        theme?.buildingBorder,
        theme?.buildingFill,
        theme?.roomFill,
        theme?.roomText,
      ].filter((color): color is string => Boolean(color))

      return (
        <div className="flex flex-wrap gap-1">
          {colors.length > 0 ? (
            colors.map((color) => (
              <span
                key={`dark-${color}`}
                title={color}
                className="size-4 rounded-full border"
                style={{ backgroundColor: color }}
              />
            ))
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </div>
      )
    },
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
        </div>
      )
    },
  },
  ]
}
