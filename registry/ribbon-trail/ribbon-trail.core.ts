// The engine behind both the React and the Svelte component: no framework code.
// A chain of points chases the pointer, each easing toward the one in front;
// the chain is drawn as one filled strip that tapers to nothing at the tail.

export type RibbonTrailOptions = {
  /** Ribbon colour, any CSS colour. Leave out for `--primary`, the Kerf red. */
  color?: string
  /** Widest point of the ribbon, in CSS pixels. */
  width: number
  /** How many points the ribbon remembers. */
  length: number
  /** Fly a slow figure-eight while the pointer is away. */
  autopilot: boolean
}

/** Easing speeds, per second. They were 0.30 and 0.24 per frame at 60 Hz. */
const HEAD_RATE = 21.4
const CHAIN_RATE = 16.5
/** A frame longer than this (tab switch, breakpoint) is treated as this long. */
const MAX_DT = 0.05
/** The ink hairline runs down this share of the ribbon, head first. */
const KERF_SHARE = 0.7

// ---------------------------------------------------------------- ribbon maths
// Pure functions over typed arrays, so they can be tested and timed without a DOM.

export type Ribbon = {
  n: number
  x: Float32Array
  y: Float32Array
  /** Half-width at each point: head to tail taper, baked once per width/length. */
  half: Float32Array
  lx: Float32Array
  ly: Float32Array
  rx: Float32Array
  ry: Float32Array
}

export function createRibbon(n: number, width: number): Ribbon {
  const ribbon: Ribbon = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    half: new Float32Array(n),
    lx: new Float32Array(n),
    ly: new Float32Array(n),
    rx: new Float32Array(n),
    ry: new Float32Array(n),
  }
  setWidth(ribbon, width)
  return ribbon
}

export function setWidth(ribbon: Ribbon, width: number) {
  const last = Math.max(1, ribbon.n - 1)
  for (let i = 0; i < ribbon.n; i += 1) {
    const u = i / last // 0 at the head, 1 at the tail
    ribbon.half[i] = (width / 2) * Math.min(1, 0.25 + u * 5) * (1 - u) ** 0.9
  }
}

/** Lays the chain along a calm curve: the still frame, and where a flight starts. */
export function layCalmCurve(ribbon: Ribbon, w: number, h: number) {
  const last = Math.max(1, ribbon.n - 1)
  for (let i = 0; i < ribbon.n; i += 1) {
    const k = i / last
    ribbon.x[i] = w * (0.75 - k * 0.5)
    ribbon.y[i] = h / 2 + Math.sin(k * Math.PI * 1.5) * h * 0.12
  }
}

/** Moves every point toward the one in front by `dt` seconds. True while anything still moves. */
export function stepRibbon(ribbon: Ribbon, tx: number, ty: number, dt: number): boolean {
  const { x, y, n } = ribbon
  const head = 1 - Math.exp(-HEAD_RATE * dt)
  const chain = 1 - Math.exp(-CHAIN_RATE * dt)
  x[0] = x[0]! + (tx - x[0]!) * head
  y[0] = y[0]! + (ty - y[0]!) * head
  let gap = Math.abs(tx - x[0]!) + Math.abs(ty - y[0]!)
  for (let i = 1; i < n; i += 1) {
    const dx = x[i - 1]! - x[i]!
    const dy = y[i - 1]! - y[i]!
    x[i] = x[i]! + dx * chain
    y[i] = y[i]! + dy * chain
    gap += Math.abs(dx) + Math.abs(dy)
  }
  return gap > 0.1
}

/** The figure-eight, as a point in a `w` by `h` box at time `t` seconds. */
export function figureEight(t: number, w: number, h: number, out: Float32Array) {
  out[0] = w / 2 + Math.sin(t * 1.1) * w * 0.34
  out[1] = h / 2 + Math.sin(t * 2.2) * h * 0.24
}

