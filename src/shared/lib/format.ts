export function orderByIds<T extends { id: string }>(
  items: T[],
  ids: string[],
): (T & { order: number })[] {
  const itemById = new Map(items.map((item) => [item.id, item]))

  return ids.flatMap((id, index) => {
    const item = itemById.get(id)
    return item ? [{ ...item, order: index + 1 }] : []
  })
}

export function formatCoordinates(
  latitude?: number | null,
  longitude?: number | null,
): string {
  if (
    latitude == null ||
    longitude == null ||
    Number.isNaN(latitude) ||
    Number.isNaN(longitude)
  ) {
    return '—'
  }

  return `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) {
    return '—'
  }

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function formatOptional(
  value: string | number | null | undefined,
): string {
  if (value == null || value === '') {
    return '—'
  }

  return String(value)
}

export function formatCount(items: string[] | null | undefined): string {
  if (!items?.length) {
    return '0'
  }

  return String(items.length)
}
