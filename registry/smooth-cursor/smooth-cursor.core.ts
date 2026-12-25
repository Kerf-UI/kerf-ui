// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type SpringConfig = {
  damping: number
  stiffness: number
  mass: number
  /** Distance under which a spring counts as arrived. */
  restDelta: number
}

export type SmoothCursorOptions = {
  /** Spring of the position. Rotation and scale use their own, stiffer springs. */
  springConfig?: Partial<SpringConfig>
  /** Take over the whole page instead of the parent element. */
  global?: boolean
}

type Spring = { value: number; velocity: number; target: number }

const DEFAULT_SPRING: SpringConfig = { damping: 45, stiffness: 400, mass: 1, restDelta: 0.001 }
const ROTATION = { damping: 60, stiffness: 300 }
// Kerf's press: the arrow dips on a springy overshoot (stiff, a little under-damped).
const SCALE = { damping: 35, stiffness: 500 }
const MOVE_SCALE = 0.95
const PRESS_SCALE = 0.86
/** Fastest pointer, in pixels per millisecond, that still counts as standing still. */
const MIN_SPEED = 0.1
const SETTLE_MS = 150
const SUBSTEP = 1 / 240
const HOST = 'data-kerf-smooth-cursor'
const STYLE_ID = 'kerf-smooth-cursor'

const spring = (value = 0): Spring => ({ value, velocity: 0, target: value })

/** Semi-implicit Euler in small steps: stable for any spring the user picks. No allocation. */
function step(s: Spring, dt: number, damping: number, stiffness: number, mass: number) {
  const steps = Math.ceil(dt / SUBSTEP)
  const h = dt / steps
  for (let i = 0; i < steps; i += 1) {
    s.velocity += ((-stiffness * (s.value - s.target) - damping * s.velocity) / mass) * h
    s.value += s.velocity * h
  }
}

const settled = (s: Spring, restDelta: number) =>
  Math.abs(s.target - s.value) <= restDelta && Math.abs(s.velocity) <= 0.05

/** Hides the native cursor on the host and everything inside it, links and buttons included. */
function injectStyle() {
  if (document.getElementById(STYLE_ID)) return
  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = `[${HOST}], [${HOST}] * { cursor: none !important; }`
  document.head.append(style)
}

// One loop for every cursor on the page: it runs while at least one of them is moving.
type Cursor = { frame: (now: number) => boolean }
const live: Cursor[] = []
let loopId = 0

function loop(now: number) {
  loopId = 0
  for (let i = live.length - 1; i >= 0; i -= 1) {
    if (!live[i]!.frame(now)) live.splice(i, 1)
  }
  if (live.length) loopId = requestAnimationFrame(loop)
}

function join(c: Cursor) {
  if (!live.includes(c)) live.push(c)
  if (!loopId) loopId = requestAnimationFrame(loop)
}

