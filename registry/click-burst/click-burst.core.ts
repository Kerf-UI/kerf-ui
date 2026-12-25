// The engine behind both the React and the Svelte component: no framework code.

export type ClickBurstOptions = {
  /** Strokes per burst, from 3 to 24. */
  rays: number
  /** How far the strokes travel, in CSS pixels. */
  reach: number
  /** Throw a burst now and then until someone clicks. */
  autoplay: boolean
  /** Lean the strokes the way the pointer was moving. */
  followMotion: boolean
  /** Any CSS colour for every stroke. The theme's red and ink when left out. */
  color?: string
}

/** Bursts that can fly at once. A click past this one recycles the oldest. */
const POOL = 6
/** A pointer that stopped this long ago no longer leans the burst. */
const STALE_MS = 120
const AUTOPLAY_MS = 1300

type Burst = { node: HTMLElement; strokes: HTMLElement[]; flip: boolean }

/**
 * Appends a layer of pre-built bursts to `root`. A click picks the next burst, moves it
 * to the point, writes how far each stroke flies and flips its animation name, so the CSS
 * restarts it. No node is created after this call returns, no timer is set per burst, and
 * nothing is read from the layout while the pointer moves.
 */
export function createClickBurst(root: HTMLElement, initial: ClickBurstOptions) {
  let options = initial
  const layer = document.createElement('span')
  layer.className = 'kerf-cb-layer'
  layer.setAttribute('aria-hidden', 'true')
  root.append(layer)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let pool: Burst[] = []
  let next = 0
  // The root's box, read again only after a scroll, a resize or when the pointer enters.
  let left = 0
  let top = 0
  let width = 0
  let height = 0
  let stale = true
  // Smoothed pointer velocity in px/ms, and when it was last updated.
  let vx = 0
  let vy = 0
  let lastX = 0
  let lastY = 0
  let lastT = 0
  let timer = 0
  let visible = false
  let clicked = false

  const build = () => {
    layer.replaceChildren()
    const rays = Math.min(24, Math.max(3, Math.round(options.rays)))
    pool = []
    for (let n = 0; n < POOL; n += 1) {
      const node = document.createElement('span')
      node.className = 'kerf-cb-burst'
      const strokes: HTMLElement[] = []
      for (let i = 0; i < rays; i += 1) {
        const stroke = document.createElement('i')
        // Odd strokes lean a little off the ring so the burst is not a clock face.
        stroke.style.rotate = `${(i / rays) * Math.PI * 2 + (i % 2 ? 0.12 : 0)}rad`
        strokes.push(stroke)
        node.append(stroke)
      }
      node.append(document.createElement('b'))
      layer.append(node)
      pool.push({ node, strokes, flip: false })
    }
    next = 0
  }

  const measure = () => {
    const rect = root.getBoundingClientRect()
    left = rect.left
    top = rect.top
    width = rect.width
    height = rect.height
    stale = false
  }

  const burst = (x: number, y: number, dx: number, dy: number) => {
    const b = pool[next]!
    next = (next + 1) % POOL
    const { reach } = options
    const rays = b.strokes.length
    const speed = options.followMotion ? Math.min(1.4, Math.hypot(dx, dy)) : 0
    const heading = Math.atan2(dy, dx)
    b.node.style.transform = `translate(${x}px,${y}px)`
    for (let i = 0; i < rays; i += 1) {
      const a = (i / rays) * Math.PI * 2 + (i % 2 ? 0.12 : 0)
      const lean = Math.cos(a - heading) * speed
      const length = reach * (i % 2 ? 0.7 : 1) * (1 + lean * 0.8)
      b.strokes[i]!.style.setProperty('--l', `${length.toFixed(1)}px`)
    }
    b.flip = !b.flip
    b.node.dataset.run = b.flip ? 'a' : 'b'
  }

  const onMove = (e: PointerEvent) => {
    const t = e.timeStamp
    const dt = Math.max(8, t - lastT)
    vx = vx * 0.6 + ((e.clientX - lastX) / dt) * 0.4
    vy = vy * 0.6 + ((e.clientY - lastY) / dt) * 0.4
    lastX = e.clientX
    lastY = e.clientY
    lastT = t
  }

  const onDown = (e: PointerEvent) => {
    if (reduced.matches) return
    clicked = true
    sync()
    if (stale) measure()
    const live = e.timeStamp - lastT < STALE_MS
    burst(e.clientX - left, e.clientY - top, live ? vx : 0, live ? vy : 0)
  }

  const onKey = (e: KeyboardEvent) => {
    if (reduced.matches || (e.key !== 'Enter' && e.key !== ' ')) return
    clicked = true
    sync()
    const target = (e.target as HTMLElement).getBoundingClientRect()
    measure()
    burst(target.left - left + target.width / 2, target.top - top + target.height / 2, 0, 0)
  }

  // A stroke finishing frees its burst: hiding it takes it out of rendering until it is reused.
  const onEnd = (e: AnimationEvent) => {
    const target = e.target as HTMLElement
    if (target.tagName === 'I') delete (target.parentElement as HTMLElement).dataset.run
  }

  const tick = () => {
    if (stale) measure()
    burst(
      width * (0.2 + Math.random() * 0.6),
      height * (0.25 + Math.random() * 0.5),
      (Math.random() - 0.5) * 2,
      (Math.random() - 0.5) * 2,
    )
  }

  // Autoplay runs while the element is on screen, the tab is visible and nobody has clicked yet.
  const sync = () => {
    const running = options.autoplay && !clicked && visible && !document.hidden && !reduced.matches
    if (running && !timer) timer = window.setInterval(tick, AUTOPLAY_MS)
    else if (!running && timer) {
      clearInterval(timer)
      timer = 0
    }
  }

  const paintColor = () => {
    if (options.color) root.style.setProperty('--cb-color', options.color)
    else root.style.removeProperty('--cb-color')
  }

  const dirty = () => {
    stale = true
  }

  const resizeObserver = new ResizeObserver(dirty)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    stale = true
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  root.addEventListener('pointermove', onMove, { passive: true })
  root.addEventListener('pointerenter', dirty, { passive: true })
  root.addEventListener('pointerdown', onDown, { passive: true })
  root.addEventListener('keydown', onKey)
  layer.addEventListener('animationend', onEnd)
  window.addEventListener('scroll', dirty, { passive: true, capture: true })
  document.addEventListener('visibilitychange', sync)
  reduced.addEventListener('change', sync)
  paintColor()
  build()

  return {
    update(next: ClickBurstOptions) {
      const previous = options
      options = next
      paintColor()
      if (next.rays !== previous.rays) build()
      sync()
    },
    destroy() {
      clearInterval(timer)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerenter', dirty)
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', dirty, { capture: true })
      document.removeEventListener('visibilitychange', sync)
      reduced.removeEventListener('change', sync)
      layer.remove()
    },
  }
}
