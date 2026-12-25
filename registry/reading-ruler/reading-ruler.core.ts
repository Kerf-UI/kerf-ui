// The engine behind both the React and the Svelte component: no framework code.

export type ReadingRulerOptions = {
  /** How dark the lines outside the ruler get, from 0 to 1. */
  dim: number
  /** Lines visible through the ruler. */
  span: number
}

// The Kerf spring, as stiffness and damping: a slight overshoot, settled in about 400 ms.
const STIFFNESS = 500
const DAMPING = 31

type Ruler = { step(dt: number): boolean; live: boolean }

// One ticker for every ruler on the page. It runs only while a band is still travelling.
const live: Ruler[] = []
let frame = 0
let last = 0

function loop(now: number) {
  const dt = Math.min((now - last) / 1000, 1 / 30)
  last = now
  for (let i = live.length - 1; i >= 0; i -= 1) {
    const ruler = live[i]!
    if (!ruler.step(dt)) {
      ruler.live = false
      live[i] = live[live.length - 1]!
      live.pop()
    }
  }
  frame = live.length ? requestAnimationFrame(loop) : 0
}

function wake(ruler: Ruler) {
  if (!ruler.live) {
    ruler.live = true
    live.push(ruler)
  }
  if (!frame) {
    last = performance.now()
    frame = requestAnimationFrame(loop)
  }
}

/**
 * Drives the ruler inside `root`: the `<p>` is the text, `.kerf-rr-ruler` the band. The
 * band, with both shades, is one element, so a frame writes a single transform. Line height
 * and paragraph size are measured when the box resizes or a font loads, never while the
 * pointer moves or the band travels.
 */
export function createReadingRuler(root: HTMLElement, initial: ReadingRulerOptions) {
  let options = initial
  const text = root.querySelector('p')!
  const band = root.querySelector<HTMLElement>('.kerf-rr-ruler')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let lineHeight = 24
  let origin = 0
  let lines = 1
  let line = 0
  let y = 0
  let v = 0
  let target = 0
  let written = Number.NaN
  // The root's top edge in the viewport, read again only after a scroll or an enter.
  let rootTop = 0
  let stale = true

  const place = () => {
    const w = Math.round(y * 100)
    if (w === written) return
    written = w
    band.style.transform = `translateY(${w / 100}px)`
  }

  const settle = () => {
    target = origin + line * lineHeight
    if (reduced.matches) {
      y = target
      v = 0
      place()
    } else if (y !== target || v !== 0) wake(self)
  }

  const go = (n: number) => {
    const span = Math.min(options.span, lines)
    const clamped = Math.max(0, Math.min(lines - span, n))
    if (clamped === line) return
    line = clamped
    settle()
  }

  const self: Ruler = {
    live: false,
    step(dt) {
      v += (STIFFNESS * (target - y) - DAMPING * v) * dt
      y += v * dt
      if (Math.abs(target - y) < 0.05 && Math.abs(v) < 0.5) {
        y = target
        v = 0
        place()
        return false
      }
      place()
      return true
    },
  }

  const measure = () => {
    lineHeight = parseFloat(getComputedStyle(text).lineHeight) || 24
    origin = text.offsetTop
    lines = Math.max(1, Math.round(text.offsetHeight / lineHeight))
    const span = Math.min(options.span, lines)
    root.style.setProperty('--kerf-rr-h', `${lineHeight * span}px`)
    root.style.setProperty('--kerf-rr-rh', `${root.clientHeight}px`)
    line = Math.max(0, Math.min(lines - span, line))
    target = y = origin + line * lineHeight
    v = 0
    written = Number.NaN
    place()
    stale = true
  }

  const onMove = (e: PointerEvent) => {
    if (stale) {
      rootTop = root.getBoundingClientRect().top
      stale = false
    }
    go(Math.floor((e.clientY - rootTop - origin) / lineHeight - (options.span - 1) / 2))
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') go(line + 1)
    else if (e.key === 'ArrowUp') go(line - 1)
    else return
    e.preventDefault()
  }

  const dirty = () => {
    stale = true
  }

  const resizeObserver = new ResizeObserver(measure)
  resizeObserver.observe(root)
  root.addEventListener('pointermove', onMove, { passive: true })
  root.addEventListener('pointerenter', dirty, { passive: true })
  root.addEventListener('keydown', onKey)
  window.addEventListener('scroll', dirty, { passive: true, capture: true })
  document.fonts?.addEventListener('loadingdone', measure)
  reduced.addEventListener('change', settle)
  root.style.setProperty('--kerf-rr-dim', String(options.dim))
  measure()

  return {
    update(next: ReadingRulerOptions) {
      const previous = options
      options = next
      if (next.dim !== previous.dim) root.style.setProperty('--kerf-rr-dim', String(next.dim))
      if (next.span !== previous.span) measure()
    },
    destroy() {
      resizeObserver.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerenter', dirty)
      root.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', dirty, { capture: true })
      document.fonts?.removeEventListener('loadingdone', measure)
      reduced.removeEventListener('change', settle)
      self.live = false
      const at = live.indexOf(self)
      if (at >= 0) live.splice(at, 1)
    },
  }
}
