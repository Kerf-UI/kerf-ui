// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type DockOptions = {
  /** Resting size of an icon, in pixels. */
  size: number
  /** Size of the icon under the pointer, in pixels. */
  magnification: number
  /** How far from an icon's centre the magnification fades out, in pixels. */
  distance: number
  /** Keep every icon at its resting size. */
  disabled: boolean
}

// The spring the original used (mass 0.1, stiffness 150, damping 12): smooth, no bounce.
const MASS = 0.1
const STIFFNESS = 150
const DAMPING = 12
const STEP = 1 / 240

// One ticker for every dock on the page. It runs only while some icon is still moving.
type Stepper = { step: (dt: number) => boolean }
const live = new Set<Stepper>()
let raf = 0
let last = 0

function loop(now: number) {
  const dt = last ? Math.min((now - last) / 1000, 0.05) : STEP
  last = now
  for (const stepper of live) if (!stepper.step(dt)) live.delete(stepper)
  raf = live.size ? requestAnimationFrame(loop) : 0
  if (!raf) last = 0
}

function wake(stepper: Stepper) {
  live.add(stepper)
  if (!raf) raf = requestAnimationFrame(loop)
}

/**
 * Magnifies the `[data-dock-item]` elements inside `root` as the pointer (or
 * keyboard focus) comes near, by animating each one's `--dock-size` with a
 * spring. Pointer moves only record where the pointer is: the icons are
 * measured once per frame, in the shared ticker, so a burst of events costs one
 * layout read. Nothing runs once the icons settle.
 */
export function createDock(root: HTMLElement, initial: DockOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let els: HTMLElement[] = []
  let size = new Float64Array(0)
  let velocity = new Float64Array(0)
  let target = new Float64Array(0)
  let written = new Float64Array(0)
  let focusX = Infinity
  // The x the next frame aims at: undefined when nothing is pending.
  let pending: number | undefined

  const collect = () => {
    const next = Array.from(root.querySelectorAll<HTMLElement>('[data-dock-item]'))
    if (next.length === els.length && next.every((el, i) => el === els[i])) return
    const old = new Map<HTMLElement, number>()
    els.forEach((el, i) => old.set(el, i))
    const s = new Float64Array(next.length)
    const v = new Float64Array(next.length)
    const t = new Float64Array(next.length)
    const w = new Float64Array(next.length)
    next.forEach((el, i) => {
      const j = old.get(el)
      s[i] = j === undefined ? options.size : size[j]!
      v[i] = j === undefined ? 0 : velocity[j]!
      t[i] = j === undefined ? options.size : target[j]!
      w[i] = j === undefined ? NaN : written[j]!
    })
    els = next
    size = s
    velocity = v
    target = t
    written = w
  }

  // Sets where each icon wants to be for a pointer at `x` (Infinity: nowhere).
  const retarget = (x: number) => {
    const active = !options.disabled && !reduced.matches && Number.isFinite(x)
    for (let i = 0; i < els.length; i++) {
      if (!active) {
        target[i] = options.size
        continue
      }
      const rect = els[i]!.getBoundingClientRect()
      const closeness = Math.max(
        0,
        1 - Math.abs(x - (rect.left + rect.width / 2)) / options.distance,
      )
      // Smoothstep: gentler at both ends than the original's straight line.
      target[i] =
        options.size + (options.magnification - options.size) * closeness ** 2 * (3 - 2 * closeness)
    }
  }

  const stepper: Stepper = {
    step(dt) {
      if (pending !== undefined) {
        collect()
        const x = pending
        pending = undefined
        retarget(x)
      }
      let moving = false
      for (let i = 0; i < els.length; i++) {
        const el = els[i]!
        if (!el.isConnected) continue
        let s = size[i]!
        let v = velocity[i]!
        const goal = target[i]!
        for (let t = 0; t < dt; t += STEP) {
          v += ((-STIFFNESS * (s - goal) - DAMPING * v) / MASS) * STEP
          s += v * STEP
        }
        if (Math.abs(s - goal) < 0.05 && Math.abs(v) < 0.05) {
          s = goal
          v = 0
        } else {
          moving = true
        }
        size[i] = s
        velocity[i] = v
        // Write only what changed by a visible amount: no style churn for a settled icon.
        // (NaN means never written, so the first pass always writes.)
        if (!(Math.abs(s - written[i]!) <= 0.01) || (s === goal && written[i] !== s)) {
          written[i] = s
          if (s === options.size) el.style.removeProperty('--dock-size')
          else el.style.setProperty('--dock-size', `${s}px`)
        }
      }
      return moving || pending !== undefined
    },
  }

  const aim = (x: number) => {
    pending = x
    wake(stepper)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'touch') aim(e.clientX)
  }
  const onPointerLeave = () => aim(focusX)
  const onFocusIn = (e: FocusEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-dock-item]')
    if (!el?.matches(':focus-visible')) return
    const rect = el.getBoundingClientRect()
    focusX = rect.left + rect.width / 2
    aim(focusX)
  }
  const onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && root.contains(e.relatedTarget)) return
    focusX = Infinity
    aim(Infinity)
  }
  // Arrow keys move between icons, so the dock behaves like one control.
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    collect()
    const index = els.findIndex((el) => el === document.activeElement)
    if (index < 0) return
    e.preventDefault()
    els[(index + (e.key === 'ArrowRight' ? 1 : -1) + els.length) % els.length]?.focus()
  }

  collect()
  root.addEventListener('pointermove', onPointerMove)
  root.addEventListener('pointerleave', onPointerLeave)
  root.addEventListener('focusin', onFocusIn)
  root.addEventListener('focusout', onFocusOut)
  root.addEventListener('keydown', onKeyDown)

  return {
    update(next: DockOptions) {
      options = next
      aim(Infinity)
    },
    destroy() {
      live.delete(stepper)
      root.removeEventListener('pointermove', onPointerMove)
      root.removeEventListener('pointerleave', onPointerLeave)
      root.removeEventListener('focusin', onFocusIn)
      root.removeEventListener('focusout', onFocusOut)
      root.removeEventListener('keydown', onKeyDown)
      for (const el of els) el.style.removeProperty('--dock-size')
      els = []
    },
  }
}
