// What the React and the Svelte component share: no framework code.

export type StructuredOutputField = {
  /** Where it is in the value, with dots: "address.city", "items.0.sku". */
  path: string
  /** Shown instead of the path. */
  label?: string | undefined
  status: 'valid' | 'invalid' | 'pending'
  /** What is wrong, shown under an invalid field. */
  issue?: string | undefined
}

export function atPath(value: unknown, path: string): unknown {
  return path.split('.').reduce((current, key) => {
    if (current === null || typeof current !== 'object' || !Object.hasOwn(current, key)) return
    return (current as Record<string, unknown>)[key]
  }, value)
}

export type Token = { text: string; as?: 'mark' | 'key' | 'missing' }

/** A value the way JSON writes it, cut into pieces to style. */
export function tokens(value: unknown): Token[] {
  if (value === undefined) return [{ text: 'missing', as: 'missing' }]
  if (value === null || typeof value !== 'object') return [{ text: JSON.stringify(value) ?? '' }]
  const list = Array.isArray(value)
  const entries = Object.entries(value).map(([key, item]) => [
    ...(list
      ? []
      : [
          { text: key, as: 'key' as const },
          { text: ': ', as: 'mark' as const },
        ]),
    ...tokens(item),
  ])
  return [
    { text: list ? '[' : '{ ', as: 'mark' },
    ...entries.flatMap((entry, i) => (i ? [{ text: ', ', as: 'mark' as const }, ...entry] : entry)),
    { text: list ? ']' : ' }', as: 'mark' },
  ]
}

/** Splits "address.city" into what leads to the field and its own name. */
export function nameOf({ label, path }: StructuredOutputField): [lead: string, name: string] {
  if (label) return ['', label]
  const cut = path.lastIndexOf('.') + 1
  return [path.slice(0, cut), path.slice(cut)]
}

export function summary(fields: StructuredOutputField[]) {
  const count = (status: StructuredOutputField['status']) =>
    fields.filter((field) => field.status === status).length
  const invalid = count('invalid')
  const pending = count('pending')
  const checked = fields.length - pending
  return {
    state: !fields.length ? 'empty' : pending ? 'pending' : invalid ? 'invalid' : 'valid',
    text: !fields.length
      ? 'No fields'
      : pending
        ? `Checking ${Math.min(checked + 1, fields.length)} of ${fields.length}`
        : invalid
          ? `${invalid} of ${fields.length} invalid`
          : 'Valid',
    progress: fields.length ? checked / fields.length : 0,
    /** The field being checked: the first one that waits. */
    current: fields.findIndex((field) => field.status === 'pending'),
  }
}

export async function copyJson(value: unknown) {
  try {
    await navigator.clipboard.writeText(JSON.stringify(value, null, 2))
    return true
  } catch {
    return false
  }
}