// Under CSS zoom a fixed element's offsets are zoomed too: undo it so it sits on the pointer.
const zoomOf = (node: Element) =>
  (node as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1

/**
 * Puts the cursor in the top layer, where no parent can move or clip it: a fixed element inside a
 * transformed or contained box is placed against that box, not against the screen. Called on every
 * entry, so it also comes above a dialog opened since the last one.
 */
function raise(el: HTMLElement) {
  if (!el.showPopover) return
  el.popover = 'manual'
  if (el.matches(':popover-open')) el.hidePopover()
  el.showPopover()
  void el.offsetWidth // laid out at rest first, so that its entrance plays
}

/**
 * Drives the cursor element `el`: a spring follows the pointer over its parent
 * (or the whole page), turns toward the direction of travel and shrinks a
 * little while moving, and dips further while a button is held. The native
 * cursor is hidden only while this is active, so it is untouched on touch
 * screens and under reduced motion. The shared loop runs only while something moves.
 */
export function createSmoothCursor(el: HTMLElement, initial: SmoothCursorOptions = {}) {
  injectStyle()
  let options = initial
  const fine = window.matchMedia('(any-hover: hover) and (any-pointer: fine)')
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const x = spring()
  const y = spring()
  const rotation = spring()
  const scale = spring(1)
  let host: HTMLElement | null = null
  let active = false
  let pressed = false
  let running = false
  let last = 0
  let sampleX = 0
  let sampleY = 0
  let sampleTime = 0
  let angle = 0
  let turned = 0
  let calm = 0
  let zoom = 1
  // The position spring, resolved once per update instead of merged every frame.
  let damping = DEFAULT_SPRING.damping
  let stiffness = DEFAULT_SPRING.stiffness
  let mass = DEFAULT_SPRING.mass
  let rest = DEFAULT_SPRING.restDelta

  const resolve = () => {
    const c = options.springConfig
    damping = c?.damping ?? DEFAULT_SPRING.damping
    stiffness = c?.stiffness ?? DEFAULT_SPRING.stiffness
    mass = c?.mass ?? DEFAULT_SPRING.mass
    rest = c?.restDelta ?? DEFAULT_SPRING.restDelta
  }
  resolve()

  const render = () => {
    el.style.transform = `translate3d(${x.value}px, ${y.value}px, 0) translate(-50%, -50%) rotate(${rotation.value}deg) scale(${scale.value})`
  }

  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 1 / 60
    last = now

    // Direction and speed over the last frame, from the pointer's own position.
    const elapsed = now - sampleTime
    if (elapsed > 0 && (x.target !== sampleX || y.target !== sampleY)) {
      const vx = (x.target - sampleX) / elapsed
      const vy = (y.target - sampleY) / elapsed
      sampleX = x.target
      sampleY = y.target
      sampleTime = now
      if (vx * vx + vy * vy > MIN_SPEED * MIN_SPEED) {
        const next = (Math.atan2(vy, vx) * 180) / Math.PI + 90
        let diff = next - angle
        if (diff > 180) diff -= 360
        if (diff < -180) diff += 360
        turned += diff
        rotation.target = turned
        angle = next
        scale.target = pressed ? PRESS_SCALE : MOVE_SCALE
        calm = now + SETTLE_MS
      }
    }
    if (calm && now >= calm) {
      scale.target = pressed ? PRESS_SCALE : 1
      calm = 0
    }

    step(x, dt, damping, stiffness, mass)
    step(y, dt, damping, stiffness, mass)
    step(rotation, dt, ROTATION.damping, ROTATION.stiffness, mass)
    step(scale, dt, SCALE.damping, SCALE.stiffness, mass)
    render()

    running = !(
      settled(x, rest) &&
      settled(y, rest) &&
      settled(rotation, rest) &&
      settled(scale, rest) &&
      !calm
    )
    return running
  }
  const cursor: Cursor = { frame }

  const wake = () => {
    if (running) return
    running = true
    last = 0
    sampleTime = performance.now() - 16
    join(cursor)
  }

  const press = (down: boolean) => {
    if (pressed === down) return
    pressed = down
    el.toggleAttribute('data-pressed', down)
    scale.target = down ? PRESS_SCALE : calm ? MOVE_SCALE : 1
    if (active) wake()
  }

  const show = (visible: boolean) => {
    active = visible
    el.toggleAttribute('data-active', visible)
    if (!visible) press(false)
  }

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return
    x.target = event.clientX / zoom
    y.target = event.clientY / zoom
    if (!active) {
      // Appear under the pointer instead of flying in from where it left.
      raise(el)
      zoom = zoomOf(el)
      x.target = event.clientX / zoom
      y.target = event.clientY / zoom
      x.value = sampleX = x.target
      y.value = sampleY = y.target
      x.velocity = y.velocity = 0
      show(true)
    }
    wake()
  }

  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') press(true)
  }
  const onUp = () => press(false)
  const onLeave = () => show(false)

  const detach = () => {
    if (!host) return
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerdown', onDown)
    host.removeEventListener('pointerleave', onLeave)
    window.removeEventListener('pointerup', onUp)
    window.removeEventListener('pointercancel', onUp)
    host.removeAttribute(HOST)
    host = null
    show(false)
    const i = live.indexOf(cursor)
    if (i >= 0) live.splice(i, 1)
    running = false
  }

  const sync = () => {
    const wanted =
      fine.matches && !reduced.matches
        ? options.global
          ? document.documentElement
          : el.parentElement
        : null
    if (wanted === host) return
    detach()
    if (!wanted) return
    host = wanted
    host.setAttribute(HOST, '')
    host.addEventListener('pointermove', onMove, { passive: true })
    host.addEventListener('pointerdown', onDown, { passive: true })
    host.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('pointercancel', onUp, { passive: true })
  }

  fine.addEventListener('change', sync)
  reduced.addEventListener('change', sync)
  sync()

  return {
    update(next: SmoothCursorOptions) {
      options = next
      resolve()
      sync()
    },
    destroy() {
      fine.removeEventListener('change', sync)
      reduced.removeEventListener('change', sync)
      detach()
      el.popover = null
      el.style.transform = ''
    },
  }
}
