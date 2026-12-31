export function formatDate(value: string | null | undefined) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function compactId(id: string) {
  return `${id.slice(0, 8)}…${id.slice(-4)}`
}

export function errorText(error: unknown) {
  return error instanceof Error ? error.message : 'Unexpected error'
}
