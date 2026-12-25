// The engine behind both the React and the Svelte component: no framework code.
//
// How it stays cheap: the picture at rest is painted once into a `base` canvas. A frame blits
// it, then redraws only the glyphs that are away from home (usually a few hundred), so the
// work follows what moves, not the size of the picture. One module-level ticker drives every
// mounted picture and stops when nothing is moving. Kerf's touch: the glyphs nearest the
// pointer, and the ones a click ring passes over, warm to the theme's red and cool back.

export type AsciiSpringImageColor = 'mono' | 'source'

export type AsciiSpringImageOptions = {
  /** Image URL. A built-in painting of a ringed planet is used when left out. */
  src?: string
  /** Accessible label of the picture. */
  alt: string
  /** Characters from emptiest to densest. */
  ramp: string
  /** Height of one character cell, in CSS pixels. */
  cellSize: number
  /** `mono` draws in the theme's foreground, `source` in the picture's own colours. */
  color: AsciiSpringImageColor
  /** Springs away from the pointer and ripples on click. */
  ripple: boolean
}

type Source = HTMLImageElement | HTMLCanvasElement

const SPRING_K = 140
const SPRING_C = 11
const POINTER_REACH = 6 // cells
const WAVE_SPEED = 520 // css px per second
const WAVE_RANGE = 420 // css px before a ring is gone
const MAX_WAVES = 4
/** Heat lost per second, as an exponent: the red lingers for about half a second. */
const COOLING = 3.4

// ---------------------------------------------------------------- the spring field

/**
 * Everything that moves, in typed arrays sized once per build. `live` lists the cells that are
 * away from home, so a frame costs what moves and nothing else.
 * @internal Exported for the benchmark only.
 */
export type SpringField = {
  cols: number
  rows: number
  /** 1 where the cell holds a visible glyph. Blank cells are never moved. */
  solid: Uint8Array
  dx: Float32Array
  dy: Float32Array
  vx: Float32Array
  vy: Float32Array
  heat: Float32Array
  inLive: Uint8Array
  live: Int32Array
  liveCount: number
  /** x, y, radius of each ring, in css px. */
  waves: Float32Array
  waveCount: number
}

/** @internal */
export function createSpringField(cols: number, rows: number, solid: Uint8Array): SpringField {
  const n = cols * rows
  return {
    cols,
    rows,
    solid,
    dx: new Float32Array(n),
    dy: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    heat: new Float32Array(n),
    inLive: new Uint8Array(n),
    live: new Int32Array(n),
    liveCount: 0,
    waves: new Float32Array(MAX_WAVES * 3),
    waveCount: 0,
  }
}

/** Puts a visible cell on the live list. Blank cells are never moved: it returns false for them. */
function wake(f: SpringField, i: number) {
  if (!f.solid[i]) return false
  if (!f.inLive[i]) {
    f.inLive[i] = 1
    f.live[f.liveCount++] = i
  }
  return true
}

/**
 * A gentle outward push, and a flush of heat, around the cursor. Positions are in css px of the
 * grid's own frame.
 * @internal
 */
export function pushFromPointer(
  f: SpringField,
  px: number,
  py: number,
  cellW: number,
  cellH: number,
  dt: number,
) {
  const R = cellH * POINTER_REACH
  const R2 = R * R
  const warm2 = R2 * 0.18
  const k = (3320 / R) * dt
  const x0 = Math.max(0, Math.floor((px - R) / cellW))
  const x1 = Math.min(f.cols - 1, Math.ceil((px + R) / cellW))
  const y0 = Math.max(0, Math.floor((py - R) / cellH))
  const y1 = Math.min(f.rows - 1, Math.ceil((py + R) / cellH))
  const { vx, vy, heat } = f
  for (let y = y0; y <= y1; y++) {
    const ey = (y + 0.5) * cellH - py
    const ey2 = ey * ey
    for (let x = x0, i = y * f.cols + x0; x <= x1; x++, i++) {
      const ex = (x + 0.5) * cellW - px
      const d2 = ex * ex + ey2
      if (d2 >= R2) continue
      // (1 - d²/R²)² times the offset: no square root, and it dies smoothly at the edge.
      const w = 1 - d2 / R2
      const s = w * w * k
      if (!wake(f, i)) continue
      vx[i]! += ex * s
      vy[i]! += ey * s
      if (d2 < warm2) {
        const h = 1 - d2 / warm2
        if (h > heat[i]!) heat[i] = h
      }
    }
  }
}

