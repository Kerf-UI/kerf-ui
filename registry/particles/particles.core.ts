// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type ParticlesOptions = {
  /** Number of dots. */
  quantity: number
  /** How firmly the dots stay put against the pointer. The lower, the stronger the pull. */
  staticity: number
  /** How slowly the dots follow the pointer. The higher, the lazier. */
  ease: number
  /** Radius added to every dot, in CSS pixels. A dot is `size` or `size + 1` wide. */
  size: number
  /** Any CSS colour: `currentColor`, `var(--primary)`, `oklch(…)`. */
  color: string
  /** Constant drift along x, in pixels per frame at 60 fps. */
  vx: number
  /** Constant drift along y, in pixels per frame at 60 fps. */
  vy: number
  /** Share of the dots (0 to 1) drawn in Kerf red, `var(--primary)`. 0 keeps them all in `color`. */
  accent: number
}

const TAU = Math.PI * 2
const MAX_DT = 3
/** Beyond this many pixels from the edge a dot is at full opacity. */
const FADE_DISTANCE = 20
/** Opacity is quantised into this many steps so dots of one step share one path and one fill. */
const LEVELS = 10

// -------------------------------------------------------------- shared ticker
// One requestAnimationFrame loop drives every field on the page. It runs only
// while some field is visible, and sleeps in hidden tabs.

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

// One scroll listener for all fields: it only bumps a counter, and a field
// measures its box again on the next pointer move after the counter changed.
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

function makeProbe(color: string) {
  // Resolves the colour in place. Its 1 ms transition fires whenever a theme
  // changes the colour, so the dots repaint without polling.
  const probe = document.createElement('span')
  probe.style.cssText =
    'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
  probe.style.color = color
  return probe
}

/**
 * Draws drifting dots into a canvas appended to `root`. Dots lean toward the
 * pointer while it is over the box, fade at the edges, and nothing runs while
 * the box is off screen. With reduced motion one still frame is drawn.
 *
 * Dots live in typed arrays and are drawn grouped by opacity step, so a frame
 * is at most `2 × (LEVELS + 1)` fills however many dots there are, and no
 * object is created while it runs.
 */
