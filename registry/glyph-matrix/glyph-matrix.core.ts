// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type GlyphMatrixOptions = {
  /** Characters to pick from at random. */
  glyphs: string
  /** Size of one cell in pixels. The font is 2px smaller. */
  cellSize: number
  /** Share of the cells, from 0 to 1, that change on each tick. */
  mutationRate: number
  /** Milliseconds between two ticks. */
  interval: number
  /** How far the glyphs fade toward the bottom, from 0 (not at all) to 1. */
  fadeBottom: number
  /** Any CSS colour: `currentColor`, `var(--primary)`, `oklch(…)`. */
  color: string
  /** Lights the cell that just changed in the theme's red. */
  accent: boolean
}

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads a probe's computed colour, whatever its syntax, as straight RGBA. */
function readColor(probe: HTMLElement): [string, number] {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return ['rgb(128 128 128)', 1]
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#808080'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probeContext.getImageData(0, 0, 1, 1).data
  return [`rgb(${r} ${g} ${b})`, a! / 255]
}

type Instance = { step: (now: number) => void }

// One ticker for every mounted matrix. It runs only while one is on screen.
const running = new Set<Instance>()
let ticker = 0
const loop = (now: number) => {
  ticker = running.size ? requestAnimationFrame(loop) : 0
  for (const instance of running) instance.step(now)
}
const start = (instance: Instance) => {
  running.add(instance)
  if (!ticker) ticker = requestAnimationFrame(loop)
}
const stop = (instance: Instance) => {
  running.delete(instance)
  if (!running.size && ticker) {
    cancelAnimationFrame(ticker)
    ticker = 0
  }
}

/**
 * Draws the glyphs into a canvas appended to `root`. A tick repaints only the
 * cells that changed, nothing runs while the canvas is off screen, in a hidden
 * tab or under reduced motion, and every matrix shares one animation frame.
 * The newest cell lights up in the theme's red: the one thing that is "now".
 */
export function createGlyphMatrix(root: HTMLElement, initial: GlyphMatrixOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.display = 'block'
  const ctx = canvas.getContext('2d')
  // Resolve the colours in place. A 1 ms transition fires whenever a theme
  // changes one, so the glyphs repaint without polling.
  const probeStyle =
    'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms;'
  const probe = document.createElement('span')
  probe.style.cssText = `${probeStyle}font-family:var(--font-mono,ui-monospace,Menlo,monospace)`
  probe.style.color = options.color
  const accentProbe = document.createElement('span')
  accentProbe.style.cssText = `${probeStyle}color:var(--primary,#d62f33)`
  root.append(canvas, probe, accentProbe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let glyphs: string[] = []
  let cells = new Uint8Array(0)
  let alphas = new Float32Array(0)
  let cols = 0
  let rows = 0
  let width = 0
  let height = 0
  let fill = 'rgb(128 128 128)'
  let accentFill = 'rgb(214 47 51)'
  let colorAlpha = 1
  let hot = -1
  let last = 0
  let visible = false
  let tabVisible = !document.hidden
  let live = false

  const pick = () => Math.floor(Math.random() * glyphs.length)

  // Fade is a function of the row only: precompute it per resize.
  let fades = new Float32Array(0)

  const paintCell = (i: number, color: string) => {
    const { cellSize } = options
    const y = Math.floor(i / cols)
    const x = i - y * cols
    ctx!.clearRect(x * cellSize, y * cellSize, cellSize, cellSize)
    ctx!.globalAlpha = alphas[i]! * fades[y]! * colorAlpha
    ctx!.fillStyle = color
    ctx!.fillText(glyphs[cells[i]!] ?? ' ', x * cellSize, y * cellSize)
  }

  const draw = () => {
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    ctx.font = `${options.cellSize - 2}px ${getComputedStyle(probe).fontFamily}`
    ctx.textBaseline = 'top'
    for (let i = 0; i < cells.length; i += 1) paintCell(i, i === hot ? accentFill : fill)
  }

  const recolor = () => {
    ;[fill, colorAlpha] = readColor(probe)
    accentFill = readColor(accentProbe)[0]
    draw()
  }

  const resize = () => {
    if (!ctx) return
    // Dense text: a cap of 2 keeps the backing store small on 3x screens.
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = root.clientWidth
    height = root.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    glyphs = Array.from(options.glyphs)
    cols = Math.ceil(width / options.cellSize)
    rows = Math.ceil(height / options.cellSize)
    cells = new Uint8Array(cols * rows)
    alphas = new Float32Array(cols * rows)
    for (let i = 0; i < cells.length; i += 1) {
      cells[i] = pick()
      alphas[i] = 0.05 + Math.random() * 0.35
    }
    fades = new Float32Array(rows)
    for (let y = 0; y < rows; y += 1) {
      fades[y] = options.fadeBottom > 0 ? 1 - (y / rows) * options.fadeBottom : 1
    }
    hot = -1
    recolor()
  }

  const instance: Instance = {
    step(now) {
      if (now - last < options.interval || !ctx) return
      last = now
      const total = cells.length
      if (!total || !glyphs.length) return
      const previous = hot
      hot = -1
      if (previous >= 0) paintCell(previous, fill)
      const mutations = Math.max(1, Math.floor(total * options.mutationRate))
      for (let n = 0; n < mutations; n += 1) {
        const i = Math.floor(Math.random() * total)
        cells[i] = pick()
        alphas[i] = 0.05 + Math.random() * 0.45
        if (n === mutations - 1 && options.accent) {
          hot = i
          // The red cell is always legible, whatever the random alpha was.
          alphas[i] = 0.9
        }
        paintCell(i, i === hot ? accentFill : fill)
      }
    },
  }

  const sync = () => {
    const run = visible && tabVisible && !reduced.matches
    if (run && !live) {
      live = true
      last = 0
      start(instance)
    } else if (!run && live) {
      live = false
      stop(instance)
    }
  }

  const onVisibility = () => {
    tabVisible = !document.hidden
    sync()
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
  document.addEventListener('visibilitychange', onVisibility)
  resize()

  return {
    update(next: GlyphMatrixOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) {
        probe.style.color = next.color
        recolor()
      }
      if (
        next.glyphs !== previous.glyphs ||
        next.cellSize !== previous.cellSize ||
        next.fadeBottom !== previous.fadeBottom
      ) {
        resize()
      } else if (next.accent !== previous.accent && hot >= 0) {
        const i = hot
        hot = -1
        if (ctx) paintCell(i, fill)
      }
    },
    destroy() {
      stop(instance)
      live = false
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      probe.removeEventListener('transitionend', recolor)
      accentProbe.removeEventListener('transitionend', recolor)
      reduced.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', onVisibility)
      canvas.remove()
      probe.remove()
      accentProbe.remove()
    },
  }
}
