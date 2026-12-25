// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// Pulls an element toward the pointer on a spring while the pointer is within range. No framework code.

export type MagneticOptions = {
  /** Share of the pointer's offset the element follows, at the closest. 0 to 1. */
  intensity: number
  /** Distance from the element's centre, in pixels, within which it is pulled. */
  range: number
  /** Where the pointer counts: over the element, over its parent, or anywhere on the page. */
  actionArea: 'self' | 'parent' | 'global'
  /** Stiffness of the spring. */
  stiffness: number
  /** Damping of the spring. */
  damping: number
}

const STEP = 1 / 120 // fixed physics step, so the feel does not depend on the frame rate
const EPSILON = 0.01

// One loop for every magnet on the page: it runs while at least one of them is moving or has a
// pointer position to read, and sleeps otherwise.
type Magnet = { frame: (dt: number) => boolean }
const live: Magnet[] = []
let loopId = 0
let loopLast = 0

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

function join(magnet: Magnet) {
  if (!live.includes(magnet)) live.push(magnet)
  if (!loopId) loopId = requestAnimationFrame(loop)
}

export function createMagnetic(root: HTMLElement, initial: MagneticOptions) {
  let options = initial
  let running = false
  let carry = 0
  let visible = true
  let area: EventTarget | undefined
  // The latest pointer position, read once per frame instead of once per event.
  let px = 0
  let py = 0
  let fresh = false
  let sx = NaN // what is on the element right now, to skip identical writes
  let sy = NaN
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  // One small spring over two channels: the offset in x and y, in the element's own pixels.
  let x = 0
  let y = 0
  let vx = 0
  let vy = 0
  let gx = 0
  let gy = 0

  function paint() {
    const rx = Math.round(x * 100) / 100
    const ry = Math.round(y * 100) / 100
    if (rx === sx && ry === sy) return
    sx = rx
    sy = ry
    root.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
  }

  /** Where the pointer wants the element: the one layout read, made once per frame at most. */
  function aim() {
    // why: the box may sit in a zoomed or scaled container. The pointer and the box are measured on
    // screen; distances are converted to the element's own pixels before they are used.
    const rect = root.getBoundingClientRect()
    const scale = rect.width / root.offsetWidth || 1
    // The centre where the element rests: the box we see, minus how far the spring has moved it.
    const cx = rect.left + rect.width / 2 - x * scale
    const cy = rect.top + rect.height / 2 - y * scale
    const dx = (px - cx) / scale
    const dy = (py - cy) / scale
    const distance = Math.sqrt(dx * dx + dy * dy)
    if (distance > options.range) {
      gx = gy = 0
      return
    }
    const pull = options.intensity * (1 - distance / options.range)
    gx = dx * pull
    gy = dy * pull
  }

  function frame(dt: number) {
    if (fresh) {
      fresh = false
      aim()
    }
    carry += dt
    const k = options.stiffness
    const c = options.damping
    while (carry >= STEP) {
      carry -= STEP
      vx += (-k * (x - gx) - c * vx) * STEP
      x += vx * STEP
      vy += (-k * (y - gy) - c * vy) * STEP
      y += vy * STEP
    }
    running =
      Math.abs(x - gx) > EPSILON ||
      Math.abs(y - gy) > EPSILON ||
      Math.abs(vx) > EPSILON ||
      Math.abs(vy) > EPSILON
    if (!running) {
      x = gx
      y = gy
      vx = vy = 0
      // At rest: give the layer back.
      root.style.willChange = ''
    }
    paint()
    return running
  }
  const magnet: Magnet = { frame }

  function wake() {
    if (running) return
    running = true
    carry = 0
    root.style.willChange = 'transform'
    join(magnet)
  }

  const release = () => {
    fresh = false
    gx = gy = 0
    wake()
  }

  const onMove = (e: Event) => {
    const p = e as PointerEvent
    if (p.pointerType === 'touch' || reduceMotion.matches || !visible) return
    px = p.clientX
    py = p.clientY
    fresh = true
    wake()
  }

  function listen() {
    unlisten()
    const { actionArea } = options
    area =
      actionArea === 'global'
        ? window
        : actionArea === 'parent'
          ? (root.parentElement ?? root)
          : root
    area.addEventListener('pointermove', onMove, { passive: true })
    // The pointer leaving the page does not fire on window; the root element of the page does.
    if (actionArea === 'global') document.documentElement.addEventListener('pointerleave', release)
    else area.addEventListener('pointerleave', release)
  }
  function unlisten() {
    if (!area) return
    area.removeEventListener('pointermove', onMove)
    area.removeEventListener('pointerleave', release)
    document.documentElement.removeEventListener('pointerleave', release)
    area = undefined
  }

  // Off screen there is nothing to pull; the global listener then costs nothing.
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting
    if (!visible) release()
  })
  observer.observe(root)
  listen()

  return {
    update(next: MagneticOptions) {
      const areaChanged = next.actionArea !== options.actionArea
      options = next
      if (areaChanged) listen()
    },
    destroy() {
      const i = live.indexOf(magnet)
      if (i >= 0) live.splice(i, 1)
      running = false
      observer.disconnect()
      unlisten()
      root.style.transform = ''
      root.style.willChange = ''
    },
  }
}
