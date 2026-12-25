// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// Moves the divider of a before/after slider: pointer drag or hover, keyboard, and an optional
// spring. Writes `--ic-pos` (a percentage) on the root; the styles do the rest. No framework code.

export type ImageComparisonMode = 'drag' | 'hover'

export type ImageComparisonOptions = {
  /** `drag`: press and drag anywhere. `hover`: the divider follows the mouse. */
  mode: ImageComparisonMode
  /** Let the divider overshoot and settle like a spring instead of jumping. */
  spring: boolean
  /** Where the divider starts, from 0 (all "after") to 100 (all "before"). */
  defaultPosition: number
  /** Called with the position (0 to 100, whole numbers) the visitor asks for. */
  onChange?: (position: number) => void
}

const STIFFNESS = 240
const DAMPING = 17 // a little under critical: one small overshoot, then rest
const KEY_STEP = 2
const KEY_STEP_LARGE = 10

const clamp = (n: number) => Math.min(100, Math.max(0, n))

export function createImageComparison(root: HTMLElement, initial: ImageComparisonOptions) {
  let options = initial
  const handle = root.querySelector<HTMLElement>('[data-ic-handle]')!
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
  let target = clamp(options.defaultPosition)
  let shown = target
  let velocity = 0
  let frame = 0
  let last = 0
  let dragging = false
  let reported = Math.round(target)
  let lastNow = -1
  // The box is measured on resize and at the start of a drag, never inside a move.
  let left = 0
  let width = 1
  const measure = () => {
    const rect = root.getBoundingClientRect()
    left = rect.left
    width = rect.width || 1
  }
  const resize = new ResizeObserver(measure)
  resize.observe(root)
  measure()

  function paint() {
    const pos = clamp(shown)
    root.style.setProperty('--ic-pos', pos + '%')
    const now = Math.round(pos)
    if (now !== lastNow) {
      lastNow = now
      handle.setAttribute('aria-valuenow', String(now))
    }
  }

  function tick(now: number) {
    const dt = Math.min(0.05, (now - last) / 1000 || 1 / 60)
    last = now
    // why: small fixed steps keep the spring stable whatever the frame rate.
    const steps = Math.ceil(dt / (1 / 240))
    const h = dt / steps
    for (let i = 0; i < steps; i++) {
      velocity += (STIFFNESS * (target - shown) - DAMPING * velocity) * h
      shown += velocity * h
    }
    if (Math.abs(target - shown) < 0.02 && Math.abs(velocity) < 0.05) {
      shown = target
      velocity = 0
      frame = 0
    } else frame = requestAnimationFrame(tick)
    paint()
  }

  function moveTo(next: number) {
    target = clamp(next)
    if (options.spring && !reduceMotion.matches) {
      if (!frame) {
        last = 0
        frame = requestAnimationFrame(tick)
      }
    } else {
      cancelAnimationFrame(frame)
      frame = 0
      shown = target
      velocity = 0
      paint()
    }
    const rounded = Math.round(target)
    if (rounded !== reported) {
      reported = rounded
      options.onChange?.(rounded)
    }
  }

  // why: a ratio of two on-screen measurements, so a zoomed or scaled container changes nothing.
  function fromPointer(e: PointerEvent) {
    return ((e.clientX - left) / width) * 100
  }

  function setDragging(on: boolean) {
    dragging = on
    root.toggleAttribute('data-dragging', on)
  }

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    // The mouse in hover mode already follows without a press; touch and pen still drag.
    measure()
    setDragging(true)
    root.setPointerCapture(e.pointerId)
    handle.focus({ preventScroll: true })
    moveTo(fromPointer(e))
  }
  const onMove = (e: PointerEvent) => {
    if (dragging) moveTo(fromPointer(e))
    else if (options.mode === 'hover' && e.pointerType === 'mouse') moveTo(fromPointer(e))
  }
  const onUp = () => setDragging(false)

  const onKey = (e: KeyboardEvent) => {
    const big = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP
    let next: number | undefined
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = target - big
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = target + big
    else if (e.key === 'PageDown') next = target - KEY_STEP_LARGE
    else if (e.key === 'PageUp') next = target + KEY_STEP_LARGE
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = 100
    if (next === undefined) return
    e.preventDefault()
    moveTo(next)
  }

  root.addEventListener('pointerdown', onDown)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerup', onUp)
  root.addEventListener('pointercancel', onUp)
  handle.addEventListener('keydown', onKey)
  paint()

  return {
    update(next: ImageComparisonOptions) {
      options = next
    },
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
      handle.removeEventListener('keydown', onKey)
    },
  }
}
