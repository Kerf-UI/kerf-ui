// The engine behind both the React and the Svelte component: no framework code.
// `root` holds a canvas and a lens (a round window with a canvas and a ring in it), marked with
// `data-slot`.
//
// How it stays cheap: the picture is dithered only when its size, its colours or its settings
// change, never per frame, and a theme switch re-dithers from the pixels already sampled. The
// lens is a round window that moves by `translate` alone (its picture moves the other way), so
// following the pointer repaints nothing. Renders and lens moves of every picture share one
// frame callback. Kerf's touch: a hairline red ring that opens with a spring, and a `kerf`
// palette read from the theme's warm neutrals and red.

export type DitherLensAlgorithm = 'bayer' | 'atkinson'

export type DitherLensOptions = {
  /** Image URL. A built-in painting of a valley at dusk is used when left out. */
  src?: string
  /** Accessible label of the picture. */
  alt: string
  /**
   * Any CSS colours, treated as a tonal ramp from dark to light. `'kerf'` is the theme's warm
   * neutrals and its red. The theme's foreground, muted, primary and background when left out.
   */
  palette?: string[] | 'kerf'
  /** Size of one dither cell, in CSS pixels. */
  pixelSize: number
  algorithm: DitherLensAlgorithm
  /** Shows the original picture under the pointer. */
  lens: boolean
  /** Radius of the lens, in CSS pixels. */
  lensRadius: number
}

type Source = HTMLImageElement | HTMLCanvasElement

/** The tokens the dither is drawn with when no palette is given. Sorted by tone at render time. */
const THEME_PALETTE = [
  'var(--foreground)',
  'var(--muted-foreground)',
  'var(--primary)',
  'var(--background)',
]

/** Kerf's own ramp: ink, the red, two warm greys and the paper. */
const KERF_PALETTE = [
  'var(--foreground)',
  'var(--primary)',
  'var(--muted-foreground)',
  'var(--border)',
  'var(--background)',
]

const colorsOf = (o: DitherLensOptions) =>
  o.palette === 'kerf' ? KERF_PALETTE : o.palette?.length ? o.palette : THEME_PALETTE

// ---------------------------------------------------------------- shared, module-level

/** Ordered-dither thresholds, 8×8, built once for every picture. */
const BAYER = (() => {
  let cur = [
    [0, 2],
    [3, 1],
  ]
  while (cur.length < 8) {
    const n = cur.length
    const next: number[][] = Array.from({ length: n * 2 }, () => new Array<number>(n * 2).fill(0))
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = cur[y]![x]! * 4
        next[y]![x] = v
        next[y]![x + n] = v + 2
        next[y + n]![x] = v + 3
        next[y + n]![x + n] = v + 1
      }
    cur = next
  }
  return Float32Array.from(cur.flat(), (v) => (v + 0.5) / 64)
})()

const LITTLE_ENDIAN = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1
const pack = (r: number, g: number, b: number) =>
  (LITTLE_ENDIAN
    ? (255 << 24) | (b << 16) | (g << 8) | r
    : (r << 24) | (g << 16) | (b << 8) | 255) >>> 0

/** One frame callback for every picture's renders and lens moves. Each task runs once per frame. */
const queue = new Set<() => void>()
let queueRaf = 0
function flush() {
  queueRaf = 0
  for (const task of queue) {
    queue.delete(task)
    task()
  }
}
function enqueue(task: () => void) {
  queue.add(task)
  if (!queueRaf) queueRaf = requestAnimationFrame(flush)
}

/** Error-diffusion scratch, shared: the renders run one after the other. Grows, never shrinks. */
let toneBuffer = new Float32Array(0)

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

const luma = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255

/**
 * Dithers `src` (RGBA, cols × rows) into `dst`, one packed pixel from `ramp` each. No
 * allocations once the scratch buffer has grown to the size.
 * @internal Exported for the benchmark only.
 */
