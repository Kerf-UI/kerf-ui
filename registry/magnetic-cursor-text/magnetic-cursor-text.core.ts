// The engine behind both the React and the Svelte component: no framework code.

export type MagneticCursorTextOptions = {
  /** The headline. */
  text: string
  /** How far the pull reaches from the pointer, in px. */
  radius: number
  /** Furthest a letter travels, in px. */
  strength: number
  /** Letters lean in and get heavier, or lean away and get lighter. */
  mode: 'attract' | 'repel'
}

// League Spartan's wght axis runs 100–900. K and C are Kerf's spring (stiffness, damping).
const BASE_W = 400
const MIN_W = 100
const MAX_W = 900
const REPEL_MIN_W = 260
const K = 170
const C = 17

// Written values are rounded: 0.05 px, 0.05 deg, whole weights. A frame that changes none of
// them writes nothing; a letter that changes one pays for one string.
const Q = 20
const WEIGHTS: string[] = []
const weightValue = (w: number) => (WEIGHTS[w] ??= `"wght" ${w}`)

// --- one ticker for every instance on the page -------------------------------------------
type Task = { step(dt: number): boolean; queued: boolean }
const tasks: Task[] = []
let raf = 0
let last = 0
let epoch = 0 // bumped on scroll and resize: cached pointer origins are stale after it
let scrollers = 0

const bump = () => epoch++

function loop(now: number) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60
  last = now
  // backwards, so a finished task can be swapped out with the one already stepped
  for (let i = tasks.length - 1; i >= 0; i--) {
    const task = tasks[i]
    if (!task.step(dt)) {
      task.queued = false
      tasks[i] = tasks[tasks.length - 1]
      tasks.pop()
    }
  }
  if (tasks.length) raf = requestAnimationFrame(loop)
  else {
    raf = 0
    last = 0
  }
}

function pause() {
  cancelAnimationFrame(raf)
  raf = 0
  last = 0
}

const onVisibility = () => {
  if (document.hidden) pause()
  else if (tasks.length && !raf) raf = requestAnimationFrame(loop)
}

function enqueue(task: Task) {
  if (task.queued) return
  task.queued = true
  tasks.push(task)
  if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
}

function watchScroll() {
  if (scrollers++) return
  document.addEventListener('visibilitychange', onVisibility)
  addEventListener('scroll', bump, { passive: true, capture: true })
  addEventListener('resize', bump, { passive: true })
}

function unwatchScroll() {
  if (--scrollers) return
  document.removeEventListener('visibilitychange', onVisibility)
  removeEventListener('scroll', bump, { capture: true })
  removeEventListener('resize', bump)
  pause()
}

/**
 * Fills `display` with one span per letter (grouped by word so a word never breaks) and
 * moves them on springs towards or away from the pointer. The letter nearest the pointer
 * turns Kerf red while it is pulled. Under reduced motion the letters are drawn and never move.
 */