/** Builds the outline as one path: left edge head to tail, right edge back. No allocation. */
export function traceRibbon(ctx: CanvasRenderingContext2D, ribbon: Ribbon) {
  const { x, y, half, lx, ly, rx, ry, n } = ribbon
  if (n < 2) return false
  for (let i = 0; i < n; i += 1) {
    const a = i > 0 ? i - 1 : 0
    const b = i < n - 1 ? i + 1 : n - 1
    let nx = -(y[b]! - y[a]!)
    let ny = x[b]! - x[a]!
    const len = Math.sqrt(nx * nx + ny * ny) || 1
    nx = (nx / len) * half[i]!
    ny = (ny / len) * half[i]!
    lx[i] = x[i]! + nx
    ly[i] = y[i]! + ny
    rx[i] = x[i]! - nx
    ry[i] = y[i]! - ny
  }
  ctx.beginPath()
  ctx.moveTo(lx[0]!, ly[0]!)
  for (let i = 1; i < n - 1; i += 1) {
    ctx.quadraticCurveTo(lx[i]!, ly[i]!, (lx[i]! + lx[i + 1]!) / 2, (ly[i]! + ly[i + 1]!) / 2)
  }
  for (let i = n - 1; i > 0; i -= 1) {
    ctx.quadraticCurveTo(rx[i]!, ry[i]!, (rx[i]! + rx[i - 1]!) / 2, (ry[i]! + ry[i - 1]!) / 2)
  }
  ctx.closePath()
  return true
}

/** The centre line, as one smoothed path over the first `share` of the chain. */
export function traceSpine(ctx: CanvasRenderingContext2D, ribbon: Ribbon, share: number) {
  const { x, y, n } = ribbon
  const end = Math.floor((n - 1) * share)
  if (end < 2) return false
  ctx.beginPath()
  ctx.moveTo(x[0]!, y[0]!)
  for (let i = 1; i < end; i += 1) {
    ctx.quadraticCurveTo(x[i]!, y[i]!, (x[i]! + x[i + 1]!) / 2, (y[i]! + y[i + 1]!) / 2)
  }
  return true
}

// -------------------------------------------------------------- shared ticker
// One requestAnimationFrame loop drives every ribbon on the page. It runs only
// while some ribbon is visible and still moving, and sleeps in hidden tabs.

type Item = {
  queued: boolean
  /** Draws one frame. Returns false when the item can sleep. */
  step(now: number, dt: number): boolean
}

const items: Item[] = []
let raf = 0
let lastTime = 0
let listening = false

