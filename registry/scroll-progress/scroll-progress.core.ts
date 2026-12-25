// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

/** What to follow: the page, the nearest scrollable ancestor, an element, or a CSS selector. */
export type ScrollProgressContainer = 'window' | 'parent' | HTMLElement | string

export type ScrollProgressOptions = { container: ScrollProgressContainer }

function isScrollable(el: Element) {
  const { overflowY } = getComputedStyle(el)
  return /(auto|scroll|overlay)/.test(overflowY)
}

function resolve(root: HTMLElement, container: ScrollProgressContainer): HTMLElement | null {
  if (container === 'window') return null
  if (container === 'parent') {
    for (let el = root.parentElement; el; el = el.parentElement) if (isScrollable(el)) return el
    return null
  }
  if (typeof container === 'string') return document.querySelector<HTMLElement>(container)
  return container
}

// One frame callback for every bar on the page: scroll events only mark a bar dirty, and the
// reads and writes happen together, once per frame, so they never interleave.
const dirty = new Set<() => void>()
let frame = 0
function flush() {
  frame = 0
  for (const run of dirty) run()
  dirty.clear()
}
function schedule(run: () => void) {
  dirty.add(run)
  if (!frame) frame = requestAnimationFrame(flush)
}

/** Scales the bar from 0 to 1 as the scroller goes from top to bottom. */
export function createScrollProgress(root: HTMLElement, initial: ScrollProgressOptions) {
  let stop = () => {}
  let last = -1

  const attach = (options: ScrollProgressOptions) => {
    stop()
    const scroller = resolve(root, options.container)
    const target: HTMLElement | Window = scroller ?? window
    const measure = () => {
      const el = scroller ?? document.documentElement
      const max = el.scrollHeight - el.clientHeight
      const top = scroller ? scroller.scrollTop : window.scrollY
      // why: a bar 3px tall gains nothing from more than 4 decimals; skip identical writes.
      const progress = max > 0 ? Math.round(Math.min(1, Math.max(0, top / max)) * 1e4) / 1e4 : 0
      if (progress === last) return
      last = progress
      root.style.transform = `scaleX(${progress})`
    }
    const queue = () => schedule(measure)
    target.addEventListener('scroll', queue, { passive: true })
    const resize = new ResizeObserver(queue)
    resize.observe(scroller ?? document.documentElement)
    measure()
    stop = () => {
      target.removeEventListener('scroll', queue)
      resize.disconnect()
      dirty.delete(measure)
    }
  }

  attach(initial)
  let current = initial.container

  return {
    update(next: ScrollProgressOptions) {
      if (next.container === current) return
      current = next.container
      attach(next)
    },
    destroy() {
      stop()
    },
  }
}