export function createParticles(root: HTMLElement, initial: ParticlesOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'display:block;width:100%;height:100%'
  const ctx = canvas.getContext('2d')
  const probe = makeProbe(options.color)
  const accentProbe = makeProbe('var(--primary)')
  root.append(canvas, probe, accentProbe)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let x = new Float32Array(0)
  let y = new Float32Array(0)
  // Offset caused by the pointer.
  let ox = new Float32Array(0)
  let oy = new Float32Array(0)
  let radius = new Float32Array(0)
  let alpha = new Float32Array(0)
  let targetAlpha = new Float32Array(0)
  let dx = new Float32Array(0)
  let dy = new Float32Array(0)
  // How far each dot is pulled: dots differ so the field has depth.
  let pull = new Float32Array(0)
  // Scratch for the per-frame grouping: dot indices ordered by (group, level).
  let order = new Uint16Array(0)
  const buckets = new Int32Array(2 * (LEVELS + 1) + 1)
  const fills = ['rgb(0 0 0)', 'rgb(0 0 0)']
  const alphas = [1, 1]
  let n = 0
  let accentFrom = 0
  let width = 0
  let height = 0
  let visible = false
  let running = false
  // Pointer position from the centre of the box; 0 while it is elsewhere.
  let pointerX = 0
  let pointerY = 0
  // The box on screen, measured on resize and again after a scroll.
  let rectLeft = 0
  let rectTop = 0
  let rectScale = 1
  let rectEpoch = -1

  const spawn = (i: number) => {
    x[i] = Math.floor(Math.random() * width)
    y[i] = Math.floor(Math.random() * height)
    ox[i] = 0
    oy[i] = 0
    radius[i] = Math.floor(Math.random() * 2) + options.size
    alpha[i] = 0
    targetAlpha[i] = Math.round((Math.random() * 0.6 + 0.1) * 10) / 10
    dx[i] = (Math.random() - 0.5) * 0.1
    dy[i] = (Math.random() - 0.5) * 0.1
    pull[i] = 0.1 + Math.random() * 4
  }

  const allocate = (length: number) => {
    const grow = (from: Float32Array) => {
      const next = new Float32Array(length)
      next.set(from.subarray(0, Math.min(from.length, length)))
      return next
    }
    x = grow(x)
    y = grow(y)
    ox = grow(ox)
    oy = grow(oy)
    radius = grow(radius)
    alpha = grow(alpha)
    targetAlpha = grow(targetAlpha)
    dx = grow(dx)
    dy = grow(dy)
    pull = grow(pull)
    order = new Uint16Array(length)
  }

  const setAccent = () => {
    accentFrom = n - Math.round(n * Math.min(1, Math.max(0, options.accent)))
  }

  /** Sorts the dot indices by (colour, opacity step): a counting sort, no allocation. */
  const group = () => {
    buckets.fill(0)
    const stride = LEVELS + 1
    for (let i = 0; i < n; i += 1) {
      const level = Math.round(Math.min(1, alpha[i]!) * LEVELS)
      buckets[(i >= accentFrom ? stride : 0) + level + 1]! += 1
    }
    for (let b = 1; b < buckets.length; b += 1) buckets[b]! += buckets[b - 1]!
    return stride
  }

  const paint = () => {
    if (!ctx) return
    ctx.clearRect(0, 0, width, height)
    const stride = group()
    // `buckets[b]` is now where run b starts; filling `order` advances it to where run b ends.
    for (let i = 0; i < n; i += 1) {
      const level = Math.round(Math.min(1, alpha[i]!) * LEVELS)
      order[buckets[(i >= accentFrom ? stride : 0) + level]!++] = i
    }
    let from = 0
    for (let b = 0; b < 2 * stride; b += 1) {
      const to = buckets[b]!
      const level = b % stride
      if (to > from && level > 0) {
        const colour = b >= stride ? 1 : 0
        ctx.fillStyle = fills[colour]!
        ctx.globalAlpha = (level / LEVELS) * alphas[colour]!
        ctx.beginPath()
        for (let j = from; j < to; j += 1) {
          const i = order[j]!
          const r = radius[i]!
          const cx = x[i]! + ox[i]!
          ctx.moveTo(cx + r, y[i]! + oy[i]!)
          ctx.arc(cx, y[i]! + oy[i]!, r, 0, TAU)
        }
        ctx.fill()
      }
      from = to
    }
  }

  /** The frame shown when nothing moves: every dot at its resting opacity. */
  const paintStill = () => {
    for (let i = 0; i < n; i += 1) {
      alpha[i] = targetAlpha[i]!
      ox[i] = 0
      oy[i] = 0
    }
    paint()
  }

  const reset = () => {
    n = Math.min(65535, Math.max(0, Math.round(options.quantity)))
    allocate(n)
    setAccent()
    for (let i = 0; i < n; i += 1) spawn(i)
    if (reduced.matches) paintStill()
    else paint()
  }

  const recolor = () => {
    ;[fills[0]!, alphas[0]!] = readColor(probe)
    ;[fills[1]!, alphas[1]!] = readColor(accentProbe)
    if (!running) paint()
  }

  const measure = () => {
    const rect = root.getBoundingClientRect()
    rectLeft = rect.left
    rectTop = rect.top
    // The box may sit in a zoomed or scaled container: the pointer and the box are measured on
    // screen, the result is written in the element's own pixels.
    rectScale = rect.width / root.offsetWidth || 1
    rectEpoch = layoutEpoch
  }

  const resize = () => {
    const nextWidth = root.clientWidth
    const nextHeight = root.clientHeight
    if (!nextWidth || !nextHeight) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(nextWidth * dpr)
    canvas.height = Math.round(nextHeight * dpr)
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
    // Keep the field where it is: scale the dots instead of drawing a new one.
    if (width && height) {
      for (let i = 0; i < n; i += 1) {
        x[i]! *= nextWidth / width
        y[i]! *= nextHeight / height
      }
    }
    width = nextWidth
    height = nextHeight
    rectEpoch = -1
    if (n) paint()
    else reset()
    recolor()
  }

  const item: Item = {
    queued: false,
    step(k) {
      if (!running) return false
      const follow = 1 - (1 - 1 / Math.max(1, options.ease)) ** k
      const lean = 1 / options.staticity
      const targetX = pointerX * lean
      const targetY = pointerY * lean
      const fadeIn = 0.02 * k
      const driftX = options.vx * k
      const driftY = options.vy * k
      for (let i = 0; i < n; i += 1) {
        const r = radius[i]!
        const edge = Math.min(
          x[i]! + ox[i]! - r,
          width - x[i]! - ox[i]! - r,
          y[i]! + oy[i]! - r,
          height - y[i]! - oy[i]! - r,
        )
        const fade = edge / FADE_DISTANCE
        const target = targetAlpha[i]!
        alpha[i] = fade > 1 ? Math.min(target, alpha[i]! + fadeIn) : target * Math.max(fade, 0)
        x[i]! += dx[i]! * k + driftX
        y[i]! += dy[i]! * k + driftY
        const p = pull[i]!
        ox[i]! += (targetX * p - ox[i]!) * follow
        oy[i]! += (targetY * p - oy[i]!) * follow
        if (x[i]! < -r || x[i]! > width + r || y[i]! < -r || y[i]! > height + r) spawn(i)
      }
      paint()
      return true
    },
  }

  const onPointer = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    if (rectEpoch !== layoutEpoch) measure()
    const px = (event.clientX - rectLeft) / rectScale - width / 2
    const py = (event.clientY - rectTop) / rectScale - height / 2
    const inside = Math.abs(px) < width / 2 && Math.abs(py) < height / 2
    pointerX = inside ? px : 0
    pointerY = inside ? py : 0
  }

  const sync = () => {
    const shouldRun = visible && !reduced.matches
    if (shouldRun && !running) {
      running = true
      rectEpoch = -1
      // The canvas ignores the pointer, so the page listens on its behalf, while the field runs.
      window.addEventListener('pointermove', onPointer, { passive: true })
      if (!scrollListening) {
        scrollListening = true
        window.addEventListener('scroll', bumpEpoch, { passive: true, capture: true })
      }
      wake(item)
    } else if (!shouldRun && running) {
      running = false
      window.removeEventListener('pointermove', onPointer)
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
    update(next: ParticlesOptions) {
      const previous = options
      options = next
      if (next.color !== previous.color) {
        probe.style.color = next.color
        recolor()
      }
      if (next.size !== previous.size) {
        reset()
      } else if (next.quantity !== previous.quantity) {
        const before = n
        n = Math.min(65535, Math.max(0, Math.round(next.quantity)))
        allocate(n)
        setAccent()
        for (let i = before; i < n; i += 1) spawn(i)
        if (!running) paint()
      } else if (next.accent !== previous.accent) {
        setAccent()
        if (!running) paint()
      }
    },
    destroy() {
      running = false
      window.removeEventListener('pointermove', onPointer)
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
