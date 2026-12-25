// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
import createGlobe from 'cobe'

/** `[latitude, longitude]` in degrees. */
export type GlobeLocation = [number, number]
export type GlobeMarker = { location: GlobeLocation; size?: number }
export type GlobeArc = { from: GlobeLocation; to: GlobeLocation }

export type GlobeOptions = {
  /** Points marked on the surface. */
  markers: GlobeMarker[]
  /** Connections drawn between two places. A light travels along each one. */
  arcs: GlobeArc[]
  /** Colour of the sphere. Any CSS colour, theme variables included. */
  baseColor: string
  /** Colour of the land dots. */
  mapColor: string
  /** Colour of the markers. */
  markerColor: string
  /** Colour of the arcs. */
  arcColor: string
  /** Turn speed in radians per second, when nobody drags. */
  speed: number
  /** Tilt of the globe in radians. */
  theta: number
  /** Number of land dots. More is finer and heavier. */
  mapSamples: number
  /** Let the visitor spin it with a drag. */
  draggable: boolean
}

type Rgb = [number, number, number]

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads a probe's computed colour, whatever its syntax, as 0–1 channels. */
function readColor(probe: HTMLElement): Rgb {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return [0.5, 0.5, 0.5]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data
  return [r! / 255, g! / 255, b! / 255]
}

const COLORS = ['baseColor', 'mapColor', 'markerColor', 'arcColor'] as const
type ColorKey = (typeof COLORS)[number]

// ── Shared by every globe on the page ───────────────────────────────────────

// One animation loop for all mounted globes. It stops when none is visible or
// moving, and while the tab is hidden.
type Step = (now: number) => void
const active = new Set<Step>()
let raf = 0

function loop(now: number) {
  raf = 0
  for (const step of active) step(now)
  if (active.size) raf = requestAnimationFrame(loop)
}

function start(step: Step) {
  active.add(step)
  if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (active.size && !raf) raf = requestAnimationFrame(loop)
  })
}

/**
 * The pixel ratio to draw at. The land is a per-pixel shader, so the cost
 * follows the backing store: it is kept under about 900 px a side, in
 * half-steps, which looks the same on a dotted globe and costs far less.
 */
function pixelRatio(size: number) {
  let ratio = Math.min(window.devicePixelRatio || 1, 2)
  while (ratio > 1 && size * ratio > 900) ratio -= 0.5
  return Math.max(1, ratio)
}

const sameLocation = (a: GlobeLocation, b: GlobeLocation) => a[0] === b[0] && a[1] === b[1]
const sameMarkers = (a: GlobeMarker[], b: GlobeMarker[]) =>
  a === b ||
  (a.length === b.length &&
    a.every((m, i) => sameLocation(m.location, b[i]!.location) && m.size === b[i]!.size))
const sameArcs = (a: GlobeArc[], b: GlobeArc[]) =>
  a === b ||
  (a.length === b.length &&
    a.every((arc, i) => sameLocation(arc.from, b[i]!.from) && sameLocation(arc.to, b[i]!.to)))

/**
 * Draws a dotted globe into a canvas appended to `root`. The globe turns by
 * itself, follows a drag with a little inertia, repaints when the theme
 * changes, and stops while it is off screen, in a hidden tab or under reduced
 * motion. It settles in with Kerf's overshoot spring when it first appears.
 */