/**
 * Expands every ring and shoves the glyphs it passes.
 * @internal
 */
export function pushFromWaves(f: SpringField, cellW: number, cellH: number, dt: number) {
  const band = cellH * 2.5
  const { vx, vy, heat, waves } = f
  for (let n = 0; n < f.waveCount; n++) {
    const o = n * 3
    const wx = waves[o]!
    const wy = waves[o + 1]!
    const r = waves[o + 2]! + WAVE_SPEED * dt
    waves[o + 2] = r
    const outer = r + band
    const inner = r - band
    const outer2 = outer * outer
    const inner2 = inner > 0 ? inner * inner : 0
    const fade = Math.max(0, 1 - r / WAVE_RANGE)
    const k = 3600 * fade * dt
    const x0 = Math.max(0, Math.floor((wx - outer) / cellW))
    const x1 = Math.min(f.cols - 1, Math.ceil((wx + outer) / cellW))
    const y0 = Math.max(0, Math.floor((wy - outer) / cellH))
    const y1 = Math.min(f.rows - 1, Math.ceil((wy + outer) / cellH))
    for (let y = y0; y <= y1; y++) {
      const ey = (y + 0.5) * cellH - wy
      const ey2 = ey * ey
      for (let x = x0, i = y * f.cols + x0; x <= x1; x++, i++) {
        const ex = (x + 0.5) * cellW - wx
        const d2 = ex * ex + ey2
        if (d2 > outer2 || d2 < inner2 || d2 < 1e-6) continue
        // Only the cells inside the band pay for a square root.
        const d = Math.sqrt(d2)
        const w = 1 - Math.abs(d - r) / band
        if (!wake(f, i)) continue
        const s = (w * k) / d
        vx[i]! += ex * s
        vy[i]! += ey * s
        const h = w * (0.4 + 0.6 * fade)
        if (h > heat[i]!) heat[i] = h
      }
    }
    if (r >= WAVE_RANGE) {
      // swap-remove, then look at the one that took its place
      f.waveCount--
      const last = f.waveCount * 3
      waves[o] = waves[last]!
      waves[o + 1] = waves[last + 1]!
      waves[o + 2] = waves[last + 2]!
      n--
    }
  }
}

/**
 * Integrates the springs of the live cells and drops the ones that came home.
 * @internal
 */
export function stepSpringField(f: SpringField, dt: number, limit: number) {
  const { dx, dy, vx, vy, heat, live, inLive } = f
  const cool = Math.exp(-COOLING * dt)
  const kdt = SPRING_K * dt
  const cdt = SPRING_C * dt
  for (let n = 0; n < f.liveCount; n++) {
    const i = live[n]!
    const nvx = vx[i]! + (-kdt * dx[i]! - cdt * vx[i]!)
    const nvy = vy[i]! + (-kdt * dy[i]! - cdt * vy[i]!)
    let x = dx[i]! + nvx * dt
    let y = dy[i]! + nvy * dt
    if (x > limit) x = limit
    else if (x < -limit) x = -limit
    if (y > limit) y = limit
    else if (y < -limit) y = -limit
    const h = heat[i]! * cool
    const rest =
      Math.abs(x) + Math.abs(y) + (Math.abs(nvx) + Math.abs(nvy)) * 0.02 < 0.05 && h < 0.04
    if (rest) {
      dx[i] = dy[i] = vx[i] = vy[i] = heat[i] = 0
      inLive[i] = 0
      live[n] = live[--f.liveCount]!
      n--
    } else {
      dx[i] = x
      dy[i] = y
      vx[i] = nvx
      vy[i] = nvy
      heat[i] = h
    }
  }
}

// ---------------------------------------------------------------- shared, module-level

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawCover(ctx: CanvasRenderingContext2D, src: Source, w: number, h: number) {
  const sw = src instanceof HTMLImageElement ? src.naturalWidth : src.width
  const sh = src instanceof HTMLImageElement ? src.naturalHeight : src.height
  const s = Math.max(w / sw, h / sh)
  ctx.drawImage(src, (w - sw * s) / 2, (h - sh * s) / 2, sw * s, sh * s)
}