export function dither(
  src: Uint8ClampedArray,
  dst: Uint32Array,
  cols: number,
  rows: number,
  ramp: Uint32Array,
  algorithm: DitherLensAlgorithm,
) {
  if (algorithm === 'bayer') ditherBayer(src, dst, cols, rows, ramp)
  else ditherAtkinson(src, dst, cols, rows, ramp)
}

function ditherBayer(
  src: Uint8ClampedArray,
  dst: Uint32Array,
  cols: number,
  rows: number,
  ramp: Uint32Array,
) {
  const levels = ramp.length - 1
  for (let y = 0, i = 0; y < rows; y++) {
    const row = (y & 7) << 3
    for (let x = 0; x < cols; x++, i++) {
      const o = i << 2
      const a = src[o + 3]! / 255
      const l = luma(src[o]!, src[o + 1]!, src[o + 2]!) * a + (1 - a)
      let t = (l - 0.5) * 1.12 + 0.5
      t = (t < 0 ? 0 : t > 1 ? 1 : t) * levels
      const q = (t + BAYER[row | (x & 7)]!) | 0
      dst[i] = ramp[q > levels ? levels : q]!
    }
  }
}

function ditherAtkinson(
  src: Uint8ClampedArray,
  dst: Uint32Array,
  cols: number,
  rows: number,
  ramp: Uint32Array,
) {
  const levels = ramp.length - 1
  // Atkinson spreads an eighth of the error to six neighbours. The buffer has a margin on the
  // left, right and below, so the loop has no bounds checks.
  const stride = cols + 4
  const need = stride * (rows + 2)
  if (toneBuffer.length < need) toneBuffer = new Float32Array(need)
  const tone = toneBuffer
  tone.fill(0, 0, need)
  for (let y = 0, i = 0; y < rows; y++) {
    const row = y * stride + 1
    for (let x = 0; x < cols; x++, i++) {
      const o = i << 2
      const a = src[o + 3]! / 255
      const l = luma(src[o]!, src[o + 1]!, src[o + 2]!) * a + (1 - a)
      const t = (l - 0.5) * 1.12 + 0.5
      tone[row + x] = (t < 0 ? 0 : t > 1 ? 1 : t) * levels
    }
  }
  for (let y = 0, d = 0; y < rows; y++) {
    // The two errors owed to the next pixels on this row stay in registers.
    let next = 0
    let after = 0
    for (let x = 0, i = y * stride + 1; x < cols; x++, i++, d++) {
      const old = tone[i]! + next
      const q = Math.round(old)
      const c = q < 0 ? 0 : q > levels ? levels : q
      dst[d] = ramp[c]!
      const e = (old - c) * 0.125
      next = after + e
      after = e
      tone[i + stride - 1]! += e
      tone[i + stride]! += e
      tone[i + stride + 1]! += e
      tone[i + stride * 2]! += e
    }
  }
}

let probeContext: CanvasRenderingContext2D | null | undefined

/** Resolves any CSS colour (hex, oklch, color-mix) to sRGB through a 1×1 canvas. */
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

