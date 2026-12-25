// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type Floating3DParticlesOptions = {
  /** Number of particles on a desktop screen. A narrow screen (under 768 px) draws 20 % of them. */
  quantity: number
  /** Any CSS colour: `currentColor`, `var(--primary)`, `oklch(…)`. */
  color: string
  /** Mean radius in CSS pixels. Each particle is within ±40 % of it. */
  size: number
  /** Mean opacity from 0 to 1. Each particle is within ±0.2 of it. */
  opacity: number
  /** Vertical speed in pixels per frame at 60 fps. Positive rises, negative sinks. */
  drift: number
  /** 3D depth from 0 (flat) to 1 (strong perspective). */
  depth: number
  /** Share of the particles (0 to 1) drawn in Kerf red, `var(--primary)`. 0 keeps them all in `color`. */
  accent: number
}

const MOBILE_BREAKPOINT = 768
const SPREAD = 1.2
const TAU = Math.PI * 2
const MAX_DT = 3
/** Opacity is quantised into this many levels so each level is one path and one fill. */
const LEVELS = 8

// -------------------------------------------------------------- shared ticker
// One requestAnimationFrame loop drives every cloud on the page. It runs only
// while some cloud is visible, and sleeps in hidden tabs.

type Item = {
  queued: boolean
  /** Draws one frame. `k` is the frame count at 60 fps. Returns false when the item can sleep. */
  step(k: number): boolean
}

const items: Item[] = []
let raf = 0
let lastTime = 0
let listening = false

function loop(now: number) {
  raf = 0
  const k = lastTime ? Math.min((now - lastTime) / (1000 / 60), MAX_DT) : 1
  lastTime = now
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i]!
    if (!item.step(k)) {
      item.queued = false
      items[i] = items[items.length - 1]!
      items.pop()
    }
  }
  if (items.length) raf = requestAnimationFrame(loop)
  else lastTime = 0
}

function onVisibility() {
  if (document.hidden) {
    cancelAnimationFrame(raf)
    raf = 0
    lastTime = 0
  } else if (items.length && !raf) raf = requestAnimationFrame(loop)
}

function wake(item: Item) {
  if (!listening) {
    listening = true
    document.addEventListener('visibilitychange', onVisibility)
  }
  if (!item.queued) {
    item.queued = true
    items.push(item)
  }
  if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
}

// ------------------------------------------------------------------- colours
let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads the probe's computed colour, whatever its syntax, as straight RGBA. */
function readColor(probe: HTMLElement): [string, number] {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return ['rgb(128 128 128)', 1]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probeContext.getImageData(0, 0, 1, 1).data
  return [`rgb(${r} ${g} ${b})`, a / 255]
}

function makeProbe(color: string) {
  // Resolves the colour in place. Its 1 ms transition fires whenever a theme
  // changes the colour, so the cloud repaints without polling.
  const probe = document.createElement('span')
  probe.style.cssText =
    'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
  probe.style.color = color
  return probe
}

function projection(depth: number) {
  const t = Math.max(0, Math.min(1, depth))
  const fov = 800 - t * 600
  const distance = 100 + t * 700
  // Stays below fov + distance - 1 so the divisor is always positive.
  return { fov, distance, range: t * Math.min(400, fov + distance - 1) }
}

/**
 * Draws a rotating cloud of particles, seen in perspective, into a canvas
 * appended to `root`. Nothing runs while the cloud is off screen; with reduced
 * motion one still frame is drawn.
 *
 * Particles live in typed arrays and are grouped by opacity level, so a frame
 * costs at most `2 × LEVELS` fills however many particles there are, and no
 * object is created while it runs.
 */
