import { useMemo, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'

import { Button, Input } from '@/shared/ui'

import type { OrderedColorSchema } from '../model/types'

interface SchemaListCardsProps {
  schemas: OrderedColorSchema[]
  onEdit: (schema: OrderedColorSchema) => void
  onDelete: (schema: OrderedColorSchema) => void
}

function themeDots(
  theme: OrderedColorSchema['whiteColorTheme'] | OrderedColorSchema['darkColorTheme'],
): string[] {
  if (!theme) {
    return []
  }
  return [
    theme.buildingBorder,
    theme.buildingFill,
    theme.roomFill,
    theme.roomText,
  ].filter((color): color is string => Boolean(color))
}

export function SchemaListCards({
  schemas,
  onEdit,
  onDelete,
}: SchemaListCardsProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) {
      return schemas
    }
    return schemas.filter((schema) =>
      (schema.displayableName || schema.id).toLowerCase().includes(needle),
    )
  }, [query, schemas])

  return (
    <div className="space-y-3">
      <Input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search schemas…"
        aria-label="Search schemas"
      />
      {filtered.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No schemas match “{query.trim()}”.
        </p>
      ) : (
        <ul className="space-y-2">
          {filtered.map((schema) => {
            const name = schema.displayableName || schema.id
            const white = themeDots(schema.whiteColorTheme).slice(0, 4)
            const dark = themeDots(schema.darkColorTheme).slice(0, 4)

            return (
              <li
                key={schema.id}
                className="rounded-xl border border-border/80 bg-card p-3 shadow-xs"
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      {schema.accentColor ? (
                        <span
                          className="size-4 shrink-0 rounded-full border"
                          style={{ backgroundColor: schema.accentColor }}
                          title={schema.accentColor}
                        />
                      ) : null}
                      <p className="truncate font-medium text-foreground">{name}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        White
                        {white.length > 0 ? (
                          white.map((color) => (
                            <span
                              key={`w-${schema.id}-${color}`}
                              className="size-3 rounded-full border"
                              style={{ backgroundColor: color }}
                            />
                          ))
                        ) : (
                          <span>—</span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        Dark
                        {dark.length > 0 ? (
                          dark.map((color) => (
                            <span
                              key={`d-${schema.id}-${color}`}
                              className="size-3 rounded-full border"
                              style={{ backgroundColor: color }}
                            />
                          ))
                        ) : (
                          <span>—</span>
                        )}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-10"
                      aria-label={`Edit ${name}`}
                      onClick={() => onEdit(schema)}
                    >
                      <Pencil />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="size-10"
                      aria-label={`Delete ${name}`}
                      onClick={() => onDelete(schema)}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
