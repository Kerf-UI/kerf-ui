// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// Tilts a card toward the pointer on a spring and writes the glare position. No framework code.

export type TiltOptions = {
  /** Largest angle, in degrees, reached at the edge of the card. */
  rotation: number
  /** Lifts the edge away from the pointer instead of toward it. */
  reverse: boolean
  /** Distance of the viewer, in pixels. Smaller is more dramatic. */
  perspective: number
  /** Stiffness of the spring. */
  stiffness: number
  /** Damping of the spring. */
  damping: number
}

const STEP = 1 / 120 // fixed physics step, so the feel does not depend on the frame rate
const EPSILON = 0.0005

// One loop for every card on the page: it runs while at least one of them is still moving.
type Card = { frame: (dt: number) => boolean }
const live: Card[] = []
let loopId = 0
let loopLast = 0
// Bumped by any scroll or resize; a card re-measures its box only when its cached one is older.
let epoch = 0
let watching = 0

function loop(now: number) {
  loopId = 0
  const dt = loopLast ? Math.min(0.05, (now - loopLast) / 1000) : STEP
  loopLast = now
  for (let i = live.length - 1; i >= 0; i -= 1) {
    if (!live[i]!.frame(dt)) live.splice(i, 1)
  }
  if (live.length) loopId = requestAnimationFrame(loop)
  else loopLast = 0
}

function join(card: Card) {
  if (!live.includes(card)) live.push(card)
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

const round = (v: number, p: number) => Math.round(v * p) / p

export function createTilt(root: HTMLElement, initial: TiltOptions) {
  let options = initial
  let running = false
  let carry = 0
  let left = 0
  let top = 0
  let width = 0
  let height = 0
  let seen = -1
  const inner = root.firstElementChild as HTMLElement
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  // The glare is optional: only a card that renders one pays for its three custom properties.
  let glare = false
  // One small spring over three channels: pointer x and y (-0.5 to 0.5) and the glare presence.
  const pos = [0, 0, 0]
  const vel = [0, 0, 0]
  const goal = [0, 0, 0]

  function paint() {
    const { rotation, reverse } = options
    const sign = reverse ? -1 : 1
    const rx = round(pos[1]! * 2 * rotation * sign, 1000)
    const ry = round(-pos[0]! * 2 * rotation * sign, 1000)
    inner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`
    if (glare) {
      inner.style.setProperty('--tilt-gx', round((pos[0]! + 0.5) * 100, 100) + '%')
      inner.style.setProperty('--tilt-gy', round((pos[1]! + 0.5) * 100, 100) + '%')
      inner.style.setProperty('--tilt-glare', String(round(Math.max(0, pos[2]!), 1000)))
    }
  }

  function frame(dt: number) {
    carry += dt
    const k = options.stiffness
    const c = options.damping
    while (carry >= STEP) {
      carry -= STEP
      for (let i = 0; i < 3; i += 1) {
        vel[i]! += (-k * (pos[i]! - goal[i]!) - c * vel[i]!) * STEP
        pos[i]! += vel[i]! * STEP
      }
    }
    running = false
    for (let i = 0; i < 3; i += 1) {
      if (Math.abs(pos[i]! - goal[i]!) > EPSILON || Math.abs(vel[i]!) > EPSILON) running = true
    }
    if (!running) {
      for (let i = 0; i < 3; i += 1) {
        pos[i] = goal[i]!
        vel[i] = 0
      }
      // The card is still again: give the layer back.
      inner.style.willChange = ''
    }
    paint()
    return running
  }
  const card: Card = { frame }

  function wake() {
    if (running) return
    running = true
    carry = 0
    glare = !!inner.querySelector('[data-kerf-tilt-glare]')
    inner.style.willChange = 'transform'
    join(card)
  }

  const onEnter = () => {
    // The only layout read: the box is measured on entry, and again after a scroll or resize.
    const rect = root.getBoundingClientRect()
    left = rect.left
    top = rect.top
    width = rect.width
    height = rect.height
    seen = epoch
  }
  const onMove = (e: PointerEvent) => {
    // Touch must stay a scroll gesture; reduced motion keeps the card still.
    if (e.pointerType === 'touch' || reduceMotion.matches) return
    // why: the box is measured on screen and the position kept as a ratio, so a zoomed or scaled
    // container changes nothing. The root is never rotated, so its box does not move under us.
    if (seen !== epoch) onEnter()
    if (!width || !height) return
    goal[0] = Math.min(0.5, Math.max(-0.5, (e.clientX - left) / width - 0.5))
    goal[1] = Math.min(0.5, Math.max(-0.5, (e.clientY - top) / height - 0.5))
    goal[2] = 1
    wake()
  }
  const onLeave = () => {
    goal[0] = goal[1] = goal[2] = 0
    wake()
  }

  watch(true)
  root.addEventListener('pointerenter', onEnter)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerleave', onLeave)
  root.addEventListener('pointercancel', onLeave)
  root.style.perspective = options.perspective + 'px'
  paint()

  return {
    update(next: TiltOptions) {
      options = next
      root.style.perspective = next.perspective + 'px'
      paint()
    },
    destroy() {
      const i = live.indexOf(card)
      if (i >= 0) live.splice(i, 1)
      running = false
      watch(false)
      root.removeEventListener('pointerenter', onEnter)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerleave', onLeave)
      root.removeEventListener('pointercancel', onLeave)
      inner.style.transform = ''
      inner.style.willChange = ''
    },
  }
}