/** A ringed planet rising over a hill line, with a scatter of stars. An illustration: it keeps its own colours. */
function paintScene(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')
  if (!ctx) return
  const W = c.width
  const H = c.height
  const rand = mulberry32(2024)
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#05060d')
  bg.addColorStop(0.7, '#1b1840')
  bg.addColorStop(1, '#3d2a55')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 160; i++) {
    const r = Math.pow(rand(), 3) * 2.2 + 0.4
    ctx.fillStyle = `rgba(235,240,255,${(0.35 + rand() * 0.65).toFixed(2)})`
    ctx.beginPath()
    ctx.arc(rand() * W, rand() * H * 0.75, r, 0, Math.PI * 2)
    ctx.fill()
  }
  const cx = W * 0.56
  const cy = H * 0.46
  const R = H * 0.27
  const ring = (front: boolean) => {
    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-0.32)
    ctx.scale(1, 0.26)
    ctx.beginPath()
    if (front) ctx.arc(0, 0, R * 1.75, 0, Math.PI)
    else ctx.arc(0, 0, R * 1.75, Math.PI, Math.PI * 2)
    ctx.lineWidth = R * 0.32
    ctx.strokeStyle = front ? 'rgba(245,206,150,0.95)' : 'rgba(200,160,120,0.6)'
    ctx.stroke()
    ctx.restore()
  }
  ring(false)
  const body = ctx.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.1, cx, cy, R)
  body.addColorStop(0, '#ffe2b0')
  body.addColorStop(0.45, '#e48a4e')
  body.addColorStop(0.85, '#6b2f4a')
  body.addColorStop(1, '#2a1530')
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, R, 0, Math.PI * 2)
  ctx.clip()
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = `rgba(90,30,50,${(0.12 + rand() * 0.16).toFixed(2)})`
    ctx.fillRect(cx - R, cy - R * 0.7 + i * R * 0.26, R * 2, R * (0.06 + rand() * 0.08))
  }
  ctx.restore()
  ring(true)
  ctx.fillStyle = '#0a0a16'
  ctx.beginPath()
  ctx.moveTo(0, H)
  ctx.lineTo(0, H * 0.82)
  for (let x = 0; x <= W; x += W / 24) {
    ctx.lineTo(x, H * 0.8 + Math.sin(x * 0.012) * H * 0.04 + (rand() - 0.5) * H * 0.015)
  }
  ctx.lineTo(W, H)
  ctx.closePath()
  ctx.fill()
}

/** The painted scene is the same for everyone: draw it once. */
let scene: HTMLCanvasElement | undefined
function builtInScene() {
  if (!scene) {
    scene = document.createElement('canvas')
    scene.width = 800
    scene.height = 600
    paintScene(scene)
  }
  return scene
}

let probeContext: CanvasRenderingContext2D | null | undefined

/** Resolves any CSS colour (oklch, color-mix, var) to sRGB through a 1×1 canvas. */
function resolveRgb(color: string): [number, number, number] {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return [0, 0, 0]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = color
  probeContext.fillRect(0, 0, 1, 1)
  const d = probeContext.getImageData(0, 0, 1, 1).data
  return [d[0]!, d[1]!, d[2]!]
}

/**
 * Glyph atlases, shared by every picture that asks for the same ramp, size, font and colours:
 * a row per heat step, a cell per character. A few entries are kept.
 */
const atlases = new Map<string, HTMLCanvasElement>()
function atlasFor(
  chars: string[],
  cw: number,
  ch: number,
  font: string,
  rows: readonly string[],
): HTMLCanvasElement {
  const key = `${font}|${cw}x${ch}|${chars.join('')}|${rows.join(',')}`
  const hit = atlases.get(key)
  if (hit) return hit
  const atlas = document.createElement('canvas')
  atlas.width = Math.max(1, cw * chars.length)
  atlas.height = Math.max(1, ch * rows.length)
  const a = atlas.getContext('2d')
  if (a) {
    a.font = `500 ${Math.round(ch * 0.86)}px ${font}`
    a.textAlign = 'center'
    a.textBaseline = 'middle'
    for (let r = 0; r < rows.length; r++) {
      a.fillStyle = rows[r]!
      for (let i = 0; i < chars.length; i++)
        a.fillText(chars[i]!, i * cw + cw / 2, r * ch + ch / 2 + ch * 0.04)
    }
  }
  if (atlases.size >= 6) atlases.delete(atlases.keys().next().value!)
  atlases.set(key, atlas)
  return atlas
}

const mix = (a: number, b: number, t: number) => Math.round(a + (b - a) * t)

// ---------------------------------------------------------------- the ticker

