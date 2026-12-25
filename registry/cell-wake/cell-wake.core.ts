// The engine behind both the React and the Svelte component: no framework code.
// Written for Kerf from an original by the owner.

export type CellWakeMode = 'solid' | 'outline' | 'kerf'

export type CellWakeOptions = {
  /** Trace a slow figure-eight while the pointer is away. */
  idle: boolean
  /** Side of one cell, in CSS pixels. */
  cell: number
  /** Seconds a lit cell takes to go dark. */
  fade: number
  /** `solid` fills lit cells, `outline` strokes them, `kerf` fills them split by the saw cut. */
  mode: CellWakeMode
  /** Ink the cells cool down through. Any CSS colour; the theme's `--foreground` by default. */
  color: string
}

// ---------------------------------------------------------------------------------------------
// The field: which cells are lit, and how warm they are.
// ---------------------------------------------------------------------------------------------

/**
 * Lit cells live in a compact list (`live`), so a frame visits the cells that are lit and never the
 * whole grid. `life` holds the warmth of every cell (0 = dark, 1 = just lit) and doubles as the
 * "is it in the list" flag. `decay` also sorts the survivors into four tone buckets, so each tone
 * is drawn with one fill. Nothing here allocates after construction.
 */
export class WakeField {
  readonly life: Float32Array
  readonly live: Uint32Array
  readonly tones: Uint32Array[]
  readonly toneCount = new Uint32Array(4)
  count = 0

  constructor(
    readonly cols: number,
    readonly rows: number,
  ) {
    const total = cols * rows
    this.life = new Float32Array(total)
    this.live = new Uint32Array(total)
    this.tones = [0, 1, 2, 3].map(() => new Uint32Array(total))
  }

  light(i: number, j: number) {
    if (i < 0 || j < 0 || i >= this.cols || j >= this.rows) return
    const k = j * this.cols + i
    if (this.life[k] === 0) this.live[this.count++] = k
    this.life[k] = 1
  }

  /** Cools every lit cell by `step` (0 to 1), drops the dark ones and buckets the rest by tone. */
  decay(step: number) {
    const { life, live, tones, toneCount } = this
    toneCount.fill(0)
    let kept = 0
    for (let a = 0; a < this.count; a += 1) {
      const k = live[a]!
      const v = life[k]! - step
      if (v <= 0) {
        life[k] = 0
        continue
      }
      life[k] = v
      live[kept++] = k
      const tone = Math.ceil(v * 4) - 1
      tones[tone]![toneCount[tone]!++] = k
    }
    this.count = kept
  }

  clear() {
    for (let a = 0; a < this.count; a += 1) this.life[this.live[a]!] = 0
    this.count = 0
  }
}

// ---------------------------------------------------------------------------------------------
// Drawing.
// ---------------------------------------------------------------------------------------------

/** What `paintCells` needs, rebuilt on resize and theme change, never per frame. */
export type CellPaint = {
  mode: CellWakeMode
  cell: number
  /** One colour string per tone, coolest first. The last one is the freshest (`--primary`). */
  fills: string[]
  /** How far each tone pulls in from the cell edge, coolest first. */
  insets: Float32Array
  radius: number
}

const hasRoundRect =
  typeof CanvasRenderingContext2D !== 'undefined' &&
  typeof CanvasRenderingContext2D.prototype.roundRect === 'function'

/**
 * One path and one fill (or stroke) per tone. `kerf` splits each cell by a thin diagonal slit,
 * the Kerf mark's saw cut: two triangles, one path.
 */
export function paintCells(ctx: CanvasRenderingContext2D, field: WakeField, paint: CellPaint) {
  const { cols, tones, toneCount } = field
  const { cell, mode, fills, insets, radius } = paint
  for (let tone = 0; tone < 4; tone += 1) {
    const n = toneCount[tone]!
    if (n === 0) continue
    const list = tones[tone]!
    const inset = insets[tone]!
    const side = cell - inset * 2
    ctx.beginPath()
    if (mode === 'kerf') {
      const g = Math.max(0.75, side * 0.07)
      for (let a = 0; a < n; a += 1) {
        const k = list[a]!
        const x = (k % cols) * cell + inset
        const y = Math.floor(k / cols) * cell + inset
        ctx.moveTo(x, y)
        ctx.lineTo(x + side - g, y)
        ctx.lineTo(x, y + side - g)
        ctx.closePath()
        ctx.moveTo(x + side, y + g)
        ctx.lineTo(x + side, y + side)
        ctx.lineTo(x + g, y + side)
        ctx.closePath()
      }
    } else if (hasRoundRect && radius > 0) {
      for (let a = 0; a < n; a += 1) {
        const k = list[a]!
        ctx.roundRect(
          (k % cols) * cell + inset,
          Math.floor(k / cols) * cell + inset,
          side,
          side,
          radius,
        )
      }
    } else {
      for (let a = 0; a < n; a += 1) {
        const k = list[a]!
        ctx.rect((k % cols) * cell + inset, Math.floor(k / cols) * cell + inset, side, side)
      }
    }
    if (mode === 'outline') {
      ctx.strokeStyle = fills[tone]!
      ctx.stroke()
    } else {
      ctx.fillStyle = fills[tone]!
      ctx.fill()
    }
  }
}

