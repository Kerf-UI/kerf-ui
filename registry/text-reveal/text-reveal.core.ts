// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type TextRevealOptions = {
  /** Height of the scroll track, as a multiple of the visible height. */
  length: number
}

/** Share of the track the words take to appear; the rest holds the finished sentence. */
const REVEAL_SHARE = 0.85

/** The nearest ancestor that scrolls on its own, or null when the page itself scrolls. */
function findScroller(el: HTMLElement): HTMLElement | null {
  for (let node = el.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

// The progress is quantised to a thousandth and written from a table of ready-made strings,
// so a frame allocates nothing, and a scroll that changes nothing visible writes nothing.
const STEPS = 1000
let labels: string[] | undefined
const label = (k: number) => {
  if (!labels) labels = Array.from({ length: STEPS + 1 }, (_, i) => (i / STEPS).toFixed(3))
  return labels[k]
}

/**
 * Writes the scroll progress of `root` into `--kerf-p` (0 to 1), and sizes the
 * track to the visible height of the nearest scrolling ancestor, or of the window.
 * The words do the rest in CSS, so a frame costs one style write. The scroll
 * listener only exists while the track is on (or just next to) the screen.
 */
export function createTextReveal(root: HTMLElement, initial: TextRevealOptions) {
  let options = initial
  const scroller = findScroller(root)
  const target: HTMLElement | Window = scroller ?? window
  let view = 0
  let frame = 0
  let step = -1
  let listening = false

  const render = () => {
    frame = 0
    const top = scroller ? scroller.getBoundingClientRect().top + scroller.clientTop : 0
    const rect = root.getBoundingClientRect()
    const travel = rect.height - view
    const raw = travel > 0 ? (top - rect.top) / travel : 1
    const progress = Math.min(1, Math.max(0, raw / REVEAL_SHARE))
    const k = Math.round(progress * STEPS)
    if (k === step) return
    step = k
    root.style.setProperty('--kerf-p', label(k))
  }

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(render)
  }

  const measure = () => {
    view = scroller ? scroller.clientHeight : window.innerHeight
    root.style.setProperty('--kerf-reveal-view', `${view}px`)
    root.style.setProperty('--kerf-reveal-track', `${view * options.length}px`)
    step = -1
    render()
  }

  const listen = (on: boolean) => {
    if (on === listening) return
    listening = on
    if (on) target.addEventListener('scroll', schedule, { passive: true })
    else target.removeEventListener('scroll', schedule)
  }

  const resizeObserver = scroller ? new ResizeObserver(measure) : null
  resizeObserver?.observe(scroller!)
  if (!scroller) window.addEventListener('resize', measure)
  const near = new IntersectionObserver(
    ([entry]) => {
      listen(entry.isIntersecting)
      if (entry.isIntersecting) schedule()
    },
    { rootMargin: '50% 0px' },
  )
  near.observe(root)
  listen(true)
  measure()

  return {
    update(next: TextRevealOptions) {
      const changed = next.length !== options.length
      options = next
      if (changed) measure()
    },
    destroy() {
      cancelAnimationFrame(frame)
      listen(false)
      near.disconnect()
      window.removeEventListener('resize', measure)
      resizeObserver?.disconnect()
      for (const name of ['--kerf-p', '--kerf-reveal-view', '--kerf-reveal-track']) {
        root.style.removeProperty(name)
      }
    },
  }
}
