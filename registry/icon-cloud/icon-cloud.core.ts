// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

/** One thing on the sphere: inline SVG markup (drawn in `color`) or a picture URL. */
export type IconCloudItem = { label: string; svg?: string; src?: string }

export type IconCloudOptions = {
  items: IconCloudItem[]
  /** Colour of the inline SVG icons: whatever `currentColor` stands for in them. */
  color: string
  /** Fill of the disc behind each icon. */
  tileColor: string
  /** Outline of the disc. */
  borderColor: string
  /** Width of one icon in CSS pixels, before perspective. Follows the size of the cloud when left out. */
  iconSize?: number
  /** Stops the turn. A drag and a click still move the sphere. */
  paused: boolean
  /** Called when the visitor's reduced-motion setting pauses the cloud. */
  onPausedChange?: (paused: boolean) => void
  /** Ring around the icon the visitor clicked: the one place Kerf's red appears. */
  accentColor?: string
}

type Rgba = string
type Sprite = { canvas: HTMLCanvasElement; ready: boolean; waiters: Set<() => void> }

const TAU = Math.PI * 2
const COLOR_KEYS = ['color', 'tileColor', 'borderColor', 'accentColor'] as const
type ColorKey = (typeof COLOR_KEYS)[number]

/** Kerf's overshoot spring, as a curve: a little past the target, then home. */
const spring = (t: number) => 1 - Math.exp(-7 * t) * Math.cos(8 * t)

// ── Shared by every cloud on the page ───────────────────────────────────────

// One animation loop for all mounted clouds. It stops when none of them has
// anything to draw, and while the tab is hidden.
type Step = (now: number) => boolean
const active = new Set<Step>()
let raf = 0

