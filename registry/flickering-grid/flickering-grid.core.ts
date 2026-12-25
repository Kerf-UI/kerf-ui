// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type FlickeringGridOptions = {
  /** Side of one square, in CSS pixels. */
  squareSize: number
  /** Space between squares, in CSS pixels. */
  gridGap: number
  /** Chance per second that a square picks a new opacity. */
  flickerChance: number
  /** Any CSS colour: `currentColor`, `var(--primary)`, `oklch(…)`. */
  color: string
  /** Highest opacity a square reaches, from 0 to 1. */
  maxOpacity: number
  /** Fixed canvas width in CSS pixels. Fills the element when left out. */
  width?: number
  /** Fixed canvas height in CSS pixels. Fills the element when left out. */
  height?: number
}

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

type Step = (now: number) => void

// One animation loop for every grid on the page. It runs while at least one
// grid is on screen and animating, and stops by itself otherwise.
const running: Step[] = []
let loop = 0

function runAll(now: number) {
  loop = 0
  for (let i = 0; i < running.length; i += 1) running[i]!(now)
  if (running.length) loop = requestAnimationFrame(runAll)
}

function join(step: Step) {
  running.push(step)
  if (!loop) loop = requestAnimationFrame(runAll)
}

function leave(step: Step) {
  const at = running.indexOf(step)
  if (at >= 0) running.splice(at, 1)
  if (!running.length && loop) {
    cancelAnimationFrame(loop)
    loop = 0
  }
}

/**
 * Draws the grid into a canvas appended to `root`. Only the squares that
 * change are repainted on a frame, and nothing runs while the grid is off
 * screen, the tab is hidden or the visitor asks for reduced motion.
 */
export function createFlickeringGrid(root: HTMLElement, initial: FlickeringGridOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.display = 'block'
  const ctx = canvas.getContext('2d')
  // Resolves the colour in place. Its 1 ms transition fires whenever a theme
  // changes the colour, so the grid repaints without polling.
  const probe = document.createElement('span')
  probe.style.cssText =
    'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
  probe.style.color = options.color
  root.append(canvas, probe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let squares = new Float32Array(0)
  let rows = 0
  let step = 0
  let size = 0
  let fill = 'rgb(0 0 0)'
  let alpha = 1
  let last = 0
  let visible = false
  let active = false

  const paint = (index: number, clear: boolean) => {
    if (!ctx) return
    const x = Math.round(Math.floor(index / rows) * step)
    const y = Math.round((index % rows) * step)
    if (clear) ctx.clearRect(x, y, size, size)
    ctx.globalAlpha = squares[index]! * alpha
    ctx.fillRect(x, y, size, size)
  }

  const paintAll = () => {
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = fill
    for (let i = 0; i < squares.length; i += 1) paint(i, false)
  }

  const recolor = () => {
    ;[fill, alpha] = readColor(probe)
    paintAll()
  }

  const resize = () => {
    const width = options.width ?? root.clientWidth
    const height = options.height ?? root.clientHeight
    // Squares are a few pixels wide: past 2x the extra pixels are invisible.
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    const pitch = options.squareSize + options.gridGap
    const cols = Math.ceil(width / pitch)
    rows = Math.ceil(height / pitch)
    step = pitch * dpr
    size = Math.max(1, Math.round(options.squareSize * dpr))
    squares = new Float32Array(cols * rows)
    for (let i = 0; i < squares.length; i += 1) squares[i] = Math.random() * options.maxOpacity
    paintAll()
  }

  // Each square flips with probability `flickerChance * dt`; drawing that many
  // random squares is the same thing without testing every square.
  const tick: Step = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    const expected = squares.length * Math.min(1, options.flickerChance * dt)
    if (ctx) ctx.fillStyle = fill
    for (let n = Math.floor(expected + Math.random()); n > 0; n -= 1) {
      const index = Math.floor(Math.random() * squares.length)
      squares[index] = Math.random() * options.maxOpacity
      paint(index, true)
    }
  }

  const sync = () => {
    const wanted = visible && !reduced.matches
    if (wanted === active) return
    active = wanted
    if (wanted) {
      last = 0
      join(tick)
    } else leave(tick)
  }

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    sync()
  })
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  probe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', sync)
  ;[fill, alpha] = readColor(probe)
  resize()

  return {
    update(next: FlickeringGridOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) {
        probe.style.color = next.color
        recolor()
      }
      if (
        next.squareSize !== previous.squareSize ||
        next.gridGap !== previous.gridGap ||
        next.maxOpacity !== previous.maxOpacity ||
        next.width !== previous.width ||
        next.height !== previous.height
      ) {
        resize()
      }
    },
    destroy() {
      leave(tick)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      probe.removeEventListener('transitionend', recolor)
      reduced.removeEventListener('change', sync)
      canvas.remove()
      probe.remove()
    },
  }
}
