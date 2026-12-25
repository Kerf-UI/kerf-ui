// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type AnimatedBeamOptions = {
  /** The positioned element the SVG sits in. Coordinates are measured against it. */
  container?: HTMLElement | null
  /** Where the beam starts. */
  from?: HTMLElement | null
  /** Where the beam ends. */
  to?: HTMLElement | null
  /** How far the path bows, in pixels. Positive bows downward, negative upward. */
  curvature: number
  /** Travel from `to` to `from` instead. */
  reverse: boolean
  /** Seconds for one sweep. */
  duration: number
  /** Seconds before the first sweep. */
  delay: number
  /** Seconds of rest between two sweeps. */
  repeatDelay: number
  startXOffset: number
  startYOffset: number
  endXOffset: number
  endYOffset: number
}

const SVG = 'http://www.w3.org/2000/svg'
// An ease-out that keeps moving along the whole path. The original's easeOutExpo
// (0.16 1 0.3 1) spends most of each cycle parked at the far end.
const EASE = '0.3 0.5 0.4 1'
const NAMES = ['x1', 'y1', 'x2', 'y2'] as const

type Beam = {
  svg: SVGSVGElement
  paths: SVGPathElement[]
  gradient: SVGLinearGradientElement
  sweeps: SVGAnimateElement[]
  options: AnimatedBeamOptions
  watched: (HTMLElement | null | undefined)[]
  /** What the last measure read, so a render pass writes without touching layout. */
  geo: {
    ok: boolean
    sx: number
    sy: number
    ex: number
    ey: number
    width: number
    height: number
  }
  /** The sweep's start and end for x1, y1, x2, y2: 4 + 4 numbers, reused. */
  run: Float64Array
  /** Last value written per attribute, so an unchanged value is not written again. */
  written: WeakMap<Element, Record<string, string>>
}

// Every beam on a page shares these. Before, each beam owned a ResizeObserver, an
// IntersectionObserver and a media-query listener, and read layout in its own turn.
const beams = new Set<Beam>()
const watchers = new Map<Element, Set<Beam>>()
const byNode = new Map<Element, Beam>()
const batch = new Set<Beam>()
let resize: ResizeObserver | undefined
let visible: IntersectionObserver | undefined
let reduced: MediaQueryList | undefined

/** Writes an attribute only when its value changed: SMIL restarts a sweep on every write. */
function put(beam: Beam, el: Element, name: string, value: string) {
  let attrs = beam.written.get(el)
  if (!attrs) beam.written.set(el, (attrs = {}))
  if (attrs[name] === value) return
  attrs[name] = value
  el.setAttribute(name, value)
}

/** Phase one: read layout. Nothing is written, so several beams cost one layout in total. */
function measure(beam: Beam) {
  const { geo, options } = beam
  const { container, from, to } = options
  geo.ok = false
  // A hidden container has no size to measure; it renders again once it is shown.
  if (!container?.offsetWidth || !container.offsetHeight || !from || !to) return
  // Positions are measured in the container's own, unscaled coordinates, so a
  // CSS scale on the container (a hover zoom, say) does not skew the beam.
  const box = container.getBoundingClientRect()
  const scaleX = box.width / container.offsetWidth
  const scaleY = box.height / container.offsetHeight
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  geo.sx = (a.left - box.left + a.width / 2) / scaleX - container.clientLeft + options.startXOffset
  geo.sy = (a.top - box.top + a.height / 2) / scaleY - container.clientTop + options.startYOffset
  geo.ex = (b.left - box.left + b.width / 2) / scaleX - container.clientLeft + options.endXOffset
  geo.ey = (b.top - box.top + b.height / 2) / scaleY - container.clientTop + options.endYOffset
  geo.width = container.clientWidth
  geo.height = container.clientHeight
  geo.ok = true
}