export function createMagneticCursorText(
  root: HTMLElement,
  display: HTMLElement,
  initial: MagneticCursorTextOptions,
) {
  let options = initial
  let spans: HTMLSpanElement[] = []
  // geometry, then spring state, then the last value written, all flat and allocated on build
  let cx = new Float32Array(0)
  let cy = new Float32Array(0)
  let x = new Float32Array(0)
  let y = new Float32Array(0)
  let r = new Float32Array(0)
  let w = new Float32Array(0)
  let vx = new Float32Array(0)
  let vy = new Float32Array(0)
  let vr = new Float32Array(0)
  let vw = new Float32Array(0)
  let rest = new Uint8Array(0)
  let sx = new Int32Array(0)
  let sy = new Int32Array(0)
  let sr = new Int32Array(0)
  let sw = new Int32Array(0)
  let px = 0
  let py = 0
  let inside = false
  let visible = true
  let near = -1
  let width = -1
  // pointer origin, re-read only when the page scrolled or resized since
  let originEpoch = -1
  let ox = 0
  let oy = 0
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const task: Task = { step, queued: false }

  function build() {
    display.textContent = ''
    near = -1
    const words = options.text.split(/\s+/).filter(Boolean)
    words.forEach((word, wi) => {
      if (wi > 0) display.append(' ')
      const wd = document.createElement('span')
      wd.className = 'kerf-mct-word'
      for (const ch of word) {
        const c = document.createElement('span')
        c.className = 'kerf-mct-ch'
        c.textContent = ch
        wd.append(c)
      }
      display.append(wd)
    })
    spans = Array.from(display.querySelectorAll<HTMLSpanElement>('.kerf-mct-ch'))
    const n = spans.length
    cx = new Float32Array(n)
    cy = new Float32Array(n)
    x = new Float32Array(n)
    y = new Float32Array(n)
    r = new Float32Array(n)
    w = new Float32Array(n).fill(BASE_W)
    vx = new Float32Array(n)
    vy = new Float32Array(n)
    vr = new Float32Array(n)
    vw = new Float32Array(n)
    rest = new Uint8Array(n).fill(1)
    sx = new Int32Array(n)
    sy = new Int32Array(n)
    sr = new Int32Array(n)
    sw = new Int32Array(n).fill(BASE_W)
    measure()
  }

  // Runs on build, resize and font load, never in the frame loop. One layout for all reads,
  // then one for all writes.
  function measure() {
    for (const s of spans) s.style.width = ''
    const n = spans.length
    const widths = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const s = spans[i]
      cx[i] = s.offsetLeft + s.offsetWidth / 2
      cy[i] = s.offsetTop + s.offsetHeight / 2
      widths[i] = s.offsetWidth
    }
    // frozen, so weight changes never reflow the line
    for (let i = 0; i < n; i++) spans[i].style.width = widths[i] + 'px'
  }

  function setNear(i: number) {
    if (i === near) return
    if (near >= 0) spans[near]?.toggleAttribute('data-near', false)
    if (i >= 0) spans[i].toggleAttribute('data-near', true)
    near = i
  }

  function step(dt: number) {
    const R = Math.max(20, options.radius)
    const R2 = R * R
    const invR = 1 / R
    const S = options.strength
    const sign = options.mode === 'repel' ? -1 : 1
    let moving = false
    let nearest = -1
    let nearD = R
    for (let i = 0; i < spans.length; i++) {
      let tx = 0
      let ty = 0
      let tr = 0
      let tw = BASE_W
      if (inside) {
        const dx = px - cx[i]
        const dy = py - cy[i]
        const d2 = dx * dx + dy * dy
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1
          const f0 = 1 - d * invR
          const f = f0 * f0 * (3 - 2 * f0)
          const k = (f * sign) / d
          tx = dx * k * S
          ty = dy * k * S
          tr = dx * k * 9
          tw = sign > 0 ? BASE_W + f * (MAX_W - BASE_W) : BASE_W - f * (BASE_W - REPEL_MIN_W)
          if (d < nearD) {
            nearD = d
            nearest = i
          }
        }
      }
      // a letter at rest with nothing pulling it costs one comparison
      if (rest[i] === 1 && tx === 0 && ty === 0 && tr === 0 && tw === BASE_W) continue

      vx[i] += (K * (tx - x[i]) - C * vx[i]) * dt
      vy[i] += (K * (ty - y[i]) - C * vy[i]) * dt
      vr[i] += (K * (tr - r[i]) - C * vr[i]) * dt
      vw[i] += (K * (tw - w[i]) - C * vw[i]) * dt
      x[i] += vx[i] * dt
      y[i] += vy[i] * dt
      r[i] += vr[i] * dt
      w[i] += vw[i] * dt
      const still =
        Math.abs(tx - x[i]) < 0.05 &&
        Math.abs(ty - y[i]) < 0.05 &&
        Math.abs(tr - r[i]) < 0.02 &&
        Math.abs(tw - w[i]) < 0.5 &&
        Math.abs(vx[i]) + Math.abs(vy[i]) + Math.abs(vr[i]) < 0.05 &&
        Math.abs(vw[i]) < 1
      if (still) {
        x[i] = tx
        y[i] = ty
        r[i] = tr
        w[i] = tw
        vx[i] = vy[i] = vr[i] = vw[i] = 0
        rest[i] = tx === 0 && ty === 0 && tr === 0 && tw === BASE_W ? 1 : 0
      } else {
        moving = true
        rest[i] = 0
      }

      const qx = Math.round(x[i] * Q)
      const qy = Math.round(y[i] * Q)
      const qr = Math.round(r[i] * Q)
      if (qx !== sx[i] || qy !== sy[i] || qr !== sr[i]) {
        sx[i] = qx
        sy[i] = qy
        sr[i] = qr
        spans[i].style.transform = `translate3d(${qx / Q}px,${qy / Q}px,0) rotate(${qr / Q}deg)`
      }
      const qw = Math.round(Math.min(MAX_W, Math.max(MIN_W, w[i])))
      if (qw !== sw[i]) {
        sw[i] = qw
        spans[i].style.fontVariationSettings = weightValue(qw)
      }
    }
    setNear(nearest)
    if (moving && visible) return true
    root.toggleAttribute('data-live', false)
    return false
  }

  function kick() {
    if (!visible) return
    root.toggleAttribute('data-live', true)
    enqueue(task)
  }

  function onMove(e: PointerEvent) {
    if (reduced.matches) return
    if (originEpoch !== epoch) {
      const b = root.getBoundingClientRect()
      ox = b.left
      oy = b.top
      originEpoch = epoch
    }
    px = e.clientX - ox
    py = e.clientY - oy
    inside = true
    kick()
  }
  function onLeave() {
    inside = false
    kick()
  }

  build()
  watchScroll()
  // the frozen widths depend on the face being loaded
  document.fonts?.ready.then(() => {
    if (root.isConnected) measure()
  })
  const ro = new ResizeObserver(([entry]) => {
    const next = entry.contentRect.width
    if (next === width) return
    width = next
    originEpoch = -1
    measure()
  })
  ro.observe(root)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) kick()
  })
  io.observe(root)

  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerdown', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointercancel', onLeave)

  return {
    update(next: MagneticCursorTextOptions) {
      const rebuild = next.text !== options.text
      options = next
      if (rebuild) build()
      else kick()
    },
    destroy() {
      task.step = () => false
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerdown', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointercancel', onLeave)
      unwatchScroll()
    },
  }
}
