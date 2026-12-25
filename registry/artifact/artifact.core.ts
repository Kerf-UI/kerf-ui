// What the React and the Svelte component share: no framework code.
// Every version of the file is laid into ONE list of lines, each knowing when it came in and when it
// went out. Going from a version to another only changes the state of the lines, so CSS can open and
// close them, and a line that stays does not move.

export type ArtifactVersion = {
  id: string
  /** Short name on the ruler, such as "v3". */
  label: string
  /** Text or code to show, copy and download. */
  content?: string | undefined
  /** Address of a picture, for a version that is an image. */
  imageUrl?: string | undefined
  /** Address of the file, when it is not the text itself. */
  downloadUrl?: string | undefined
  /** What changed, in a line. */
  description?: string | undefined
  /** Who made it. */
  by?: string | undefined
  /** When, already written out. */
  time?: string | undefined
}

type Kind = 'heading' | 'quote' | 'item' | 'code' | 'dim'
export type Line = {
  id: string
  /** The space it starts with, kept apart so it is never struck through. */
  indent: string
  text: string
  kind?: Kind | undefined
  /** The first version that has it, and the first that no longer does. */
  from: number
  to: number
}

/** Above this many comparisons the changed part is taken as rewritten, to stay instant. */
const LIMIT = 4_000_000

/** For each new line, the old line it is, or -1. Lines are matched in order. */
function match(a: string[], b: string[]) {
  const kept = new Array<number>(b.length).fill(-1)
  let start = 0
  let endA = a.length
  let endB = b.length
  while (start < endA && start < endB && a[start] === b[start]) kept[start] = start++
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) kept[--endB] = --endA
  const n = endA - start
  const m = endB - start
  if (n * m > LIMIT) return kept
  const width = m + 1
  const table = new Uint32Array((n + 1) * width)
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      table[i * width + j] =
        a[start + i] === b[start + j]
          ? table[(i + 1) * width + j + 1]! + 1
          : Math.max(table[(i + 1) * width + j]!, table[i * width + j + 1]!)
  for (let i = 0, j = 0; i < n && j < m;) {
    if (a[start + i] === b[start + j]) kept[start + j++] = start + i++
    else if (table[(i + 1) * width + j]! >= table[i * width + j + 1]!) i++
    else j++
  }
  return kept
}

const splitLines = (text: string) => text.replace(/\r?\n$/, '').split(/\r?\n/)