export function createFloating3DParticles(root: HTMLElement, initial: Floating3DParticlesOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  const ctx = canvas.getContext('2d')
  const probe = makeProbe(options.color)
  const accentProbe = makeProbe('var(--primary)')
  root.append(canvas, probe, accentProbe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  // Particle i belongs to group 0 (colour) or 1 (accent), and to one opacity
  // level inside it. Particles are laid out level by level: `starts` holds the
  // first index of every (group, level) run.
  let angle = new Float32Array(0)
  let radius = new Float32Array(0)
  let y = new Float32Array(0)
  let size = new Float32Array(0)
  let angularSpeed = new Float32Array(0)
  let screenX = new Float32Array(0)
  let screenY = new Float32Array(0)
  let scale = new Float32Array(0)
  const starts = new Int32Array(2 * LEVELS + 1)
  const levelAlpha = new Float32Array(LEVELS)
  let proj = projection(options.depth)
  let width = 0
  let height = 0
  const fills = ['rgb(0 0 0)', 'rgb(0 0 0)']
  const alphas = [1, 1]
  let n = 0
  let visible = false
  let running = false

  const reach = () => Math.random() * Math.max(width, height) * SPREAD

  const count = () =>
    Math.max(
      0,
      window.innerWidth < MOBILE_BREAKPOINT ? Math.round(options.quantity * 0.2) : options.quantity,
    )

  const spawn = (i: number) => {
    const sizeSpread = options.size * 0.4
    angle[i] = Math.random() * TAU
    radius[i] = reach()
    y[i] = (Math.random() - 0.5) * height * 2
    size[i] = Math.max(0.5, options.size - sizeSpread + Math.random() * sizeSpread * 2)
    angularSpeed[i] = 0.0015 + Math.random() * 0.001
  }

  /** Lays the particles out: group 0 first, then the accent ones, each split evenly across the levels. */
  const layout = () => {
    const accentCount = Math.round(n * Math.min(1, Math.max(0, options.accent)))
    const spread = (from: number, to: number, group: number) => {
      for (let level = 0; level <= LEVELS; level += 1) {
        if (group === 1 && level === LEVELS) break
        starts[group * LEVELS + level] = from + Math.round(((to - from) * level) / LEVELS)
      }
    }
    spread(0, n - accentCount, 0)
    spread(n - accentCount, n, 1)
    starts[2 * LEVELS] = n
    for (let level = 0; level < LEVELS; level += 1) {
      const mid = (level + 0.5) / LEVELS
      levelAlpha[level] = Math.min(1, Math.max(0, options.opacity - 0.2 + mid * 0.4))
    }
  }

  const paint = () => {
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    for (let group = 0; group < 2; group += 1) {
      ctx.fillStyle = fills[group]!
      for (let level = 0; level < LEVELS; level += 1) {
        const from = starts[group * LEVELS + level]!
        const to = starts[group * LEVELS + level + 1]!
        if (from === to) continue
        ctx.globalAlpha = levelAlpha[level]! * alphas[group]!
        ctx.beginPath()
        for (let i = from; i < to; i += 1) {
          const r = size[i]! * scale[i]!
          if (r <= 0) continue
          const x = screenX[i]!
          ctx.moveTo(x + r, screenY[i]!)
          ctx.arc(x, screenY[i]!, r, 0, TAU)
        }
        ctx.fill()
      }
    }
  }

  /** Puts every particle on the screen from its angle, radius and height. */
  const project = (still: boolean) => {
    const cx = width / 2
    const cy = height / 2
    const base = proj.fov + proj.distance
    for (let i = 0; i < n; i += 1) {
      const divisor = still ? base : base + Math.sin(angle[i]!) * proj.range
      const s = proj.fov / Math.max(1, divisor)
      scale[i] = s
      screenX[i] = cx + Math.cos(angle[i]!) * radius[i]! * s
      screenY[i] = cy + y[i]! * s
    }
  }

  const paintStill = () => {
    project(true)
    paint()
  }

  const allocate = (length: number) => {
    angle = new Float32Array(length)
    radius = new Float32Array(length)
    y = new Float32Array(length)
    size = new Float32Array(length)
    angularSpeed = new Float32Array(length)
    screenX = new Float32Array(length)
    screenY = new Float32Array(length)
    scale = new Float32Array(length)
  }

  const reset = () => {
    n = count()
    allocate(n)
    for (let i = 0; i < n; i += 1) spawn(i)
    layout()
    if (reduced.matches || !running) paintStill()
  }

  const recolor = () => {
    ;[fills[0]!, alphas[0]!] = readColor(probe)
    ;[fills[1]!, alphas[1]!] = readColor(accentProbe)
    if (!running) paint()
  }

  const resize = () => {
    const nextWidth = root.clientWidth
    const nextHeight = root.clientHeight
    if (!nextWidth || !nextHeight) return
    // The denser the cloud, the less a second pixel per pixel is worth.
    const dpr = Math.min(window.devicePixelRatio || 1, n > 600 ? 1.5 : 2)
    canvas.width = Math.round(nextWidth * dpr)
    canvas.height = Math.round(nextHeight * dpr)
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Keep the cloud: scale it to the new box instead of drawing a new one.
    if (width && height) {
      const reachRatio = Math.max(nextWidth, nextHeight) / Math.max(width, height)
      for (let i = 0; i < n; i += 1) {
        radius[i]! *= reachRatio
        y[i]! *= nextHeight / height
      }
    }
    width = nextWidth
    height = nextHeight
    if (!n || n !== count()) reset()
    else if (!running) paintStill()
    recolor()
  }

  const item: Item = {
    queued: false,
    step(k) {
      if (!running) return false
      // Speeds are per frame at 60 fps; `k` keeps them the same on faster screens.
      const rise = options.drift * k
      for (let i = 0; i < n; i += 1) {
        angle[i]! += angularSpeed[i]! * k
        y[i]! -= rise
        // Back in on the opposite edge, whichever one the particle left through.
        if (y[i]! < -height) {
          y[i] = height
          radius[i] = reach()
        } else if (y[i]! > height) {
          y[i] = -height
          radius[i] = reach()
        }
      }
      project(false)
      paint()
      return true
    },
  }

  const sync = () => {
    const shouldRun = visible && !reduced.matches
    if (shouldRun && !running) {
      running = true
      wake(item)
    } else if (!shouldRun) {
      running = false
    }
    if (!running && reduced.matches) paintStill()
  }

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  probe.addEventListener('transitionend', recolor)
  accentProbe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  resize()

  return {
    update(next: Floating3DParticlesOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) {
        probe.style.color = next.color
        recolor()
      }
      if (next.depth !== previous.depth) {
        proj = projection(next.depth)
        if (!running) paintStill()
      }
      if (
        next.quantity !== previous.quantity ||
        next.size !== previous.size ||
        next.opacity !== previous.opacity
      ) {
        reset()
      } else if (next.accent !== previous.accent) {
        layout()
        if (!running) paint()
      }
    },
    destroy() {
      running = false
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      probe.removeEventListener('transitionend', recolor)
      accentProbe.removeEventListener('transitionend', recolor)
      reduced.removeEventListener('change', sync)
      canvas.remove()
      probe.remove()
      accentProbe.remove()
    },
  }
}