export function createGlobeScene(root: HTMLElement, initial: GlobeOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'display:block;width:100%;height:100%;opacity:0;transform:scale(.94);transition:opacity .6s ease,transform .7s cubic-bezier(.3,1.5,.4,1);touch-action:pan-y'
  // One probe per colour. The 1 ms transition fires when a theme changes the
  // colour, so the globe repaints without polling.
  const probes = Object.fromEntries(
    COLORS.map((key) => {
      const probe = document.createElement('span')
      probe.style.cssText =
        'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
      probe.style.color = options[key]
      return [key, probe]
    }),
  ) as Record<ColorKey, HTMLElement>
  root.append(canvas, ...Object.values(probes))

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let globe: ReturnType<typeof createGlobe> | undefined
  const colors = {} as Record<ColorKey, Rgb>
  let size = 0
  let ratio = 0
  let phi = 5.5
  let velocity = 0
  let dragging = false
  let lastX = 0
  let lastT = 0
  let moveT = 0
  let visible = false
  let running = false
  let clock = 0
  let recolorQueued = 0

  // The arcs handed to the renderer every frame: built once per set of arcs,
  // then only their `progress` is rewritten.
  type LiveArc = { from: GlobeLocation; to: GlobeLocation; progress: [number, number] }
  let live: LiveArc[] = []
  const frame = { phi, theta: options.theta, arcs: live }
  const buildArcs = () => {
    live = options.arcs.map((arc) => ({ from: arc.from, to: arc.to, progress: [0, 1] }))
    frame.arcs = live
  }

  // A short light slides along each arc, every arc a little behind the last.
  const pulse = () => {
    const done = reduced.matches
    for (let i = 0; i < live.length; i += 1) {
      const t = (clock / 2800 + i * 0.23) % 1.3
      const progress = live[i]!.progress
      progress[0] = done ? 0 : Math.max(0, t - 0.3)
      progress[1] = done ? 1 : Math.min(1, t)
    }
  }

  const readColors = () => {
    for (const key of COLORS) colors[key] = readColor(probes[key])
  }

  const build = () => {
    globe?.destroy()
    globe = undefined
    size = root.clientWidth
    if (!size) return
    readColors()
    ratio = pixelRatio(size)
    buildArcs()
    globe = createGlobe(canvas, {
      width: size,
      height: size,
      devicePixelRatio: ratio,
      phi,
      theta: options.theta,
      mapSamples: options.mapSamples,
      mapBrightness: 5,
      baseColor: colors.baseColor,
      mapColor: colors.mapColor,
      markerColor: colors.markerColor,
      arcColor: colors.arcColor,
      glowColor: colors.baseColor,
      shading: 0,
      mapFade: 0.28,
      dark: 0,
      diffuse: 1,
      arcWidth: 0.4,
      arcHeight: 0.22,
      markerElevation: 0,
      markers: options.markers.map((m) => ({ location: m.location, size: m.size ?? 0.08 })),
      arcs: live.map((arc) => ({ ...arc, progress: 1 })),
    })
    canvas.style.opacity = '1'
    canvas.style.transform = 'none'
    draw()
  }

  // Resizing keeps the renderer and only changes the canvas, unless the pixel
  // ratio steps: that one is fixed when the renderer is made.
  const resize = () => {
    const width = root.clientWidth
    if (width === size) return
    if (!globe || !width || pixelRatio(width) !== ratio) {
      build()
    } else {
      size = width
      globe.update({ width, height: width })
      draw()
    }
    sync()
  }

  const recolor = () => {
    if (recolorQueued) return
    recolorQueued = requestAnimationFrame(() => {
      recolorQueued = 0
      if (!globe) return
      readColors()
      globe.update({ ...colors, glowColor: colors.baseColor })
    })
  }

  function draw() {
    if (!globe) return
    frame.phi = phi
    frame.theta = options.theta
    pulse()
    globe.update(frame)
  }

  const step: Step = (now) => {
    const dt = lastT ? Math.min((now - lastT) / 1000, 0.1) : 0
    lastT = now
    clock += dt * 1000
    if (!dragging) {
      // Inertia from a drag eases back to the resting turn.
      velocity += (options.speed - velocity) * (1 - Math.exp(-dt * 1.6))
      phi += velocity * dt
    }
    draw()
  }

  function sync() {
    const shouldRun = visible && !reduced.matches
    if (shouldRun && !running) {
      lastT = 0
      running = true
      start(step)
    } else if (!shouldRun && running) {
      running = false
      active.delete(step)
    }
    if (!shouldRun) draw()
  }

  const onDown = (event: PointerEvent) => {
    if (!options.draggable) return
    dragging = true
    lastX = event.clientX
    moveT = performance.now()
    velocity = 0
    canvas.setPointerCapture(event.pointerId)
    canvas.style.cursor = 'grabbing'
  }
  const onMove = (event: PointerEvent) => {
    if (!dragging) return
    const now = performance.now()
    const delta = ((event.clientX - lastX) / (size || 1)) * Math.PI
    phi += delta
    velocity = Math.max(-6, Math.min(6, delta / Math.max((now - moveT) / 1000, 0.008)))
    lastX = event.clientX
    moveT = now
    if (!running) draw()
  }
  const onUp = () => {
    dragging = false
    canvas.style.cursor = options.draggable ? 'grab' : ''
  }

  canvas.style.cursor = options.draggable ? 'grab' : ''
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  for (const probe of Object.values(probes)) probe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  build()

  return {
    update(next: GlobeOptions) {
      const previous = options
      options = next
      let recolored = false
      for (const key of COLORS) {
        if (next[key] !== previous[key]) {
          probes[key].style.color = next[key]
          recolored = true
        }
      }
      if (
        next.mapSamples !== previous.mapSamples ||
        !sameMarkers(next.markers, previous.markers) ||
        !sameArcs(next.arcs, previous.arcs)
      ) {
        build()
      } else if (recolored) recolor()
      canvas.style.cursor = next.draggable ? 'grab' : ''
      sync()
    },
    destroy() {
      active.delete(step)
      cancelAnimationFrame(recolorQueued)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      for (const probe of Object.values(probes)) {
        probe.removeEventListener('transitionend', recolor)
        probe.remove()
      }
      reduced.removeEventListener('change', sync)
      globe?.destroy()
      canvas.remove()
    },
  }
}

/** Cities used when `markers` is left out. */
export const defaultMarkers: GlobeMarker[] = [
  { location: [48.8566, 2.3522], size: 0.1 },
  { location: [40.7128, -74.006], size: 0.1 },
  { location: [37.7749, -122.4194], size: 0.09 },
  { location: [-23.5505, -46.6333], size: 0.09 },
  { location: [30.0444, 31.2357], size: 0.08 },
  { location: [19.076, 72.8777], size: 0.09 },
  { location: [35.6762, 139.6503], size: 0.1 },
  { location: [-33.8688, 151.2093], size: 0.08 },
]
