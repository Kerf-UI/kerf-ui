// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Moves the lens: pointer, keyboard and the easing between positions. No framework code.

export type LensPoint = { x: number; y: number }

export type LensOptions = {
  /** How much the content is magnified inside the lens. */
  zoomFactor: number
  /** Diameter of the lens, in pixels. */
  lensSize: number
  /** A fixed lens, always shown there; the pointer does not move it. */
  position?: LensPoint
  /** Where the lens rests while the pointer is away. Without it the lens hides. */
  defaultPosition?: LensPoint
}

const KEY_STEP = 24
const EASE = 0.28 // share of the remaining distance covered each frame at 60 fps
// The radius rides a spring, so the lens pops open with a small overshoot (Kerf's feel).
const R_STIFFNESS = 300
const R_DAMPING = 22

// One loop for every lens on the page: it runs while at least one of them is still easing.
type Lens = { frame: (dt: number) => boolean }
const live: Lens[] = []
let loopId = 0
let loopLast = 0
// Bumped by any scroll or resize; a lens re-measures its box only when its cached one is older.
let epoch = 0
let watching = 0

function loop(now: number) {
  loopId = 0
  const dt = loopLast ? Math.min(48, now - loopLast) : 16
  loopLast = now
  for (let i = live.length - 1; i >= 0; i -= 1) {
    if (!live[i]!.frame(dt)) live.splice(i, 1)
  }
  if (live.length) loopId = requestAnimationFrame(loop)
  else loopLast = 0
}

function join(lens: Lens) {
  if (!live.includes(lens)) live.push(lens)
  if (!loopId) loopId = requestAnimationFrame(loop)
}

const bump = () => {
  epoch += 1
}

function watch(on: boolean) {
  watching += on ? 1 : -1
  if (on && watching === 1) {
    window.addEventListener('scroll', bump, { capture: true, passive: true })
    window.addEventListener('resize', bump, { passive: true })
  } else if (!on && watching === 0) {
    window.removeEventListener('scroll', bump, { capture: true })
    window.removeEventListener('resize', bump)
  }
}

export function createLens(root: HTMLElement, initial: LensOptions) {
  let options = initial
  let running = false
  let hovering = false
  let focused = false
  let left = 0
  let top = 0
  let scale = 1
  let seen = -1
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  // The point the pointer or the arrow keys last asked for, and what is drawn right now.
  let tx = 0
  let ty = 0
  let x = 0
  let y = 0
  let r = 0
  let rv = 0
  // The goal for this frame, filled by aim() so nothing is allocated.
  let gx = 0
  let gy = 0
  let gr = 0

  const centreX = () => root.clientWidth / 2
  const centreY = () => root.clientHeight / 2

  /** The point the lens should sit on and its radius, given what the user is doing. */
  function aim() {
    const { position, defaultPosition, lensSize } = options
    const half = lensSize / 2
    if (position) {
      gx = position.x
      gy = position.y
      gr = half
    } else if (hovering || focused) {
      gx = tx
      gy = ty
      gr = half
    } else if (defaultPosition) {
      gx = defaultPosition.x
      gy = defaultPosition.y
      gr = half
    } else {
      gx = tx
      gy = ty
      gr = 0
    }
  }

  /** Size and zoom change only with the props, so they are written there and not every frame. */
  function setup() {
    root.style.setProperty('--lens-zoom', String(options.zoomFactor))
    root.style.setProperty('--lens-size', options.lensSize + 'px')
  }

  function paint() {
    const radius = r > 0 ? r : 0
    root.style.setProperty('--lens-x', x + 'px')
    root.style.setProperty('--lens-y', y + 'px')
    root.style.setProperty('--lens-r', radius + 'px')
    // Unitless share of the full radius: the rim scales with it instead of being resized.
    root.style.setProperty(
      '--lens-s',
      String(options.lensSize ? radius / (options.lensSize / 2) : 0),
    )
  }

  function frame(dt: number) {
    aim()
    if (reduceMotion.matches) {
      x = gx
      y = gy
      r = gr
      rv = 0
    } else {
      // why: ease at the same speed whatever the frame rate.
      const k = 1 - Math.pow(1 - EASE, dt / 16.67)
      x += (gx - x) * k
      y += (gy - y) * k
      const h = dt / 1000
      rv += (-R_STIFFNESS * (r - gr) - R_DAMPING * rv) * h
      r += rv * h
    }
    const done =
      Math.abs(gx - x) < 0.1 && Math.abs(gy - y) < 0.1 && Math.abs(gr - r) < 0.1 && Math.abs(rv) < 1
    if (done) {
      x = gx
      y = gy
      r = gr
      rv = 0
    }
    paint()
    running = !done
    return running
  }
  const lens: Lens = { frame }

  function wake() {
    if (running) return
    running = true
    join(lens)
  }

  // The only layout read, and only on entry or after something scrolled or resized.
  function measure() {
    const rect = root.getBoundingClientRect()
    left = rect.left
    top = rect.top
    // The box may sit in a zoomed or scaled container: the pointer and the box are measured on
    // screen, the result is written in the element's own pixels.
    scale = rect.width / root.offsetWidth || 1
    seen = epoch
  }

  const aimAt = (e: PointerEvent) => {
    if (seen !== epoch) measure()
    tx = (e.clientX - left) / scale
    ty = (e.clientY - top) / scale
  }

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    hovering = true
    measure()
    aimAt(e)
    // The lens grows out of the pointer, not out of wherever it was last.
    if (r < 1 || !options.defaultPosition) {
      x = tx
      y = ty
    }
    wake()
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return
    hovering = true
    aimAt(e)
    wake()
  }
  const onLeave = () => {
    hovering = false
    wake()
  }
  const onFocus = () => {
    // A pointer press also focuses; only the keyboard should summon the lens.
    if (!root.matches(':focus-visible')) return
    focused = true
    if (!hovering) {
      tx = centreX()
      ty = centreY()
    }
    wake()
  }
  const onBlur = () => {
    focused = false
    wake()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      focused = false
      hovering = false
      wake()
      return
    }
    if (options.position) return
    let dx = 0
    let dy = 0
    if (e.key === 'ArrowLeft') dx = -KEY_STEP
    else if (e.key === 'ArrowRight') dx = KEY_STEP
    else if (e.key === 'ArrowUp') dy = -KEY_STEP
    else if (e.key === 'ArrowDown') dy = KEY_STEP
    else return
    e.preventDefault()
    focused = true
    tx = Math.min(root.clientWidth, Math.max(0, tx + dx))
    ty = Math.min(root.clientHeight, Math.max(0, ty + dy))
    wake()
  }

  watch(true)
  root.addEventListener('pointerenter', onEnter)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('focus', onFocus)
  root.addEventListener('blur', onBlur)
  root.addEventListener('keydown', onKey)

  tx = options.defaultPosition?.x ?? options.position?.x ?? centreX()
  ty = options.defaultPosition?.y ?? options.position?.y ?? centreY()
  aim()
  x = gx
  y = gy
  r = gr
  setup()
  paint()

  return {
    update(next: LensOptions) {
      options = next
      setup()
      wake()
    },
    destroy() {
      const i = live.indexOf(lens)
      if (i >= 0) live.splice(i, 1)
      running = false
      watch(false)
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('focus', onFocus)
      root.removeEventListener('blur', onBlur)
      root.removeEventListener('keydown', onKey)
    },
  }
}
