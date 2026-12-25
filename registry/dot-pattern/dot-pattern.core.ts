// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The glow mode of DotPattern: no framework code. The still pattern is plain SVG and needs none of this.

export type DotGlowOptions = {
  /** Horizontal spacing between dots, in CSS pixels. */
  width: number
  /** Vertical spacing between dots, in CSS pixels. */
  height: number
  /** Horizontal offset of the whole pattern. */
  x: number
  /** Vertical offset of the whole pattern. */
  y: number
  /** Horizontal offset of a dot inside its cell. */
  cx: number
  /** Vertical offset of a dot inside its cell. */
  cy: number
  /** Radius of a dot. */
  cr: number
  /** Share of the dots (0 to 1) that glow in the primary colour instead of the ink. */
  accent: number
}

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads the probe's computed colour, whatever its syntax, as straight RGBA. */
function readColor(probe: HTMLElement): [number, number, number, number] {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return [128, 128, 128, 1]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probeContext.getImageData(0, 0, 1, 1).data
  return [r!, g!, b!, a! / 255]
}

let easeTable: Float32Array | undefined

/** cubic-bezier(.42, 0, .58, 1), the "ease-in-out" of the original, sampled once for every instance. */
function easeInOut(progress: number) {
  if (!easeTable) {
    const size = 256
    easeTable = new Float32Array(size + 1)
    const bx = (s: number) => 3 * (1 - s) * (1 - s) * s * 0.42 + 3 * (1 - s) * s * s * 0.58 + s ** 3
    const by = (s: number) => 3 * (1 - s) * s * s + s ** 3
    let s = 0
    for (let i = 0; i <= size; i += 1) {
      while (s < 1 && bx(s) < i / size) s += 1 / 4096
      easeTable[i] = by(s)
    }
  }
  const at = Math.min(Math.max(progress, 0), 1) * 256
  const i = Math.min(Math.floor(at), 255)
  return easeTable[i]! + (easeTable[i + 1]! - easeTable[i]!) * (at - i)
}

/** Pre-rendered dots, shared by every pattern on the page: one gradient per colour and size. */
const sprites = new Map<string, HTMLCanvasElement>()

function spriteFor(r: number, g: number, b: number, side: number) {
  const key = `${r},${g},${b},${side}`
  let sprite = sprites.get(key)
  if (!sprite) {
    // A theme switch only ever adds a couple of entries; the cap keeps odd cases bounded.
    if (sprites.size > 24) sprites.clear()
    sprite = document.createElement('canvas')
    sprite.width = sprite.height = side
    const c = sprite.getContext('2d')!
    const gradient = c.createRadialGradient(side / 2, side / 2, 0, side / 2, side / 2, side / 2)
    gradient.addColorStop(0, `rgb(${r} ${g} ${b})`)
    gradient.addColorStop(1, `rgb(${r} ${g} ${b} / 0)`)
    c.fillStyle = gradient
    c.fillRect(0, 0, side, side)
    sprites.set(key, sprite)
  }
  return sprite
}

/**
 * One scheduler for every glowing pattern on the page. A single rAF loop
 * drives the instances that are on screen; it stops when there are none and
 * while the tab is hidden.
 */
type Glow = { step: (seconds: number) => void }
const running: Glow[] = []
let ticking = 0
let lastFrame = 0

function loop(now: number) {
  ticking = requestAnimationFrame(loop)
  const seconds = lastFrame ? Math.min((now - lastFrame) / 1000, 0.1) : 0
  lastFrame = now
  for (let i = 0; i < running.length; i += 1) running[i]!.step(seconds)
}

function schedule() {
  const should = running.length > 0 && !document.hidden
  if (should && !ticking) {
    lastFrame = 0
    ticking = requestAnimationFrame(loop)
  } else if (!should && ticking) {
    cancelAnimationFrame(ticking)
    ticking = 0
  }
}

let listening = false

function join(glow: Glow) {
  if (!listening) {
    listening = true
    document.addEventListener('visibilitychange', schedule)
  }
  if (!running.includes(glow)) running.push(glow)
  schedule()
}

function leave(glow: Glow) {
  const at = running.indexOf(glow)
  if (at >= 0) running.splice(at, 1)
  schedule()
}

/**
 * Draws the glowing dots into a canvas appended to `root`. One pre-rendered
 * dot is stamped per dot and frame. Nothing runs while the pattern is off
 * screen; under reduced motion the dots stay still. A few dots (`accent`)
 * glow in Kerf red; the rest are ink.
 */
