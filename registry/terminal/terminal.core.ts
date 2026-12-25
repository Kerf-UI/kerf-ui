// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
//
// It plays the lines inside `root`: every element marked `data-terminal-item`
// is hidden until its turn, then fades in (`span`) or types itself out
// (`typing`: the real text sits in `.kerf-term-source`, the typed copy in
// `[data-terminal-typed]`).

export type TerminalOptions = {
  /** Play the lines one after the other. Otherwise each starts at its own `delay`. */
  sequence: boolean
  /** Wait until the terminal is on screen before playing. */
  startOnView: boolean
}

/** Pause between two lines in a sequence, on top of the line's own delay. */
const GAP = 150
/** How long the fade-in takes (matches the stylesheet). */
const FADE = 300

export function createTerminal(root: HTMLElement, initial: TerminalOptions) {
  let options = initial
  let started = false
  let observer: IntersectionObserver | undefined
  const timers = new Set<number>()
  const items = [...root.querySelectorAll<HTMLElement>('[data-terminal-item]')]
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }
  const number = (item: HTMLElement, key: 'delay' | 'duration', fallback: number) => {
    const value = Number(item.dataset[key])
    return Number.isFinite(value) ? value : fallback
  }
  const textOf = (item: HTMLElement) => item.querySelector('.kerf-term-source')?.textContent ?? ''
  const typedOf = (item: HTMLElement) => item.querySelector<HTMLElement>('[data-terminal-typed]')

  function showAtOnce(item: HTMLElement) {
    item.dataset.state = 'shown'
    const typed = typedOf(item)
    if (typed) typed.textContent = textOf(item)
  }

  /** Reveals one line, then calls `done`. */
  function play(item: HTMLElement, done: () => void) {
    const typed = typedOf(item)
    if (!typed) {
      item.dataset.state = 'shown'
      later(done, FADE)
      return
    }
    const text = textOf(item)
    const speed = number(item, 'duration', 40)
    item.dataset.state = 'typing'
    let count = 0
    const step = () => {
      count++
      typed.textContent = text.slice(0, count)
      if (count < text.length) later(step, speed)
      else {
        item.dataset.state = 'shown'
        done()
      }
    }
    if (text) step()
    else {
      item.dataset.state = 'shown'
      done()
    }
  }

  function runFrom(index: number) {
    const item = items[index]
    if (!item) return
    const wait = number(item, 'delay', 0) + (index > 0 ? GAP : 0)
    later(() => play(item, () => runFrom(index + 1)), wait)
  }

  function start() {
    if (started) return
    started = true
    observer?.disconnect()
    if (reduced.matches) items.forEach(showAtOnce)
    else if (options.sequence) runFrom(0)
    else items.forEach((item) => later(() => play(item, () => {}), number(item, 'delay', 0)))
  }

  function arm() {
    if (started || observer) return
    if (!options.startOnView) return start()
    observer = new IntersectionObserver(
      (entries) => entries.some((e) => e.isIntersecting) && start(),
      { threshold: 0.3 },
    )
    observer.observe(root)
  }

  arm()

  return {
    /** Sequence and start-on-view only matter until the lines have started. */
    update(next: TerminalOptions) {
      options = next
      if (started) return
      observer?.disconnect()
      observer = undefined
      arm()
    },
    destroy() {
      observer?.disconnect()
      timers.forEach((id) => window.clearTimeout(id))
      timers.clear()
    },
  }
}