function kindsOf(lines: string[], markdown: boolean): (Kind | undefined)[] {
  let fenced = false
  return lines.map((line) => {
    if (!markdown) return /^\s*(\/\/|\/\*+|\*\/?|--|#)(\s|$)/.test(line) ? 'dim' : undefined
    if (/^\s*```/.test(line)) return ((fenced = !fenced), 'dim')
    if (fenced) return 'code'
    if (/^#{1,6}\s/.test(line)) return 'heading'
    if (/^>\s?/.test(line)) return 'quote'
    return /^\s*([-*+]|\d+\.)\s/.test(line) ? 'item' : undefined
  })
}

/** Lays the texts, oldest first, into one list of lines. */
export function mergeTexts(texts: string[], markdown: boolean): Line[] {
  let all: Line[] = []
  texts.forEach((text, version) => {
    const next = splitLines(text)
    const kinds = kindsOf(next, markdown)
    const alive = all.filter((line) => line.to === Infinity)
    const kept = match(
      alive.map((line) => line.indent + line.text),
      next,
    )
    // New lines go right before the next one that stays, so after the ones they replace.
    const before = new Map<Line | undefined, Line[]>()
    const staying = new Set<Line>()
    let waiting: Line[] = []
    kept.forEach((at, i) => {
      if (at < 0) {
        waiting.push({
          id: `${version}-${i}`,
          indent: next[i]!.slice(0, next[i]!.length - next[i]!.trimStart().length),
          text: next[i]!.trimStart(),
          kind: kinds[i],
          from: version,
          to: Infinity,
        })
        return
      }
      staying.add(alive[at]!)
      before.set(alive[at], waiting)
      waiting = []
    })
    before.set(undefined, waiting)
    all = [
      ...all.flatMap((line) => {
        if (line.to === Infinity && !staying.has(line)) line.to = version
        return [...(before.get(line) ?? []), line]
      }),
      ...before.get(undefined)!,
    ]
  })
  return all
}

/** How a line shows in a version. Nothing means it is not there. */
export function stateOf({ from, to }: Line, at: number, marked: boolean) {
  if (from <= at && at < to) return marked && at > 0 && from === at ? 'added' : 'kept'
  return marked && to === at ? 'removed' : undefined
}

type Piece = { text: string; as?: 'strong' | 'code' }

/** Cuts a line of text into plain, strong and code pieces. The marks themselves are left out. */
export function pieces({ text, kind }: Line, markdown: boolean): Piece[] {
  if (!markdown || kind === 'code' || kind === 'dim') return [{ text }]
  const bare =
    kind === 'heading'
      ? text.replace(/^#+\s+/, '')
      : kind === 'quote'
        ? text.replace(/^>\s?/, '')
        : text.replace(/^[-*+]\s/, '• ')
  return bare
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/)
    .filter(Boolean)
    .map((part) =>
      /^\*\*.+\*\*$/.test(part)
        ? { text: part.slice(2, -2), as: 'strong' }
        : /^`.+`$/.test(part)
          ? { text: part.slice(1, -1), as: 'code' }
          : { text: part },
    )
}

/** Everything the markup needs about the version on show. */
export function readVersion(
  versions: ArtifactVersion[],
  lines: Line[],
  value: string | undefined,
  markdown: boolean,
) {
  const found = versions.findIndex(({ id }) => id === value)
  const index = Math.max(0, found)
  const version = versions[index]
  const text = version?.content
  // The place of this version among the ones made of text.
  const at =
    text === undefined
      ? -1
      : versions.slice(index + 1).filter((v) => v.content !== undefined).length
  const words = text?.split(/\s+/).filter(Boolean).length ?? 0
  const count = text === undefined ? 0 : splitLines(text).length
  return {
    version,
    /** Place on the ruler, the oldest version first. */
    place: versions.length - 1 - index,
    at,
    before: at > 0 ? versions.slice(index + 1).find((v) => v.content !== undefined) : undefined,
    added: at > 0 ? lines.filter((line) => line.from === at).length : 0,
    removed: at > 0 ? lines.filter((line) => line.to === at).length : 0,
    length:
      text === undefined
        ? undefined
        : markdown
          ? `${Math.max(1, Math.round(words / 230))} min read`
          : `${count} ${count === 1 ? 'line' : 'lines'}`,
  }
}

export const isMarkdown = (name: string, mimeType?: string) =>
  /\.(md|mdx|markdown)$/i.test(name) || mimeType?.split(';')[0] === 'text/markdown'

export const extensionOf = (name: string) => name.match(/\.([a-z0-9]{1,4})$/i)?.[1]?.toLowerCase()

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export function saveFile(name: string, version: ArtifactVersion, type = 'text/plain') {
  const link = document.createElement('a')
  link.download = name
  // Another site may refuse the download and open the file: not in place of this page.
  link.target = '_blank'
  const address = version.downloadUrl ?? version.imageUrl
  link.href = address ?? URL.createObjectURL(new Blob([version.content ?? ''], { type }))
  link.click()
  if (!address) setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

/** From here on, lines that are written open instead of just being there. */
export function settle(body: HTMLElement | null | undefined) {
  if (!body) return
  // Reading the height makes the browser style the first lines before the mark is set.
  body.toggleAttribute('data-settled', body.offsetHeight >= 0)
}

/** Once the lines have opened and closed, brings the first change into view if it is not. */
export async function showFirstChange(body: HTMLElement | null | undefined) {
  if (!body) return
  await new Promise(requestAnimationFrame)
  await Promise.allSettled(body.getAnimations({ subtree: true }).map((run) => run.finished))
  const line = body.querySelector<HTMLElement>('[data-state="added"], [data-state="removed"]')
  if (!line) return
  const top = line.offsetTop
  if (top >= body.scrollTop && top < body.scrollTop + body.clientHeight - 40) return
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  body.scrollTo({ top: top - body.clientHeight / 3, behavior: calm ? 'auto' : 'smooth' })
}