export function createDotGlow(root: HTMLElement, initial: DotGlowOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  const ctx = canvas.getContext('2d')
  // Two probes resolve the colours in place. Their 1 ms transition fires
  // whenever a theme changes a colour, so the dots repaint without polling.
  const probeStyle =
    'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms;'
  const ink = document.createElement('span')
  ink.style.cssText = `${probeStyle}color:currentColor`
  const red = document.createElement('span')
  red.style.cssText = `${probeStyle}color:var(--primary, currentColor)`
  root.append(canvas, ink, red)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let inkSprite: HTMLCanvasElement | undefined
  let redSprite: HTMLCanvasElement | undefined
  let inkAlpha = 1
  let redAlpha = 1
  let dpr = 1
  let xs = new Float32Array(0)
  let ys = new Float32Array(0)
  let delays = new Float32Array(0)
  let durations = new Float32Array(0)
  let accents = new Uint8Array(0)
  let elapsed = 0
  let visible = false

  const draw = () => {
    if (!ctx || !inkSprite || !redSprite) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const cr = options.cr
    for (let i = 0; i < xs.length; i += 1) {
      const running = elapsed - delays[i]!
      let glow = 0
      if (running > 0) {
        const phase = (running / durations[i]!) % 1
        glow = easeInOut(phase < 0.5 ? phase * 2 : 2 - phase * 2)
      }
      const accent = accents[i] === 1
      // An accent dot swells further than an ink one: it is the one that says "look here".
      ctx.globalAlpha = (accent ? redAlpha : inkAlpha) * (0.4 + 0.6 * glow)
      const radius = cr * (1 + (accent ? 0.9 : 0.5) * glow) * dpr
      ctx.drawImage(
        accent ? redSprite : inkSprite,
        xs[i]! * dpr - radius,
        ys[i]! * dpr - radius,
        radius * 2,
        radius * 2,
      )
    }
  }

  const glow: Glow = {
    step(seconds) {
      elapsed += seconds
      draw()
    },
  }

  const recolor = () => {
    const [r, g, b, a] = readColor(ink)
    const [pr, pg, pb, pa] = readColor(red)
    inkAlpha = a
    redAlpha = pa
    // Sized for the largest scale an accent dot reaches (1.9).
    const side = Math.max(2, Math.ceil(2 * options.cr * 1.9 * dpr))
    inkSprite = spriteFor(r, g, b, side)
    redSprite = spriteFor(pr, pg, pb, side)
    draw()
  }

  const resize = () => {
    const width = root.clientWidth
    const height = root.clientHeight
    // Capped at 2: the dots are soft, a third pixel of density buys nothing.
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    const cols = Math.ceil(width / options.width)
    const rows = Math.ceil(height / options.height)
    const count = cols * rows
    xs = new Float32Array(count)
    ys = new Float32Array(count)
    delays = new Float32Array(count)
    durations = new Float32Array(count)
    accents = new Uint8Array(count)
    for (let i = 0; i < count; i += 1) {
      xs[i] = (i % cols) * options.width + options.cx + options.x
      ys[i] = Math.floor(i / cols) * options.height + options.cy + options.y
      delays[i] = Math.random() * 5
      durations[i] = Math.random() * 3 + 2
      accents[i] = Math.random() < options.accent ? 1 : 0
    }
    recolor()
  }

  const sync = () => {
    if (visible && !reduced.matches) join(glow)
    else leave(glow)
    if (reduced.matches) {
      elapsed = 0
      draw()
    }
  }

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  ink.addEventListener('transitionend', recolor)
  red.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  resize()

  return {
    update(next: DotGlowOptions) {
      const previous = options
      options = next
      if (
        next.width !== previous.width ||
        next.height !== previous.height ||
        next.x !== previous.x ||
        next.y !== previous.y ||
        next.cx !== previous.cx ||
        next.cy !== previous.cy ||
        next.cr !== previous.cr ||
        next.accent !== previous.accent
      ) {
        resize()
      }
    },
    destroy() {
      leave(glow)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      ink.removeEventListener('transitionend', recolor)
      red.removeEventListener('transitionend', recolor)
      reduced.removeEventListener('change', sync)
      canvas.remove()
      ink.remove()
      red.remove()
    },
  }
}