function drawCover(ctx: CanvasRenderingContext2D, src: Source, w: number, h: number) {
  const sw = src instanceof HTMLImageElement ? src.naturalWidth : src.width
  const sh = src instanceof HTMLImageElement ? src.naturalHeight : src.height
  const s = Math.max(w / sw, h / sh)
  const dw = sw * s
  const dh = sh * s
  ctx.drawImage(src, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

/** A quiet valley at dusk: layered ridges, a low sun and a lake. An illustration: it keeps its own colours. */
function paintLandscape(c: HTMLCanvasElement) {
  const ctx = c.getContext('2d')
  if (!ctx) return
  const W = c.width
  const H = c.height
  const rand = mulberry32(7331)
  const horizon = H * 0.62

  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, '#1d2440')
  sky.addColorStop(0.55, '#6f5f86')
  sky.addColorStop(1, '#f2b880')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, W, horizon)

  const sunX = W * 0.66
  const sunY = horizon - H * 0.12
  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, W * 0.45)
  glow.addColorStop(0, 'rgba(255,236,200,0.9)')
  glow.addColorStop(0.15, 'rgba(255,210,160,0.45)')
  glow.addColorStop(1, 'rgba(255,190,140,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, horizon)
  ctx.fillStyle = '#fff4de'
  ctx.beginPath()
  ctx.arc(sunX, sunY, W * 0.055, 0, Math.PI * 2)
  ctx.fill()

  const ridge = (base: number, amp: number, rough: number, color: string) => {
    const n = 129
    const pts = new Array<number>(n).fill(0)
    let step = n - 1
    let a = amp
    pts[0] = (rand() - 0.5) * amp
    pts[n - 1] = (rand() - 0.5) * amp
    while (step > 1) {
      const half = step / 2
      for (let i = half; i < n; i += step)
        pts[i] = (pts[i - half]! + pts[i + half]!) / 2 + (rand() - 0.5) * a
      a *= rough
      step = half
    }
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.moveTo(0, H)
    for (let i = 0; i < n; i++) ctx.lineTo((i / (n - 1)) * W, base + pts[i]!)
    ctx.lineTo(W, H)
    ctx.closePath()
    ctx.fill()
  }
  ridge(horizon - H * 0.16, H * 0.22, 0.55, '#8a7393')
  ridge(horizon - H * 0.08, H * 0.18, 0.55, '#5d4f72')
  ridge(horizon - H * 0.02, H * 0.12, 0.5, '#3b3352')

  const mist = ctx.createLinearGradient(0, horizon - H * 0.1, 0, horizon)
  mist.addColorStop(0, 'rgba(242,184,128,0)')
  mist.addColorStop(1, 'rgba(242,184,128,0.35)')
  ctx.fillStyle = mist
  ctx.fillRect(0, horizon - H * 0.1, W, H * 0.1)

  const lake = ctx.createLinearGradient(0, horizon, 0, H)
  lake.addColorStop(0, '#c99a7a')
  lake.addColorStop(0.4, '#4f4466')
  lake.addColorStop(1, '#1a1a2c')
  ctx.fillStyle = lake
  ctx.fillRect(0, horizon, W, H - horizon)
  for (let i = 0; i < 90; i++) {
    const y = horizon + Math.pow(rand(), 1.6) * (H - horizon)
    const near = (y - horizon) / (H - horizon)
    const len = (0.02 + rand() * 0.12) * W * (1 - near * 0.5)
    const x = sunX + (rand() - 0.5) * W * (0.08 + near * 0.5) - len / 2
    ctx.fillStyle = `rgba(255,228,190,${(0.5 * (1 - near)).toFixed(3)})`
    ctx.fillRect(x, y, len, Math.max(1, H * 0.004))
  }

  ctx.fillStyle = '#211c33'
  ctx.beginPath()
  ctx.moveTo(0, H)
  ctx.lineTo(0, H * 0.74)
  ctx.quadraticCurveTo(W * 0.18, H * 0.7, W * 0.36, H * 0.84)
  ctx.quadraticCurveTo(W * 0.46, H * 0.92, W * 0.42, H)
  ctx.closePath()
  ctx.fill()
}

/** The painted valley is the same for everyone: draw it once. */
let valley: HTMLCanvasElement | undefined
function builtInValley() {
  if (!valley) {
    valley = document.createElement('canvas')
    valley.width = 960
    valley.height = 720
    paintLandscape(valley)
  }
  return valley
}

/**
 * Dithers a picture into a palette inside `root` and, under the pointer, shows the original in a
 * round lens. The lens moves with `translate` only, one write per frame.
 */