function loop(now: number) {
  raf = 0
  for (const step of active) if (!step(now)) active.delete(step)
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

// Rasterised icons, shared by every cloud and kept between theme switches:
// the same icon at the same size and colours is baked once.
const spriteCache = new Map<string, Sprite>()
const SPRITE_LIMIT = 256

let probeContext: CanvasRenderingContext2D | null | undefined

/** Reads a probe's computed colour, whatever its syntax, as `rgba(…)`. */
function readColor(probe: HTMLElement): Rgba {
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return 'rgba(128,128,128,1)'
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = getComputedStyle(probe).color
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = probeContext.getImageData(0, 0, 1, 1).data
  return `rgba(${r},${g},${b},${(a! / 255).toFixed(3)})`
}

function bake(item: IconCloudItem, px: number, colors: Record<ColorKey, Rgba>): Sprite {
  const key = `${item.src ?? item.svg ?? ''}|${px}|${item.src ? '' : colors.color + colors.tileColor}|${colors.borderColor}`
  const cached = spriteCache.get(key)
  if (cached) return cached
  const sprite: Sprite = {
    canvas: document.createElement('canvas'),
    ready: false,
    waiters: new Set(),
  }
  if (spriteCache.size >= SPRITE_LIMIT) spriteCache.delete(spriteCache.keys().next().value!)
  spriteCache.set(key, sprite)
  sprite.canvas.width = sprite.canvas.height = px
  const c = sprite.canvas.getContext('2d')
  if (!c) return sprite
  const half = px / 2
  const ring = Math.max(1, px * 0.025)
  const disc = () => {
    c.beginPath()
    c.arc(half, half, half - ring, 0, TAU)
  }
  const outline = () => {
    disc()
    c.lineWidth = ring * 2
    c.strokeStyle = colors.borderColor
    c.stroke()
  }
  const img = new Image()
  img.onload = () => {
    if (item.src) {
      disc()
      c.save()
      c.clip()
      c.drawImage(img, 0, 0, px, px)
      c.restore()
      outline()
    } else {
      disc()
      c.fillStyle = colors.tileColor
      c.fill()
      outline()
      const inset = px * 0.24
      c.drawImage(img, inset, inset, px - inset * 2, px - inset * 2)
    }
    sprite.ready = true
    for (const wake of sprite.waiters) wake()
    sprite.waiters.clear()
  }
  img.onerror = () => spriteCache.delete(key)
  if (item.src) {
    img.crossOrigin = 'anonymous'
    img.src = item.src
  } else if (item.svg) {
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.svg.replaceAll('currentColor', colors.color))}`
  }
  return sprite
}

/** Points spread evenly on a unit sphere (a Fibonacci spiral), as x, y, z triples. */
function spherePoints(count: number) {
  const out = new Float32Array(count * 3)
  const step = 2 / count
  const turn = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < count; i += 1) {
    const y = i * step - 1 + step / 2
    const r = Math.sqrt(1 - y * y)
    out[i * 3] = Math.cos(i * turn) * r
    out[i * 3 + 1] = y
    out[i * 3 + 2] = Math.sin(i * turn) * r
  }
  return out
}

/**
 * Draws the sphere of icons into a canvas appended to `root`. Icons are drawn
 * back to front, fade and shrink with depth, follow a drag with inertia, drift
 * toward the pointer, and come to the front, on a spring, when clicked. The
 * icon that was clicked wears a red ring. Nothing runs while the cloud is off
 * screen, or still.
 */
export function createIconCloud(root: HTMLElement, initial: IconCloudOptions) {
  let options = initial
  const canvas = document.createElement('canvas')
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab'
  canvas.setAttribute('role', 'img')
  const ctx = canvas.getContext('2d')
  const colorOf = (key: ColorKey) =>
    key === 'accentColor' ? (options.accentColor ?? 'var(--primary)') : options[key]
  // One probe per colour. Its 1 ms transition fires when a theme changes the
  // colour, so the icons are drawn again without polling.
  const probes = Object.fromEntries(
    COLOR_KEYS.map((key) => {
      const probe = document.createElement('span')
      probe.style.cssText =
        'position:absolute;width:0;height:0;overflow:hidden;visibility:hidden;pointer-events:none;transition:color 1ms'
      probe.style.color = colorOf(key)
      return [key, probe]
    }),
  ) as Record<ColorKey, HTMLElement>
  root.append(canvas, ...Object.values(probes))

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const colors = {} as Record<ColorKey, Rgba>
  let points = new Float32Array(0)
  // Projection buffers, sized once per set of items and reused every frame.
  let px = new Float32Array(0)
  let py = new Float32Array(0)
  let pz = new Float32Array(0)
  let order = new Uint16Array(0)
  let sprites: Sprite[] = []
  let width = 0
  let height = 0
  let dpr = 1
  let rx = 0.2
  let ry = 0
  let vx = 0
  let vy = 0
  let last = 0
  let visible = false
  let dragging = false
  let moved = 0
  let downX = 0
  let downY = 0
  let hasPointer = false
  let pointerX = 0
  let pointerY = 0
  // Cached box of the canvas: read when the pointer arrives, not on every move.
  let boxLeft = 0
  let boxTop = 0
  let boxW = 1
  let boxH = 1
  let boxDirty = true
  let focusing = false
  let focusFromX = 0
  let focusFromY = 0
  let focusToX = 0
  let focusToY = 0
  let focusStart = 0
  let focusMs = 1
  // The clicked icon and how far its ring has grown (0 to 1).
  let ringOf = -1
  let ring = 0
  let paused = options.paused
  let recolorQueued = 0

  const radius = () => Math.min(width, height) * 0.37
  const iconPx = () => options.iconSize ?? Math.min(width, height) * 0.16

  // Smallest cheap step: the order stays almost sorted from one frame to the
  // next, so an insertion sort is a handful of comparisons.
  const sortByDepth = () => {
    for (let i = 1; i < order.length; i += 1) {
      const o = order[i]!
      const z = pz[o]!
      let j = i - 1
      while (j >= 0 && pz[order[j]!]! > z) {
        order[j + 1] = order[j]!
        j -= 1
      }
      order[j + 1] = o
    }
  }

  const project = () => {
    const R = radius()
    const cosX = Math.cos(rx)
    const sinX = Math.sin(rx)
    const cosY = Math.cos(ry)
    const sinY = Math.sin(ry)
    for (let i = 0; i < order.length; i += 1) {
      const x = points[i * 3]!
      const y = points[i * 3 + 1]!
      const z = points[i * 3 + 2]!
      const x1 = x * cosY + z * sinY
      const z1 = -x * sinY + z * cosY
      px[i] = x1 * R
      py[i] = (y * cosX - z1 * sinX) * R
      pz[i] = (y * sinX + z1 * cosX) * R
    }
    sortByDepth()
  }

  // 1 at the front of the sphere, 0.45 at the back.
  const scaleAt = (z: number, R: number) => 0.45 + (0.55 * (z + R)) / (R * 2)

  const draw = () => {
    if (!ctx || !width) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    project()
    const R = radius()
    const base = iconPx() * dpr
    const cx = (width / 2) * dpr
    const cy = (height / 2) * dpr
    for (let i = 0; i < order.length; i += 1) {
      const o = order[i]!
      const sprite = sprites[o]
      if (!sprite?.ready) continue
      const z = pz[o]!
      const size = base * scaleAt(z, R)
      const alpha = Math.max(0.2, Math.min(1, (z + R * 1.5) / (R * 2)))
      const x = cx + px[o]! * dpr
      const y = cy + py[o]! * dpr
      ctx.globalAlpha = alpha
      ctx.drawImage(sprite.canvas, x - size / 2, y - size / 2, size, size)
      if (o === ringOf && ring > 0) {
        ctx.globalAlpha = alpha * ring
        ctx.beginPath()
        ctx.arc(x, y, (size / 2) * (1.04 + (1 - ring) * 0.2), 0, TAU)
        ctx.lineWidth = Math.max(1.5, size * 0.05)
        ctx.strokeStyle = colors.accentColor
        ctx.stroke()
      }
    }
    ctx.globalAlpha = 1
  }

  const rasterize = () => {
    for (const key of COLOR_KEYS) colors[key] = readColor(probes[key])
    const size = Math.max(8, Math.round(iconPx() * dpr * 1.25))
    for (const sprite of sprites) sprite.waiters.delete(draw)
    sprites = options.items.map((item) => {
      const sprite = bake(item, size, colors)
      if (!sprite.ready) sprite.waiters.add(draw)
      return sprite
    })
  }

  const resize = () => {
    width = root.clientWidth
    height = root.clientHeight
    if (!width || !height) return
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    boxDirty = true
    rasterize()
    draw()
  }

  const settled = () =>
    !focusing && !dragging && Math.abs(vx) < 0.002 && Math.abs(vy) < 0.002 && (paused || !visible)

  const step: Step = (now) => {
    const dt = last ? Math.min((now - last) / 1000, 0.1) : 0
    last = now
    if (focusing) {
      const t = Math.min(1, (now - focusStart) / focusMs)
      const e = t >= 1 ? 1 : spring(t)
      rx = focusFromX + (focusToX - focusFromX) * e
      ry = focusFromY + (focusToY - focusFromY) * e
      ring = Math.min(1, ring + dt * 5)
      vx = vy = 0
      if (t >= 1) focusing = false
    } else if (!dragging) {
      // The sphere eases toward where the pointer is, or toward a slow drift.
      let steerX = 0
      let steerY = 0
      if (!paused) {
        if (hasPointer) {
          steerX = -pointerY * 0.9
          steerY = pointerX * 1.1
        } else steerY = 0.22
      }
      const k = 1 - Math.exp(-dt * 3)
      vx += (steerX - vx) * k
      vy += (steerY - vy) * k
      rx += vx * dt
      ry += vy * dt
    }
    draw()
    if (settled()) {
      last = 0
      return false
    }
    return true
  }

  const wake = () => {
    if (visible) start(step)
    else draw()
  }

  const refreshBox = () => {
    const box = canvas.getBoundingClientRect()
    boxLeft = box.left
    boxTop = box.top
    boxW = box.width || 1
    boxH = box.height || 1
    boxDirty = false
  }

  const onScroll = () => {
    boxDirty = true
  }

  const onEnter = () => {
    refreshBox()
  }

  const onDown = (event: PointerEvent) => {
    refreshBox()
    dragging = true
    moved = 0
    downX = event.clientX
    downY = event.clientY
    focusing = false
    ringOf = -1
    ring = 0
    canvas.setPointerCapture(event.pointerId)
    canvas.style.cursor = 'grabbing'
    wake()
  }

  let lastX = 0
  let lastY = 0
  let lastT = 0
  const onMove = (event: PointerEvent) => {
    if (boxDirty) refreshBox()
    if (event.pointerType === 'mouse' && !dragging) {
      pointerX = ((event.clientX - boxLeft) / boxW) * 2 - 1
      pointerY = ((event.clientY - boxTop) / boxH) * 2 - 1
      hasPointer = true
      wake()
    }
    if (!dragging) return
    const now = performance.now()
    if (!lastT) {
      lastX = event.clientX
      lastY = event.clientY
      lastT = now
    }
    const dx = event.clientX - lastX
    const dy = event.clientY - lastY
    const dt = Math.max((now - lastT) / 1000, 0.008)
    ry += dx * 0.008
    rx -= dy * 0.008
    vy = Math.max(-5, Math.min(5, (dx * 0.008) / dt))
    vx = Math.max(-5, Math.min(5, (-dy * 0.008) / dt))
    lastX = event.clientX
    lastY = event.clientY
    lastT = now
    moved = Math.max(moved, Math.hypot(event.clientX - downX, event.clientY - downY))
    // A running loop draws this frame; draw here only when none is.
    if (!visible) draw()
  }

  const onUp = (event: PointerEvent) => {
    if (!dragging) return
    dragging = false
    lastT = 0
    canvas.style.cursor = 'grab'
    if (moved < 5) clickAt(event.clientX - boxLeft, event.clientY - boxTop)
    wake()
  }

  const onLeave = () => {
    hasPointer = false
    wake()
  }

  // A click on an icon turns the sphere until that icon faces the visitor.
  const clickAt = (x: number, y: number) => {
    const R = radius()
    const half = (iconPx() / 2) * 1.1
    for (let i = order.length - 1; i >= 0; i -= 1) {
      const o = order[i]!
      const z = pz[o]!
      const reach = half * scaleAt(z, R)
      if (Math.hypot(x - (width / 2 + px[o]!), y - (height / 2 + py[o]!)) > reach || z < -R * 0.2)
        continue
      const qx = points[o * 3]!
      const qy = points[o * 3 + 1]!
      const qz = points[o * 3 + 2]!
      const toY = Math.atan2(-qx, qz)
      const toX = Math.atan2(qy, Math.hypot(qx, qz))
      let delta = (toY - ry) % TAU
      if (delta > Math.PI) delta -= TAU
      if (delta < -Math.PI) delta += TAU
      const distance = Math.hypot(delta, toX - rx)
      focusFromX = rx
      focusFromY = ry
      focusToX = toX
      focusToY = ry + delta
      focusStart = performance.now()
      focusMs = Math.min(1800, Math.max(700, distance * 900))
      focusing = true
      ringOf = o
      ring = 0
      return
    }
  }

  const size = () => {
    const n = options.items.length
    points = spherePoints(n)
    px = new Float32Array(n)
    py = new Float32Array(n)
    pz = new Float32Array(n)
    order = Uint16Array.from({ length: n }, (_, i) => i)
    ringOf = -1
    ring = 0
  }

  const sync = () => {
    paused = options.paused
    wake()
  }

  const onReduced = () => {
    if (reduced.matches) options.onPausedChange?.(true)
  }

  // Theme change: the four probes finish their 1 ms transition together, so
  // bake once for all of them.
  const recolor = () => {
    if (recolorQueued) return
    recolorQueued = requestAnimationFrame(() => {
      recolorQueued = 0
      rasterize()
      draw()
    })
  }

  const label = () => `Cloud of icons: ${options.items.map((item) => item.label).join(', ')}`

  const resizeObserver = new ResizeObserver(resize)
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    if (visible) wake()
    else {
      active.delete(step)
      last = 0
    }
  })
  canvas.addEventListener('pointerenter', onEnter)
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  window.addEventListener('scroll', onScroll, { passive: true })
  for (const probe of Object.values(probes)) probe.addEventListener('transitionend', recolor)
  reduced.addEventListener('change', onReduced)
  size()
  canvas.setAttribute('aria-label', label())
  resizeObserver.observe(root)
  intersectionObserver.observe(root)
  onReduced()
  if (reduced.matches) paused = true
  resize()

  return {
    update(next: IconCloudOptions) {
      const previous = options
      options = next
      let rebuild = false
      if (next.items !== previous.items) {
        const same =
          next.items.length === previous.items.length &&
          next.items.every(
            (item, i) =>
              item.svg === previous.items[i]!.svg &&
              item.src === previous.items[i]!.src &&
              item.label === previous.items[i]!.label,
          )
        if (!same) {
          size()
          canvas.setAttribute('aria-label', label())
          rebuild = true
        }
      }
      for (const key of COLOR_KEYS) {
        const value = colorOf(key)
        if (probes[key].style.color !== value) probes[key].style.color = value
      }
      if (next.iconSize !== previous.iconSize) rebuild = true
      if (rebuild) rasterize()
      sync()
    },
    destroy() {
      active.delete(step)
      cancelAnimationFrame(recolorQueued)
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      window.removeEventListener('scroll', onScroll)
      reduced.removeEventListener('change', onReduced)
      for (const sprite of sprites) sprite.waiters.delete(draw)
      for (const probe of Object.values(probes)) {
        probe.removeEventListener('transitionend', recolor)
        probe.remove()
      }
      canvas.remove()
    },
  }
}