// ---------------------------------------------------------------------------------------------
// One ticker for every instance.
// ---------------------------------------------------------------------------------------------

type Runner = {
  /** Advances and draws one frame. Returns false when there is nothing left to animate. */
  step(dt: number): boolean
  queued: boolean
}

const running: Runner[] = []
let ticker = 0
let lastTime = 0

function frame(now: number) {
  const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0
  lastTime = now
  // Walks backwards so a finished runner can swap the last one into its place.
  for (let i = running.length - 1; i >= 0; i -= 1) {
    const runner = running[i]!
    if (runner.step(dt)) continue
    runner.queued = false
    running[i] = running[running.length - 1]!
    running.pop()
  }
  ticker = running.length ? requestAnimationFrame(frame) : 0
  if (!ticker) lastTime = 0
}

function wake(runner: Runner) {
  if (runner.queued) return
  runner.queued = true
  running.push(runner)
  if (!ticker) {
    lastTime = 0
    ticker = requestAnimationFrame(frame)
  }
}

// A tab that was hidden resumes with a fresh clock, not one huge step.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    lastTime = 0
  })
}

// ---------------------------------------------------------------------------------------------
// Colour: read through hidden probes so a theme switch repaints.
// ---------------------------------------------------------------------------------------------

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads a probe's computed colour, whatever its syntax, as straight RGBA. */
function readColor(probe: HTMLElement): Uint8ClampedArray {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return new Uint8ClampedArray([128, 128, 128, 255])
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  return probeContext.getImageData(0, 0, 1, 1).data
}

const rgba = (c: Uint8ClampedArray, alpha: number) =>
  `rgb(${c[0]} ${c[1]} ${c[2]} / ${((c[3]! / 255) * alpha).toFixed(3)})`

const PROBE_STYLE =
  'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
const CANVAS_STYLE =
  'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none'

/**
 * Draws the wake into two canvases prepended to `root`: the grid hairlines on the lower one,
 * painted when the size or theme changes, and the lit cells on the upper one, repainted while
 * anything is lit. Frames come from one shared ticker. Nothing runs while the root is off screen,
 * and under reduced motion only the cell under the pointer is lit.
 */