function loop(now: number) {
  raf = 0
  const dt = lastTime ? Math.min((now - lastTime) / 1000, MAX_DT) : 1 / 60
  lastTime = now
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const item = items[i]!
    if (!item.step(now, dt)) {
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

// One scroll listener for all ribbons: it only bumps a counter, and a ribbon
// reads its rectangle again on the next pointer move after the counter changed.
let layoutEpoch = 0
let scrollListening = false
const bumpEpoch = () => {
  layoutEpoch += 1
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

const PROBE_CSS =
  'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'

/**
 * Draws the ribbon into a canvas appended to `root`. `root` should fill the
 * area the ribbon flies in. The ribbon is `--primary` with a hairline of
 * `--foreground` down its middle: the kerf, a saw cut.
 */
export function createRibbonTrail(root: HTMLElement, initial: RibbonTrailOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
  const ctx = canvas.getContext('2d')
  // Two probes resolve the ribbon and ink colours in place. Their 1 ms
  // transition fires when a theme changes them, so the ribbon repaints.
  const bodyProbe = document.createElement('span')
  const inkProbe = document.createElement('span')
  bodyProbe.style.cssText = PROBE_CSS
  inkProbe.style.cssText = PROBE_CSS
  bodyProbe.style.color = options.color ?? 'var(--primary)'
  inkProbe.style.color = 'var(--foreground)'
  root.append(canvas, bodyProbe, inkProbe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const dpr = Math.min(2, window.devicePixelRatio || 1)
  let ribbon = createRibbon(options.length, options.width)
  const target = new Float32Array(2)
  let w = 0
  let h = 0
  let bodyFill = 'rgb(214 47 51)'
  let bodyAlpha = 1
  let inkFill = 'rgb(28 22 22)'
  let inkAlpha = 1
  let visible = false
  let pointer = false
  let px = 0
  let py = 0
  let rectLeft = 0
  let rectTop = 0
  let rectEpoch = -1

  const draw = () => {
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    if (!traceRibbon(ctx, ribbon)) return
    ctx.globalAlpha = bodyAlpha
    ctx.fillStyle = bodyFill
    ctx.fill()
    if (traceSpine(ctx, ribbon, KERF_SHARE)) {
      ctx.globalAlpha = inkAlpha * 0.6
      ctx.strokeStyle = inkFill
      ctx.lineWidth = 1
      ctx.stroke()
    }
  }

  const item: Item = {
    queued: false,
    step(now, dt) {
      if (!visible) return false
      const flying = options.autopilot && !pointer
      if (flying) {
        figureEight(now / 1000, w, h, target)
        px = target[0]!
        py = target[1]!
      }
      const moving = stepRibbon(ribbon, px, py, dt)
      draw()
      return moving || flying
    },
  }

  const still = () => {
    layCalmCurve(ribbon, w, h)
    px = ribbon.x[0]!
    py = ribbon.y[0]!
    draw()
  }

  const sync = () => {
    if (reduced.matches) {
      still()
    } else if (visible) wake(item)
  }

  const recolor = () => {
    ;[bodyFill, bodyAlpha] = readColor(bodyProbe)
    ;[inkFill, inkAlpha] = readColor(inkProbe)
    draw()
  }

  const resize = () => {
    w = root.clientWidth
    h = root.clientHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    rectEpoch = -1
    if (reduced.matches) still()
    else {
      // A resize can leave the ribbon outside the new box: keep it, it eases back.
      recolor()
      sync()
    }
  }

  const move = (event: PointerEvent) => {
    if (rectEpoch !== layoutEpoch) {
      const rect = root.getBoundingClientRect()
      rectLeft = rect.left
      rectTop = rect.top
      rectEpoch = layoutEpoch
    }
    px = event.clientX - rectLeft
    py = event.clientY - rectTop
    pointer = true
    if (!reduced.matches) wake(item)
  }
  const leave = () => {
    pointer = false
    if (!reduced.matches) wake(item)
  }

  const resizeObserver = new ResizeObserver(() => {
    bumpEpoch()
    resize()
  })
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  if (!scrollListening) {
    scrollListening = true
    window.addEventListener('scroll', bumpEpoch, { capture: true, passive: true })
    window.addEventListener('resize', bumpEpoch, { passive: true })
  }

  // The first frame: the calm curve, so the ribbon is there before anything moves.
  w = root.clientWidth
  h = root.clientHeight
  canvas.width = Math.round(w * dpr)
  canvas.height = Math.round(h * dpr)
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  layCalmCurve(ribbon, w, h)
  px = ribbon.x[0]!
  py = ribbon.y[0]!

  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerleave', leave)
  bodyProbe.addEventListener('transitionend', recolor)
  inkProbe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  recolor()

  return {
    update(next: RibbonTrailOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) {
        bodyProbe.style.color = next.color ?? 'var(--primary)'
        recolor()
      }
      if (next.length !== previous.length) {
        const old = ribbon
        ribbon = createRibbon(next.length, next.width)
        // Keep the head where it was and let the new chain fold out behind it.
        for (let i = 0; i < ribbon.n; i += 1) {
          ribbon.x[i] = old.x[Math.min(i, old.n - 1)]!
          ribbon.y[i] = old.y[Math.min(i, old.n - 1)]!
        }
      } else if (next.width !== previous.width) setWidth(ribbon, next.width)
      if (reduced.matches) still()
      else {
        draw()
        sync()
      }
    },
    destroy() {
      item.queued = false
      const at = items.indexOf(item)
      if (at >= 0) items.splice(at, 1)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      bodyProbe.removeEventListener('transitionend', recolor)
      inkProbe.removeEventListener('transitionend', recolor)
      reduced.removeEventListener('change', sync)
      canvas.remove()
      bodyProbe.remove()
      inkProbe.remove()
    },
  }
}
