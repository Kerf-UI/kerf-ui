// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type WordRotateOptions = {
  /** Time each word stays, in milliseconds. */
  duration: number
}

// One timer and one IntersectionObserver for every WordRotate on the page. Each instance
// says when it is next due; the timer sleeps until the earliest one and wakes the due ones.
type Entry = { due: number; advance: () => void; duration: number; visible: boolean }
const entries = new Set<Entry>()
const byElement = new WeakMap<Element, Entry>()
let timer: ReturnType<typeof setTimeout> | undefined
let viewObserver: IntersectionObserver | undefined
let listening = false
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function sleep() {
  clearTimeout(timer)
  timer = undefined
  if (document.hidden) return
  let next = Infinity
  for (const e of entries) if (e.visible && e.due < next) next = e.due
  if (next !== Infinity) timer = setTimeout(wake, Math.max(0, next - performance.now()))
}

function wake() {
  const now = performance.now()
  for (const e of entries) {
    if (!e.visible || e.due > now + 4) continue
    e.due = now + e.duration
    e.advance()
  }
  sleep()
}

function onVisibilityChange() {
  // A tab coming back starts every wait afresh, so words do not all flip at once.
  if (!document.hidden) {
    const now = performance.now()
    for (const e of entries) e.due = now + e.duration
  }
  sleep()
}

function join(el: Element, entry: Entry) {
  byElement.set(el, entry)
  entries.add(entry)
  viewObserver ??= new IntersectionObserver((list) => {
    for (const item of list) {
      const e = byElement.get(item.target)
      if (!e) continue
      if (item.isIntersecting && !e.visible) e.due = performance.now() + e.duration
      e.visible = item.isIntersecting
    }
    sleep()
  })
  viewObserver.observe(el)
  if (!listening) {
    listening = true
    document.addEventListener('visibilitychange', onVisibilityChange)
  }
}

function leave(el: Element, entry: Entry) {
  entries.delete(entry)
  byElement.delete(el)
  viewObserver?.unobserve(el)
  if (!entries.size && listening) {
    listening = false
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }
  sleep()
}

/**
 * Passes the `active` state from one `[data-word]` child of `root` to the next,
 * and `leaving` to the one it replaces; CSS moves them. A step touches at most
 * three elements. Stops off screen, in a hidden tab and under reduced motion,
 * which leaves the first word in place.
 */
export function createWordRotate(root: HTMLElement, initial: WordRotateOptions) {
  let options = initial
  let words: HTMLElement[] = []
  let index = 0
  let leaving = -1

  const entry: Entry = {
    due: performance.now() + options.duration,
    duration: options.duration,
    visible: true,
    advance() {
      const count = words.length
      if (count < 2) return
      if (leaving >= 0) words[leaving].dataset.state = 'idle'
      leaving = index
      words[leaving].dataset.state = 'leaving'
      index = (index + 1) % count
      words[index].dataset.state = 'active'
    },
  }

  /** Reads the words again and shows the first, for when the list changed. */
  function reset() {
    words = Array.from(root.querySelectorAll<HTMLElement>('[data-word]'))
    index = 0
    leaving = -1
    words.forEach((el, i) => {
      el.dataset.state = i === 0 ? 'active' : 'idle'
    })
    entry.due = performance.now() + entry.duration
  }

  words = Array.from(root.querySelectorAll<HTMLElement>('[data-word]'))
  if (!reduced()) join(root, entry)

  return {
    update(next: WordRotateOptions) {
      if (next.duration === options.duration) return
      options = next
      entry.duration = next.duration
      entry.due = performance.now() + next.duration
      sleep()
    },
    reset,
    destroy() {
      leave(root, entry)
    },
  }
}
