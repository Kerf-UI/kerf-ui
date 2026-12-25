// A command palette on a native <dialog>: shortcut, filter with ranking, keyboard, and a dot that
// hops to the active row. It draws the rows itself, once per set of items, so React, Svelte and
// plain pages share it word for word. No framework code.

export type CommandItem = {
  label: string
  /** A link: the row is a real anchor, so opening it in a new tab works. */
  href?: string
  /** Heading the row sits under while nothing is typed; shown beside it while searching. */
  group?: string
  /** Other words that find it. */
  keywords?: string
  /** Called when the row is chosen, before a link is followed. */
  onSelect?: () => void
}

export type CommandPaletteClasses = {
  group: string
  option: string
  label: string
  meta: string
}

export type CommandPaletteOptions = {
  items: CommandItem[]
  /** The letter that opens it with Cmd or Ctrl. An empty string turns the shortcut off. */
  shortcut: string
  classes: CommandPaletteClasses
  /** Called with the chosen item. */
  onSelect?: (item: CommandItem) => void
  onOpenChange?: (open: boolean) => void
}

type Row = { item: CommandItem; el: HTMLElement; meta: HTMLElement; text: string; words: string }

const HOP_MS = 260
const HOP_EASE = 'cubic-bezier(0.3, 1.25, 0.4, 1)'

const fold = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()

/** How well a row answers the query: 0 is not at all. Every word typed has to be found. */
function score(row: Row, words: string[]) {
  let total = 0
  for (const word of words) {
    const at = row.text.indexOf(word)
    if (at === 0) total += 4
    else if (at > 0) total += row.text[at - 1] === ' ' ? 3 : 2
    else if (row.words.includes(word)) total += 1
    else return 0
  }
  // Of two rows as good, the shorter name is the closer answer.
  return total + 1 / (1 + row.text.length)
}

let serial = 0