export function createDitherLens(root: HTMLElement, initial: DitherLensOptions) {
  let options = initial
  const canvas = root.querySelector<HTMLCanvasElement>('[data-slot="canvas"]')!
  const lensBox = root.querySelector<HTMLElement>('[data-slot="lens"]')!
  const lensImage = root.querySelector<HTMLCanvasElement>('[data-slot="lens-image"]')!
  const ctx = canvas.getContext('2d')
  const lctx = lensImage.getContext('2d')
  const small = document.createElement('canvas')
  const sctx = small.getContext('2d', { willReadFrequently: true })

  // One probe per palette colour, resolved in place. Their 1 ms transition fires whenever a theme
  // changes a colour, so the picture is dithered again without polling.
  let probes: HTMLElement[] = []
  const buildProbes = () => {
    probes.forEach((p) => p.remove())
    probes = colorsOf(options).map((color) => {
      const probe = document.createElement('span')
      probe.setAttribute('aria-hidden', 'true')
      probe.style.cssText =
        'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
      probe.style.color = color
      probe.addEventListener('transitionend', onColor)
      return probe
    })
    root.append(...probes)
    rampDirty = true
  }
  const onColor = () => {
    rampDirty = true
    schedule()
  }
  const paletteKey = (o: DitherLensOptions) => colorsOf(o).join('|')

  let source: Source | null = null
  let disposed = false
  let visible = false
  let stale = false
  let rampDirty = true
  let sampleDirty = true
  let lensDirty = true
  let ramp = new Uint32Array(2)
  let image: ImageData | null = null
  let sampled = new Uint8ClampedArray(0)
  let sampledReady = false
  let width = 0 // css px
  let height = 0

  const resolveRamp = () => {
    const colors = probes
      .map((p) => resolveRgb(getComputedStyle(p).color))
      .sort((a, b) => luma(...a) - luma(...b))
    if (colors.length < 2) colors.push([255, 255, 255])
    if (ramp.length !== colors.length) ramp = new Uint32Array(colors.length)
    colors.forEach((c, i) => (ramp[i] = pack(c[0], c[1], c[2])))
    rampDirty = false
  }

  const render = () => {
    if (!source || !sctx || !ctx || !lctx) return
    // Off screen: remember that it is out of date and do it when it comes back.
    if (!visible) {
      stale = true
      return
    }
    stale = false
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    width = root.clientWidth
    height = root.clientHeight
    const cw = Math.max(1, Math.round(width * dpr))
    const ch = Math.max(1, Math.round(height * dpr))
    const block = Math.max(1, Math.round(options.pixelSize * dpr))
    const cols = Math.ceil(cw / block)
    const rows = Math.ceil(ch / block)

    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw
      canvas.height = ch
      sampleDirty = true
    }
    if (small.width !== cols || small.height !== rows) {
      small.width = cols
      small.height = rows
      image = null
      sampleDirty = true
    }
    if (rampDirty) resolveRamp()

    // The original, for the lens: only when the size or the picture changed.
    if (lensDirty && options.lens) {
      lensImage.width = cw
      lensImage.height = ch
      lensImage.style.width = `${width}px`
      lensImage.style.height = `${height}px`
      lctx.imageSmoothingQuality = 'high'
      drawCover(lctx, source, cw, ch)
      lensDirty = false
    }

    // Sampling and reading the picture back is the slow part: skip it when only colours changed.
    if (sampleDirty) {
      sctx.clearRect(0, 0, cols, rows)
      sctx.imageSmoothingQuality = 'high'
      drawCover(sctx, source, cols, rows)
      try {
        const px = sctx.getImageData(0, 0, cols, rows).data
        if (sampled.length !== px.length) sampled = new Uint8ClampedArray(px.length)
        sampled.set(px)
        sampledReady = true
      } catch {
        // cross-origin image without CORS: show it undithered rather than nothing
        sampledReady = false
        lensImage.width = cw
        lensImage.height = ch
        lctx.imageSmoothingQuality = 'high'
        drawCover(lctx, source, cw, ch)
        lensDirty = true
        ctx.drawImage(lensImage, 0, 0)
      }
      sampleDirty = false
    }
    if (!sampledReady) return

    image ??= new ImageData(cols, rows)
    dither(sampled, new Uint32Array(image.data.buffer), cols, rows, ramp, options.algorithm)
    sctx.putImageData(image, 0, 0)
    ctx.imageSmoothingEnabled = false
    ctx.clearRect(0, 0, cw, ch)
    ctx.drawImage(small, 0, 0, cols * block, rows * block)
  }
  function schedule() {
    enqueue(render)
  }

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
          sampleDirty = lensDirty = true
          schedule()
        })
        .catch(() => {})
    } else {
      source = builtInValley()
      sampleDirty = lensDirty = true
      schedule()
    }
  }

  let lastSize = ''
  const resizeObserver = new ResizeObserver(() => {
    rect = null
    const size = `${root.clientWidth}x${root.clientHeight}`
    if (size === lastSize) return
    lastSize = size
    sampleDirty = lensDirty = true
    schedule()
  })
  resizeObserver.observe(root)

  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    if (visible && stale) schedule()
  })
  intersectionObserver.observe(root)

  // hover lens: `translate` on the window, the opposite on its picture. Nothing repaints.
  let lx = 0
  let ly = 0
  let rect: DOMRect | null = null
  const sizeLens = () => {
    const d = `${options.lensRadius * 2}px`
    lensBox.style.width = lensBox.style.height = d
  }
  const placeLens = () => {
    const r = options.lensRadius
    lensBox.style.translate = `${(lx - r).toFixed(1)}px ${(ly - r).toFixed(1)}px`
    lensImage.style.translate = `${(r - lx).toFixed(1)}px ${(r - ly).toFixed(1)}px`
  }
  const aim = (e: PointerEvent) => {
    const r = rect ?? (rect = root.getBoundingClientRect())
    lx = e.clientX - r.left
    ly = e.clientY - r.top
  }
  const onMove = (e: PointerEvent) => {
    if (!options.lens) return
    aim(e)
    enqueue(placeLens)
  }
  const onScroll = () => (rect = null)
  const onEnter = (e: PointerEvent) => {
    if (!options.lens) return
    rect = root.getBoundingClientRect()
    aim(e)
    // Placed before it opens, so the spring grows from under the pointer.
    placeLens()
    root.dataset.lens = ''
    window.addEventListener('scroll', onScroll, { passive: true, capture: true })
  }
  const onLeave = () => {
    delete root.dataset.lens
    window.removeEventListener('scroll', onScroll, { capture: true })
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') onLeave()
  }
  root.addEventListener('pointerenter', onEnter)
  root.addEventListener('pointerdown', onEnter)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointerup', onUp)
  root.addEventListener('pointercancel', onLeave)

  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', options.alt)
  lensBox.setAttribute('aria-hidden', 'true')
  sizeLens()
  buildProbes()
  load()

  return {
    update(next: DitherLensOptions) {
      const previous = options
      options = next
      if (next.alt !== previous.alt) canvas.setAttribute('aria-label', next.alt)
      const palette = paletteKey(next) !== paletteKey(previous)
      if (palette) buildProbes()
      if (next.src !== previous.src) load()
      else if (
        palette ||
        next.pixelSize !== previous.pixelSize ||
        next.algorithm !== previous.algorithm ||
        (next.lens && !previous.lens)
      ) {
        if (next.pixelSize !== previous.pixelSize) sampleDirty = true
        schedule()
      }
      if (!next.lens) onLeave()
      else if (next.lensRadius !== previous.lensRadius) {
        sizeLens()
        placeLens()
      }
    },
    destroy() {
      disposed = true
      queue.delete(render)
      queue.delete(placeLens)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointerdown', onEnter)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onLeave)
      probes.forEach((p) => {
        p.removeEventListener('transitionend', onColor)
        p.remove()
      })
      onLeave()
    },
  }
}