/** Phase two: write the path, the gradient and the sweep from what was measured. */
function apply(beam: Beam) {
  const { geo, options, svg, gradient, sweeps, run } = beam
  if (!geo.ok) return
  const { sx, sy, ex, ey, width, height } = geo
  put(beam, svg, 'width', String(width))
  put(beam, svg, 'height', String(height))
  put(beam, svg, 'viewBox', `0 0 ${width} ${height}`)
  const d = `M ${sx},${sy} Q ${(sx + ex) / 2},${sy - options.curvature} ${ex},${ey}`
  beam.paths.forEach((path) => put(beam, path, 'd', d))

  // The gradient runs along the straight line between the two ends: its head
  // travels from the start to the end, trailing a tail a tenth of the container long.
  const ax = options.reverse ? ex : sx
  const ay = options.reverse ? ey : sy
  const bx = options.reverse ? sx : ex
  const by = options.reverse ? sy : ey
  const chord = Math.hypot(bx - ax, by - ay) || 1
  const ux = (bx - ax) / chord
  const uy = (by - ay) / chord
  const tail = Math.min(0.1 * Math.max(width, height), chord / 2)

  if (reduced?.matches) {
    // A still frame: the whole path, head at the end.
    for (const el of sweeps) el.remove()
    put(beam, gradient, 'x1', String(bx))
    put(beam, gradient, 'y1', String(by))
    put(beam, gradient, 'x2', String(ax))
    put(beam, gradient, 'y2', String(ay))
    return
  }
  // head at `tail` → `chord + tail`, tail end at 0 → `chord`
  run[0] = ax + ux * tail
  run[1] = ay + uy * tail
  run[2] = ax
  run[3] = ay
  run[4] = ax + ux * (chord + tail)
  run[5] = ay + uy * (chord + tail)
  run[6] = bx
  run[7] = by
  const { duration, repeatDelay } = options
  const total = duration + repeatDelay
  sweeps.forEach((el, i) => {
    const from0 = run[i]!
    const to0 = run[i + 4]!
    put(beam, gradient, NAMES[i]!, String(from0))
    put(beam, el, 'dur', `${total}s`)
    put(beam, el, 'begin', `${options.delay}s`)
    // With a rest between sweeps the end value is held for the rest of the cycle.
    put(beam, el, 'values', repeatDelay > 0 ? `${from0};${to0};${to0}` : `${from0};${to0}`)
    put(beam, el, 'keyTimes', repeatDelay > 0 ? `0;${duration / total};1` : '0;1')
    put(beam, el, 'keySplines', repeatDelay > 0 ? `${EASE};0 0 1 1` : EASE)
    if (!el.isConnected) gradient.append(el)
  })
}

function flush(list: Iterable<Beam>) {
  for (const beam of list) measure(beam)
  for (const beam of list) apply(beam)
}

function ensureObservers() {
  resize ??= new ResizeObserver((entries) => {
    for (const entry of entries)
      for (const beam of watchers.get(entry.target) ?? []) batch.add(beam)
    flush(batch)
    batch.clear()
  })
  visible ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const beam = byNode.get(entry.target)
      if (!beam) continue
      if (entry.isIntersecting) beam.svg.unpauseAnimations()
      else beam.svg.pauseAnimations()
    }
  })
  if (!reduced) {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.addEventListener('change', () => flush(beams))
  }
}

function watch(beam: Beam) {
  const next = [beam.options.container, beam.options.from, beam.options.to]
  if (next.every((el, i) => el === beam.watched[i])) return
  unwatch(beam)
  for (const el of next) {
    if (!el) continue
    let set = watchers.get(el)
    if (!set) watchers.set(el, (set = new Set()))
    if (!set.size) resize!.observe(el)
    set.add(beam)
  }
  beam.watched = next
}

function unwatch(beam: Beam) {
  for (const el of beam.watched) {
    const set = el && watchers.get(el)
    if (!el || !set) continue
    set.delete(beam)
    if (!set.size) {
      watchers.delete(el)
      resize?.unobserve(el)
    }
  }
  beam.watched = []
}

const same = (a: AnimatedBeamOptions, b: AnimatedBeamOptions) =>
  (Object.keys(a) as (keyof AnimatedBeamOptions)[]).every((key) => a[key] === b[key])

/**
 * Draws a curve between two elements and sweeps a gradient along it. The SVG
 * (two paths and a gradient) comes from the wrapper; this sets the geometry, and
 * keeps it right when the container or either end resizes. The sweep is SMIL, so
 * it runs without JavaScript per frame, and it is paused off screen and left out
 * with reduced motion. Observers are shared by every beam, layout is read once per
 * batch before anything is written, and unchanged options cost nothing.
 */
export function createAnimatedBeam(svg: SVGSVGElement, initial: AnimatedBeamOptions) {
  ensureObservers()
  const beam: Beam = {
    svg,
    paths: [...svg.querySelectorAll<SVGPathElement>('path')],
    gradient: svg.querySelector('linearGradient')!,
    sweeps: NAMES.map((attributeName) => {
      const el = document.createElementNS(SVG, 'animate') as SVGAnimateElement
      el.setAttribute('attributeName', attributeName)
      el.setAttribute('repeatCount', 'indefinite')
      el.setAttribute('calcMode', 'spline')
      return el
    }),
    options: initial,
    watched: [],
    geo: { ok: false, sx: 0, sy: 0, ex: 0, ey: 0, width: 0, height: 0 },
    run: new Float64Array(8),
    written: new WeakMap(),
  }
  beams.add(beam)
  byNode.set(svg, beam)
  visible!.observe(svg)
  watch(beam)
  flush([beam])

  return {
    update(next: AnimatedBeamOptions) {
      // The wrappers call this after every render; most of the time nothing changed.
      if (same(next, beam.options)) return
      beam.options = next
      watch(beam)
      flush([beam])
    },
    destroy() {
      unwatch(beam)
      visible?.unobserve(svg)
      byNode.delete(svg)
      beams.delete(beam)
      for (const el of beam.sweeps) el.remove()
    },
  }
}