/** What the shared ticker needs from a picture. */
type Runner = {
  /** Moves things along; returns true while something is still moving. */
  step: (dt: number) => boolean
  draw: () => void
}

/** One animation loop for every picture on the page. It stops when nothing is moving. */
const runners = new Set<Runner>()
let tickRaf = 0
let tickLast = 0

function tick(now: number) {
  const dt = tickLast ? Math.min((now - tickLast) / 1000, 1 / 30) : 1 / 60
  tickLast = now
  for (const r of runners) {
    const more = r.step(dt)
    r.draw()
    if (!more) runners.delete(r)
  }
  if (runners.size) tickRaf = requestAnimationFrame(tick)
  else {
    tickRaf = 0
    tickLast = 0
  }
}

function run(r: Runner) {
  runners.add(r)
  if (!tickRaf) tickRaf = requestAnimationFrame(tick)
}

/**
 * Redraws a picture in characters inside `root`. The characters spring away from the pointer and
 * ripple outward on a click, and the ones the pointer or the ring touches warm to the theme's
 * red. Nothing runs while it is off screen or when the visitor asks for reduced motion.
 */
export function createAsciiSpringImage(root: HTMLElement, initial: AsciiSpringImageOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', options.alt)
  canvas.style.cssText = 'position:absolute;inset:0;display:block;width:100%;height:100%'
  // Two probes resolve the ink and the red in place. Their 1 ms transition fires whenever a
  // theme changes the colour, so the picture is rebuilt without polling.
  const probe = (css: string) => {
    const el = document.createElement('span')
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms;font-family:var(--font-mono,ui-monospace,monospace);${css}`
    return el
  }
  const inkProbe = probe('')
  const redProbe = probe('color:var(--primary,currentColor)')
  root.append(canvas, inkProbe, redProbe)
  const ctx = canvas.getContext('2d')

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  let reduced = motionQuery.matches
  const sample = document.createElement('canvas')
  const sctx = sample.getContext('2d', { willReadFrequently: true })
  const colorGrid = document.createElement('canvas')
  const base = document.createElement('canvas')
  const bctx = base.getContext('2d')
  let atlas: HTMLCanvasElement | undefined
  let chars = Array.from(options.ramp.length ? options.ramp : ' #')
  let source: Source | null = null
  let disposed = false
  let visible = false
  let buildRaf = 0
  let ink = ''
  let red = ''
  let font = 'ui-monospace, monospace'

  // layout, in device pixels unless named css
  let dpr = 1
  let cols = 0
  let rows = 0
  let cw = 0
  let ch = 0
  let ox = 0
  let oy = 0
  let cellW = 1 // css px
  let cellH = 1
  let originX = 0 // css px offset of the grid inside the box
  let originY = 0
  let glyph = new Uint8Array(0)
  let field: SpringField = createSpringField(0, 0, new Uint8Array(0))

  // pointer, in css px of the grid, and the box's rectangle: read on enter and after a scroll
  let px = 0
  let py = 0
  let pointerFresh = false
  let rect: DOMRect | null = null

  const readProbes = () => {
    const style = getComputedStyle(inkProbe)
    ink = style.color
    red = getComputedStyle(redProbe).color
    font = style.fontFamily || font
  }

  const draw = () => {
    if (!ctx || !atlas) return
    const f = field
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(base, 0, 0)
    const n = f.liveCount
    if (!n) return
    // Cells that left home: wipe where they were, then draw them where they are.
    for (let k = 0; k < n; k++) {
      const i = f.live[k]!
      const y = (i / cols) | 0
      ctx.clearRect(ox + (i - y * cols) * cw, oy + y * ch, cw, ch)
    }
    for (let k = 0; k < n; k++) {
      const i = f.live[k]!
      const y = (i / cols) | 0
      const x = i - y * cols
      const h = f.heat[i]!
      const level = h > 0.66 ? 3 : h > 0.33 ? 2 : h > 0.06 ? 1 : 0
      const gx = ox + x * cw + f.dx[i]! * dpr
      const gy = oy + y * ch + f.dy[i]! * dpr
      if (level || options.color === 'mono')
        ctx.drawImage(atlas, glyph[i]! * cw, level * ch, cw, ch, gx, gy, cw, ch)
      else ctx.drawImage(base, ox + x * cw, oy + y * ch, cw, ch, gx, gy, cw, ch)
    }
  }

  const build = () => {
    buildRaf = 0
    if (!source || !sctx || !ctx || !bctx) return
    readProbes()
    const W = root.clientWidth
    const H = root.clientHeight
    // A dense picture does not need the sharpest backing store.
    dpr = Math.min(window.devicePixelRatio || 1, W * H > 1_400_000 ? 1.5 : 2)
    const cellH0 = Math.max(4, options.cellSize)
    const cellW0 = Math.max(3, Math.round(cellH0 * 0.6))
    cw = Math.round(cellW0 * dpr)
    ch = Math.round(cellH0 * dpr)
    cellW = cw / dpr
    cellH = ch / dpr
    cols = Math.max(1, Math.floor(W / cellW0))
    rows = Math.max(1, Math.floor(H / cellH0))
    canvas.width = base.width = Math.max(1, Math.round(W * dpr))
    canvas.height = base.height = Math.max(1, Math.round(H * dpr))
    ox = Math.round((canvas.width - cols * cw) / 2)
    oy = Math.round((canvas.height - rows * ch) / 2)
    originX = ox / dpr
    originY = oy / dpr
    const n = cols * rows
    glyph = new Uint8Array(n)

    // Sample at cell aspect so characters land on the right part of the picture.
    sample.width = cols
    sample.height = rows
    sctx.clearRect(0, 0, cols, rows)
    sctx.save()
    sctx.scale(1, cellW0 / cellH0)
    drawCover(sctx, source, cols, (rows * cellH0) / cellW0)
    sctx.restore()
    let pixels: Uint8ClampedArray
    try {
      pixels = sctx.getImageData(0, 0, cols, rows).data
    } catch {
      pixels = new Uint8ClampedArray(n * 4)
    }
    const [ir, ig, ib] = resolveRgb(ink)
    const [rr, rg, rb] = resolveRgb(red)
    const inkLight = (0.2126 * ir + 0.7152 * ig + 0.0722 * ib) / 255 > 0.5
    const top = chars.length - 1
    const solid = new Uint8Array(n)
    const blank = new Uint8Array(chars.length)
    for (let c = 0; c < chars.length; c++) blank[c] = chars[c]!.trim() === '' ? 1 : 0
    for (let i = 0; i < n; i++) {
      const o = i * 4
      const l = (0.2126 * pixels[o]! + 0.7152 * pixels[o + 1]! + 0.0722 * pixels[o + 2]!) / 255
      const d = inkLight ? l : 1 - l
      const g = Math.min(top, Math.max(0, Math.round(Math.pow(d, 0.9) * top)))
      glyph[i] = g
      solid[i] = blank[g]! ? 0 : 1
      pixels[o + 3] = 255
    }
    field = createSpringField(cols, rows, solid)

    // Rows of the atlas: ink (white in `source`, which is tinted afterwards), then three steps to the red.
    const rowColors = [options.color === 'source' ? '#fff' : ink]
    for (let s = 1; s <= 3; s++)
      rowColors.push(
        options.color === 'source'
          ? red
          : `rgb(${mix(ir, rr, s / 3)},${mix(ig, rg, s / 3)},${mix(ib, rb, s / 3)})`,
      )
    atlas = atlasFor(chars, cw, ch, font, rowColors)

    // The picture at rest, drawn once.
    bctx.clearRect(0, 0, base.width, base.height)
    for (let y = 0, i = 0; y < rows; y++)
      for (let x = 0; x < cols; x++, i++)
        if (solid[i])
          bctx.drawImage(atlas, glyph[i]! * cw, 0, cw, ch, ox + x * cw, oy + y * ch, cw, ch)
    if (options.color === 'source') {
      colorGrid.width = cols
      colorGrid.height = rows
      const tint = new ImageData(cols, rows)
      tint.data.set(pixels)
      colorGrid.getContext('2d')?.putImageData(tint, 0, 0)
      bctx.globalCompositeOperation = 'source-in'
      bctx.imageSmoothingEnabled = false
      bctx.drawImage(colorGrid, ox, oy, cols * cw, rows * ch)
      bctx.imageSmoothingEnabled = true
      bctx.globalCompositeOperation = 'source-over'
    }
    draw()
  }
  const scheduleBuild = () => {
    if (!buildRaf) buildRaf = requestAnimationFrame(build)
  }

  const runner: Runner = {
    step(dt) {
      const f = field
      if (pointerFresh) {
        pushFromPointer(f, px - originX, py - originY, cellW, cellH, dt)
        pointerFresh = false
      }
      if (f.waveCount) pushFromWaves(f, cellW, cellH, dt)
      stepSpringField(f, dt, (ch * 1.4) / dpr)
      return f.liveCount > 0 || f.waveCount > 0
    },
    draw,
  }
  const kick = () => {
    if (!visible || reduced || !options.ripple) return
    run(runner)
  }

  const measure = () => (rect = root.getBoundingClientRect())
  const onMove = (e: PointerEvent) => {
    const r = rect ?? measure()
    px = e.clientX - r.left
    py = e.clientY - r.top
    pointerFresh = true
    kick()
  }
  const onDown = (e: PointerEvent) => {
    const r = measure()
    const f = field
    if (f.waveCount === MAX_WAVES) {
      f.waves.copyWithin(0, 3)
      f.waveCount--
    }
    const o = f.waveCount++ * 3
    f.waves[o] = e.clientX - r.left - originX
    f.waves[o + 1] = e.clientY - r.top - originY
    f.waves[o + 2] = 0
    kick()
  }
  const onScroll = () => (rect = null)
  const onEnter = () => {
    measure()
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
  }
  const onLeave = () => window.removeEventListener('scroll', onScroll, { capture: true })
  root.addEventListener('pointerenter', onEnter)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerdown', onDown)

  const load = () => {
    source = null
    const url = options.src
    if (url) {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      img.src = url
      img
        .decode()
        .then(() => {
          if (disposed || options.src !== url) return
          source = img
          scheduleBuild()
        })
        .catch(() => {})
    } else {
      source = builtInScene()
      scheduleBuild()
    }
  }

  let lastSize = ''
  const resizeObserver = new ResizeObserver(() => {
    rect = null
    const size = `${root.clientWidth}x${root.clientHeight}`
    if (size === lastSize) return
    lastSize = size
    scheduleBuild()
  })
  resizeObserver.observe(root)

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (!visible) runners.delete(runner)
    else if (field.liveCount || field.waveCount) kick()
  })
  intersectionObserver.observe(root)

  // A hidden tab holds the page's frames anyway; the dt cap keeps the first one after it calm.
  const onTheme = () => {
    const style = getComputedStyle(inkProbe)
    if (
      style.color !== ink ||
      getComputedStyle(redProbe).color !== red ||
      style.fontFamily !== font
    )
      scheduleBuild()
  }
  inkProbe.addEventListener('transitionend', onTheme)
  redProbe.addEventListener('transitionend', onTheme)
  // The probes' transition only fires when a colour changes; a theme that swaps the font or
  // flips an attribute without moving the colour is caught here.
  const mutationObserver = new MutationObserver(onTheme)
  mutationObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class', 'style', 'data-theme', 'data-mode'],
  })
  const onMotion = () => {
    reduced = motionQuery.matches
    if (reduced) {
      runners.delete(runner)
      field.liveCount = field.waveCount = 0
      field.inLive.fill(0)
      field.dx.fill(0)
      field.dy.fill(0)
      field.vx.fill(0)
      field.vy.fill(0)
      field.heat.fill(0)
      draw()
    }
  }
  motionQuery.addEventListener('change', onMotion)
  // A web font that arrives late changes the glyph metrics.
  void document.fonts?.ready.then(() => {
    if (!disposed && source) scheduleBuild()
  })

  load()

  return {
    update(next: AsciiSpringImageOptions) {
      const previous = options
      options = next
      if (next.alt !== previous.alt) canvas.setAttribute('aria-label', next.alt)
      if (next.ramp !== previous.ramp) chars = Array.from(next.ramp.length ? next.ramp : ' #')
      if (next.src !== previous.src) load()
      else if (
        next.ramp !== previous.ramp ||
        next.cellSize !== previous.cellSize ||
        next.color !== previous.color
      )
        scheduleBuild()
      if (!next.ripple) runners.delete(runner)
    },
    destroy() {
      disposed = true
      runners.delete(runner)
      cancelAnimationFrame(buildRaf)
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerdown', onDown)
      onLeave()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      mutationObserver.disconnect()
      inkProbe.removeEventListener('transitionend', onTheme)
      redProbe.removeEventListener('transitionend', onTheme)
      motionQuery.removeEventListener('change', onMotion)
      canvas.remove()
      inkProbe.remove()
      redProbe.remove()
    },
  }
}
