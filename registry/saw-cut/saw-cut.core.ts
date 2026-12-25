// Moves the slanted blade of a Saw Cut: pointer drag, keyboard, one small nudge when it first
// comes into view, and mirrored presses. Writes `--sc-pos` (a percentage) on the root; the styles
// cut the two sides with it. No framework code.

export type SawCutOptions = {
  /** Where the blade starts, from 0 (all "after") to 100 (all "before"). */
  defaultPosition: number
  /** How far the blade goes to the left, and to the right, from 0 to 100. */
  min: number
  max: number
  /** Lean of the cut, in degrees from the vertical. */
  angle: number
  /** What is pressed on one side is pressed on the other too. */
  mirror: boolean
  /** Slide a little, once, when it first comes into view, to show that it moves. */
  hint: boolean
  /** Called with the position (0 to 100, whole numbers) the visitor asks for. */
  onChange?: (position: number) => void
}

const KEY_STEP = 2
const KEY_STEP_LARGE = 10
const HINT_TRAVEL = 7
const HINT_MS = 1100
const CONTROLS = 'button, a[href], input, [role="switch"], [role="tab"], [role="slider"]'
const MIRRORED = ['pointerdown', 'pointerup', 'pointercancel', 'click'] as const

export function createSawCut(root: HTMLElement, initial: SawCutOptions) {
  let options = initial
  const clamp = (n: number) => Math.min(options.max, Math.max(options.min, n))
  const handle = root.querySelector<HTMLElement>(':scope > [data-sc-handle]')!
  const sides = [
    root.querySelector<HTMLElement>(':scope > [data-sc-side="before"]')!,
    root.querySelector<HTMLElement>(':scope > [data-sc-side="after"]')!,
  ]
  const abort = new AbortController()
  const { signal } = abort
  let position = clamp(options.defaultPosition)
  let frame = 0
  let touched = false
  // The box and the grab point, read once per drag.
  let box = { left: 0, width: 1, middle: 0, lean: 0 }
  let grab = 0

  function paint(at: number) {
    root.style.setProperty('--sc-pos', at + '%')
  }

  function moveTo(next: number) {
    const rounded = Math.round(clamp(next))
    const changed = rounded !== Math.round(position)
    position = clamp(next)
    paint(position)
    if (!changed) return
    handle.setAttribute('aria-valuenow', String(rounded))
    options.onChange?.(rounded)
  }

  function stopHint() {
    touched = true
    cancelAnimationFrame(frame)
    frame = 0
  }

  // The cut leans, so where it crosses the pointer's height is not where it crosses the middle.
  const across = (e: PointerEvent) =>
    ((e.clientX - (box.middle - e.clientY) * box.lean - box.left) / box.width) * 100

  handle.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0) return
      stopHint()
      const rect = root.getBoundingClientRect()
      box = {
        left: rect.left,
        width: rect.width || 1,
        middle: rect.top + rect.height / 2,
        lean: Math.tan((options.angle * Math.PI) / 180),
      }
      grab = across(e) - position
      root.setAttribute('data-dragging', '')
      handle.setPointerCapture(e.pointerId)
    },
    { signal },
  )
  handle.addEventListener(
    'pointermove',
    (e) => {
      if (root.hasAttribute('data-dragging')) moveTo(across(e) - grab)
    },
    { signal },
  )
  for (const type of ['pointerup', 'pointercancel'] as const)
    handle.addEventListener(type, () => root.removeAttribute('data-dragging'), { signal })

  handle.addEventListener(
    'keydown',
    (e) => {
      const step = e.shiftKey ? KEY_STEP_LARGE : KEY_STEP
      const next = {
        ArrowLeft: position - step,
        ArrowDown: position - step,
        ArrowRight: position + step,
        ArrowUp: position + step,
        PageDown: position - KEY_STEP_LARGE,
        PageUp: position + KEY_STEP_LARGE,
        Home: options.min,
        End: options.max,
      }[e.key]
      if (next === undefined) return
      e.preventDefault()
      stopHint()
      moveTo(next)
    },
    { signal },
  )

  // --- Mirror: the same control, by its place among the controls of the other side. ---
  const mirror = (e: Event) => {
    if (!options.mirror || !e.isTrusted) return
    const from = sides.findIndex((side) => side.contains(e.target as Node))
    if (from < 0) return
    const control = (e.target as Element).closest(CONTROLS)
    if (!control) return
    const index = [...sides[from].querySelectorAll(CONTROLS)].indexOf(control)
    const twin = sides[1 - from].querySelectorAll(CONTROLS)[index]
    // A link is followed once.
    if (!twin || twin instanceof HTMLAnchorElement) return
    twin.dispatchEvent(new (e.constructor as typeof MouseEvent)(e.type, e as MouseEvent))
  }
  for (const type of MIRRORED) root.addEventListener(type, mirror, { signal })

  // --- The nudge: out and back, eased, once. ---
  function nudge() {
    const start = performance.now()
    const from = position
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / HINT_MS)
      const swing = Math.sin(t * Math.PI * 2) * (1 - t) ** 1.5
      paint(clamp(from - swing * HINT_TRAVEL))
      frame = t < 1 ? requestAnimationFrame(step) : 0
    }
    frame = requestAnimationFrame(step)
  }
  const seen = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      if (!touched && options.hint && !matchMedia('(prefers-reduced-motion: reduce)').matches)
        nudge()
    },
    { threshold: 0.6 },
  )
  seen.observe(root)

  return {
    update(next: SawCutOptions) {
      options = next
    },
    destroy() {
      cancelAnimationFrame(frame)
      seen.disconnect()
      abort.abort()
    },
  }
}