export function createCommandPalette(dialog: HTMLDialogElement, initial: CommandPaletteOptions) {
  let options = initial
  const input = dialog.querySelector<HTMLInputElement>('[data-cp-input]')!
  const list = dialog.querySelector<HTMLElement>('[data-cp-list]')!
  const empty = dialog.querySelector<HTMLElement>('[data-cp-empty]')!
  const dot = dialog.querySelector<HTMLElement>('[data-cp-dot]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const id = `kerf-cp-${++serial}`
  const abort = new AbortController()
  const { signal } = abort

  let rows: Row[] = []
  let groups: { el: HTMLElement; name: string }[] = []
  let shown: Row[] = []
  let active = -1
  let dotY: number | undefined

  list.id ||= `${id}-list`
  input.setAttribute('aria-controls', list.id)

  function build() {
    list.replaceChildren(dot)
    groups = []
    rows = options.items.map((item, i) => {
      const el = document.createElement(item.href ? 'a' : 'div')
      if (item.href) (el as HTMLAnchorElement).href = item.href
      el.id = `${id}-${i}`
      el.tabIndex = -1
      el.className = options.classes.option
      el.setAttribute('role', 'option')
      el.setAttribute('aria-selected', 'false')
      const label = document.createElement('span')
      label.className = options.classes.label
      label.textContent = item.label
      const meta = document.createElement('span')
      meta.className = options.classes.meta
      meta.textContent = item.group ?? ''
      el.append(label, meta)
      return {
        item,
        el,
        meta,
        text: fold(item.label),
        words: fold(`${item.group ?? ''} ${item.keywords ?? ''}`),
      }
    })
    for (const { item } of rows) {
      if (!item.group || groups.some((group) => group.name === item.group)) continue
      const el = document.createElement('div')
      el.className = options.classes.group
      el.setAttribute('role', 'presentation')
      el.textContent = item.group
      groups.push({ el, name: item.group })
    }
  }

  function filter() {
    const words = fold(input.value).split(/\s+/).filter(Boolean)
    const fragment = document.createDocumentFragment()
    if (words.length > 0) {
      shown = rows
        .map((row) => ({ row, rank: score(row, words) }))
        .filter(({ rank }) => rank > 0)
        .sort((a, b) => b.rank - a.rank)
        .map(({ row }) => row)
      for (const row of shown) fragment.append(row.el)
    } else {
      const loose = rows.filter((row) => !row.item.group)
      shown = [...loose]
      for (const row of loose) fragment.append(row.el)
      for (const group of groups) {
        const own = rows.filter((row) => row.item.group === group.name)
        fragment.append(group.el, ...own.map((row) => row.el))
        shown.push(...own)
      }
    }
    for (const row of rows) row.meta.hidden = words.length === 0
    list.replaceChildren(dot, fragment)
    empty.hidden = shown.length > 0
    list.scrollTop = 0
    dotY = undefined
    setActive(shown.length > 0 ? 0 : -1, false)
  }

  function setActive(next: number, scroll = true) {
    shown[active]?.el.setAttribute('aria-selected', 'false')
    for (const row of rows) if (row.el.ariaSelected === 'true') row.el.ariaSelected = 'false'
    active = next
    const row = shown[next]
    dot.hidden = !row
    if (!row) {
      input.removeAttribute('aria-activedescendant')
      return
    }
    row.el.setAttribute('aria-selected', 'true')
    input.setAttribute('aria-activedescendant', row.el.id)
    if (scroll) row.el.scrollIntoView({ block: 'nearest' })
    const y = row.el.offsetTop + row.el.offsetHeight / 2
    const from = dotY
    dotY = y
    dot.style.transform = `translateY(${y}px)`
    if (from === undefined || from === y || reduced.matches) return
    // Off the old row, small, in a little arc, onto the new one.
    dot.animate(
      [
        { transform: `translateY(${from}px) scale(1)` },
        { transform: `translate(-5px, ${(from + y) / 2}px) scale(0.5)`, offset: 0.45 },
        { transform: `translateY(${y}px) scale(1)` },
      ],
      { duration: HOP_MS, easing: HOP_EASE },
    )
  }

  function choose(row: Row | undefined) {
    if (!row) return
    row.item.onSelect?.()
    options.onSelect?.(row.item)
    close()
  }

  function open() {
    if (dialog.open) return
    input.value = ''
    dialog.showModal()
    filter()
    input.focus()
    options.onOpenChange?.(true)
  }
  function close() {
    if (dialog.open) dialog.close()
  }

  build()
  dialog.addEventListener('close', () => options.onOpenChange?.(false), { signal })
  // The dialog's own box is the backdrop's: a press that lands on it, not in the panel, closes.
  dialog.addEventListener('click', (e) => e.target === dialog && close(), { signal })
  input.addEventListener('input', filter, { signal })
  input.addEventListener(
    'keydown',
    (e) => {
      const last = shown.length - 1
      if (last < 0) return
      const next = {
        ArrowDown: active >= last ? 0 : active + 1,
        ArrowUp: active <= 0 ? last : active - 1,
        PageDown: Math.min(last, active + 8),
        PageUp: Math.max(0, active - 8),
      }[e.key]
      if (next !== undefined) {
        e.preventDefault()
        setActive(next)
      } else if (e.key === 'Enter' && !e.isComposing) {
        e.preventDefault()
        // A link is followed by its own click, with whatever keys are held.
        const row = shown[active]
        row?.el.dispatchEvent(
          new MouseEvent('click', {
            bubbles: true,
            cancelable: true,
            metaKey: e.metaKey,
            ctrlKey: e.ctrlKey,
          }),
        )
      }
    },
    { signal },
  )
  const rowOf = (e: Event) => {
    const el = (e.target as Element).closest('[role="option"]')
    return shown.findIndex((row) => row.el === el)
  }
  // why: pointermove, not pointerover: a list scrolling under a still pointer picks nothing.
  list.addEventListener(
    'pointermove',
    (e) => {
      const index = rowOf(e)
      if (index >= 0 && index !== active) setActive(index, false)
    },
    { signal },
  )
  list.addEventListener('click', (e) => choose(shown[rowOf(e)]), { signal })
  document.addEventListener(
    'keydown',
    (e) => {
      if (!options.shortcut || e.key.toLowerCase() !== options.shortcut) return
      if (!(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return
      e.preventDefault()
      if (dialog.open) close()
      else open()
    },
    { signal },
  )

  return {
    open,
    close,
    update(next: CommandPaletteOptions) {
      const rebuild = next.items !== options.items
      options = next
      if (!rebuild) return
      build()
      if (dialog.open) filter()
    },
    destroy() {
      abort.abort()
      close()
    },
  }
}