export function createCellWake(root: HTMLElement, initial: CellWakeOptions) {
  let options = initial
  const gridCanvas = document.createElement('canvas')
  const cellCanvas = document.createElement('canvas')
  for (const canvas of [gridCanvas, cellCanvas]) {
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText = CANVAS_STYLE
  }
  const gridCtx = gridCanvas.getContext('2d')
  const cellCtx = cellCanvas.getContext('2d')

  // The freshest cells read --primary, the cooler ones the ink, the grid --border.
  const accentProbe = document.createElement('span')
  const inkProbe = document.createElement('span')
  const lineProbe = document.createElement('span')
  for (const probe of [accentProbe, inkProbe, lineProbe]) probe.style.cssText = PROBE_STYLE
  accentProbe.style.color = 'var(--primary)'
  inkProbe.style.color = options.color
  lineProbe.style.color = 'var(--border)'
  lineProbe.style.borderRadius = 'var(--radius)'
  root.prepend(gridCanvas, cellCanvas, accentProbe, inkProbe, lineProbe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const paint: CellPaint = {
    mode: options.mode,
    cell: options.cell,
    fills: ['', '', '', ''],
    insets: new Float32Array(4),
    radius: 0,
  }
  let field = new WakeField(0, 0)
  let lineColor = ''
  let colorKey = ''
  let width = 0
  let height = 0
  let dpr = 1
  // The element's place in the viewport, kept so a pointer move never reads layout.
  let left = 0
  let top = 0
  let stale = false
  let visible = false
  let inside = false
  let destroyed = false
  let ghost = 0
  let lastX = -1
  let lastY = -1

  const drawGrid = () => {
    if (!gridCtx) return
    const { cell } = options
    gridCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
    gridCtx.clearRect(0, 0, width, height)
    gridCtx.strokeStyle = lineColor
    gridCtx.lineWidth = 1
    gridCtx.beginPath()
    for (let i = 1; i < field.cols; i += 1) {
      gridCtx.moveTo(i * cell + 0.5, 0)
      gridCtx.lineTo(i * cell + 0.5, height)
    }
    for (let j = 1; j < field.rows; j += 1) {
      gridCtx.moveTo(0, j * cell + 0.5)
      gridCtx.lineTo(width, j * cell + 0.5)
    }
    gridCtx.stroke()
  }

  const drawCells = () => {
    if (!cellCtx) return
    cellCtx.clearRect(0, 0, width, height)
    if (field.count > 0) paintCells(cellCtx, field, paint)
  }

  const setInsets = () => {
    const { cell, mode } = options
    paint.mode = mode
    paint.cell = cell
    for (let tone = 0; tone < 4; tone += 1) {
      // Solid cells shrink as they cool. Outlines keep one inset, nudged to a half pixel so the stroke stays sharp.
      paint.insets[tone] =
        mode === 'outline' ? Math.round(cell * 0.16) + 0.5 : cell * (0.25 - tone * 0.07)
    }
  }

  /** Re-reads the theme. Does nothing, and repaints nothing, when no colour moved. */
  const recolor = () => {
    const accent = readColor(accentProbe)
    const ink = readColor(inkProbe)
    const line = readColor(lineProbe)
    const radius = Math.min(
      parseFloat(getComputedStyle(lineProbe).borderTopLeftRadius) || 0,
      options.cell / 4,
    )
    const key = `${accent}|${ink}|${line}|${radius}`
    if (key === colorKey) return
    colorKey = key
    paint.fills[0] = rgba(ink, 0.18)
    paint.fills[1] = rgba(ink, 0.38)
    paint.fills[2] = rgba(ink, 0.65)
    paint.fills[3] = rgba(accent, 1)
    paint.radius = radius
    lineColor = rgba(line, 1)
    drawGrid()
    drawCells()
  }

  const measure = () => {
    const rect = root.getBoundingClientRect()
    left = rect.left
    top = rect.top
    stale = false
    return rect
  }

  const resize = (force: boolean) => {
    const rect = measure()
    if (!force && rect.width === width && rect.height === height) return
    width = rect.width
    height = rect.height
    // Dense canvases render at a lower density: the backing store stays under about 4 megapixels.
    dpr = Math.max(
      1,
      Math.min(2, window.devicePixelRatio || 1, Math.sqrt(4_200_000 / Math.max(1, width * height))),
    )
    for (const canvas of [gridCanvas, cellCanvas]) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }
    cellCtx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    field = new WakeField(Math.ceil(width / options.cell), Math.ceil(height / options.cell))
    setInsets()
    colorKey = ''
    recolor()
  }

  const light = (x: number, y: number) =>
    field.light(Math.floor(x / options.cell), Math.floor(y / options.cell))

  /** Lights the cells along the segment from the last point, so a fast move leaves no gaps. */
  const trace = (x: number, y: number) => {
    if (lastX >= 0) {
      const steps = Math.ceil(Math.hypot(x - lastX, y - lastY) / (options.cell * 0.5))
      for (let s = 1; s <= steps; s += 1)
        light(lastX + ((x - lastX) * s) / steps, lastY + ((y - lastY) * s) / steps)
    } else light(x, y)
    lastX = x
    lastY = y
  }

  const ghostOn = () => options.idle && !inside && visible && !reduced.matches

  const runner: Runner = {
    queued: false,
    step(dt) {
      if (destroyed || !visible) return false
      if (ghostOn()) {
        ghost += dt
        trace(
          width * (0.5 + 0.34 * Math.sin(ghost * 0.9)),
          height * (0.5 + 0.3 * Math.sin(ghost * 1.8)),
        )
      }
      field.decay(dt / options.fade)
      drawCells()
      return field.count > 0 || ghostOn()
    },
  }

  const sync = () => {
    if (visible && !reduced.matches && (field.count > 0 || ghostOn())) wake(runner)
  }

  const move = (event: PointerEvent) => {
    if (stale) measure()
    const x = event.clientX - left
    const y = event.clientY - top
    if (!inside) {
      lastX = lastY = -1
      inside = true
    }
    if (reduced.matches) {
      // A still frame: only the cell under the pointer, in the freshest tone.
      field.clear()
      light(x, y)
      field.decay(0)
      drawCells()
      return
    }
    trace(x, y)
    wake(runner)
  }

  const leave = () => {
    lastX = lastY = -1
    inside = false
    sync()
  }

  const markStale = () => {
    stale = true
  }

  const resizeObserver = new ResizeObserver(() => resize(false))
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    if (visible) measure()
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  // The place of the element changes when anything scrolls; one read after the scroll is enough.
  window.addEventListener('scroll', markStale, { passive: true, capture: true })
  root.addEventListener('pointermove', move)
  root.addEventListener('pointerleave', leave)
  root.addEventListener('pointercancel', leave)
  for (const probe of [accentProbe, inkProbe, lineProbe])
    probe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  resize(true)

  return {
    update(next: CellWakeOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) inkProbe.style.color = next.color
      if (next.cell !== previous.cell) {
        resize(true)
      } else {
        if (next.mode !== previous.mode) {
          setInsets()
          drawCells()
        }
        if (next.color !== previous.color) recolor()
      }
      sync()
    },
    destroy() {
      destroyed = true
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('scroll', markStale, { capture: true })
      root.removeEventListener('pointermove', move)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('pointercancel', leave)
      reduced.removeEventListener('change', sync)
      gridCanvas.remove()
      cellCanvas.remove()
      accentProbe.remove()
      inkProbe.remove()
      lineProbe.remove()
    },
  }
}
