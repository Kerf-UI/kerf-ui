// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.
import confetti from 'canvas-confetti'

export type ConfettiPreset =
  'burst' | 'random' | 'stars' | 'hearts' | 'emoji' | 'side-cannons' | 'fireworks' | 'kerf'

export type ConfettiOptions = {
  /** The kind of celebration. */
  preset: ConfettiPreset
  /** Any CSS colours or tokens, resolved when the confetti fires. Defaults to the theme's accents. */
  colors: string[]
  /** The glyphs of the "emoji" preset. */
  emoji: string[]
  /** Passed to canvas-confetti and merged over the preset, for single bursts. */
  options: confetti.Options
}

/** Where a burst starts: an element's centre, or a point in the viewport. */
export type ConfettiOrigin = Element | { x: number; y: number }

export const defaultColors = [
  'var(--primary)',
  'var(--highlight)',
  'var(--destructive)',
  'var(--foreground)',
  'color-mix(in srgb, var(--primary) 45%, white)',
]

/** The colours of the "kerf" preset: mostly ink and warm neutrals, red on the odd piece. */
const kerfColors = [
  'var(--foreground)',
  'var(--foreground)',
  'var(--muted-foreground)',
  'color-mix(in srgb, var(--foreground) 55%, var(--background))',
  'var(--primary)',
]

let probeContext: CanvasRenderingContext2D | null | undefined
// A computed colour never changes meaning, so it is converted once, whatever theme it came from.
const hexCache = new Map<string, string>()

/** Reads a CSS colour, whatever its syntax, as #rrggbb (canvas-confetti only parses hex). */
function toHex(css: string) {
  const known = hexCache.get(css)
  if (known) return known
  probeContext ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!probeContext) return '#888888'
  probeContext.clearRect(0, 0, 1, 1)
  probeContext.fillStyle = '#000'
  probeContext.fillStyle = css
  probeContext.fillRect(0, 0, 1, 1)
  const [r, g, b] = probeContext.getImageData(0, 0, 1, 1).data
  const hex = `#${[r, g, b].map((c) => c!.toString(16).padStart(2, '0')).join('')}`
  if (hexCache.size > 64) hexCache.clear()
  hexCache.set(css, hex)
  return hex
}

/** Resolves tokens through a hidden probe inside `scope`, so a theme scope around it applies. */
export function resolveColors(scope: Element, colors: string[]) {
  const probe = document.createElement('span')
  probe.style.cssText = 'position:absolute;width:0;height:0;visibility:hidden;pointer-events:none'
  scope.append(probe)
  const resolved = colors.map((color) => {
    probe.style.color = ''
    probe.style.color = color
    return toHex(getComputedStyle(probe).color)
  })
  probe.remove()
  return resolved
}

const HEART =
  'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z'

// The two halves of a block split by a thin diagonal saw cut: Kerf's mark, as confetti.
const KERF_TOP = 'M0 0H100V34L0 66Z'
const KERF_BOTTOM = 'M0 74L100 42V100H0Z'

// Shapes are bitmaps built once and reused by every burst.
const shapeCache = new Map<string, confetti.Shape>()
function shapeOf(key: string, make: () => confetti.Shape) {
  let shape = shapeCache.get(key)
  if (!shape) {
    shape = make()
    shapeCache.set(key, shape)
  }
  return shape
}

let reducedQuery: MediaQueryList | undefined
const prefersReducedMotion = () =>
  (reducedQuery ??= window.matchMedia('(prefers-reduced-motion: reduce)')).matches

const unit = (origin: ConfettiOrigin | undefined) => {
  if (!origin) return { x: 0.5, y: 0.6 }
  let x: number
  let y: number
  if (origin instanceof Element) {
    const rect = origin.getBoundingClientRect()
    x = rect.left + rect.width / 2
    y = rect.top + rect.height / 2
  } else {
    ;({ x, y } = origin)
  }
  return { x: x / window.innerWidth, y: y / window.innerHeight }
}

const random = (min: number, max: number) => Math.random() * (max - min) + min

/**
 * Fires a preset and returns a function that cancels whatever is still scheduled
 * (fireworks and side cannons run for a few seconds). Does nothing under reduced motion.
 */
export function fireConfetti(origin?: ConfettiOrigin, given: Partial<ConfettiOptions> = {}) {
  const none = () => {}
  if (prefersReducedMotion()) return none
  const { preset = 'burst', emoji = ['🎉', '✨', '🎊'], options = {} } = given
  const scope = origin instanceof Element ? origin : document.body
  const colors = resolveColors(scope, given.colors ?? defaultColors)
  const at = unit(origin)
  const timers: number[] = []
  let frame = 0
  let cancelled = false
  const cancel = () => {
    cancelled = true
    timers.forEach(clearTimeout)
    timers.length = 0
    cancelAnimationFrame(frame)
  }
  const shot = (o: confetti.Options) =>
    void confetti({ colors, disableForReducedMotion: true, ...o, ...options })

  switch (preset) {
    case 'burst':
      shot({ particleCount: 90, spread: 70, startVelocity: 45, origin: at })
      break
    case 'random':
      shot({ particleCount: 70, spread: 80, startVelocity: 40, angle: random(0, 360), origin: at })
      break
    case 'stars':
      for (const delay of [0, 120]) {
        timers.push(
          window.setTimeout(
            () =>
              shot({
                particleCount: 24,
                spread: 360,
                startVelocity: 28,
                gravity: 0.4,
                ticks: 140,
                scalar: 1.3,
                shapes: ['star'],
                origin: at,
              }),
            delay,
          ),
        )
      }
      break
    case 'hearts': {
      const heart = shapeOf('heart', () => confetti.shapeFromPath({ path: HEART }))
      shot({
        particleCount: 36,
        spread: 90,
        startVelocity: 38,
        scalar: 2.6,
        shapes: [heart],
        origin: at,
      })
      break
    }
    case 'emoji': {
      const shapes = emoji.map((text) =>
        shapeOf(`emoji:${text}`, () => confetti.shapeFromText({ text, scalar: 3 })),
      )
      shot({
        particleCount: 32,
        spread: 100,
        startVelocity: 38,
        scalar: 3,
        flat: true,
        shapes,
        colors: undefined,
        origin: at,
      })
      break
    }
    case 'side-cannons': {
      const end = performance.now() + 2200
      let last = 0
      const frameLoop = (now: number) => {
        if (cancelled) return
        // Every other frame, with twice the particles: the same stream for half the calls.
        if (now - last >= 30 && !document.hidden) {
          last = now
          for (const side of [0, 1]) {
            shot({
              particleCount: 6,
              angle: side ? 120 : 60,
              spread: 55,
              startVelocity: 55,
              origin: { x: side, y: 0.75 },
            })
          }
        }
        if (now < end) frame = requestAnimationFrame(frameLoop)
      }
      frameLoop(performance.now())
      break
    }
    case 'kerf': {
      const shapes = [
        shapeOf('kerf-top', () => confetti.shapeFromPath({ path: KERF_TOP })),
        shapeOf('kerf-bottom', () => confetti.shapeFromPath({ path: KERF_BOTTOM })),
      ]
      shot({
        particleCount: 60,
        spread: 80,
        startVelocity: 42,
        scalar: 1.6,
        ticks: 160,
        shapes,
        colors: given.colors ? colors : resolveColors(scope, kerfColors),
        origin: at,
      })
      break
    }
    case 'fireworks': {
      const end = performance.now() + 3000
      const burst = () => {
        const left = (end - performance.now()) / 3000
        if (left <= 0) return
        const count = Math.round(50 * left)
        const base = { startVelocity: 30, spread: 360, ticks: 70, particleCount: count }
        shot({ ...base, origin: { x: random(0.1, 0.35), y: random(0, 0.5) } })
        shot({ ...base, origin: { x: random(0.65, 0.9), y: random(0, 0.5) } })
        timers.push(window.setTimeout(burst, 260))
      }
      burst()
      break
    }
  }
  return cancel
}

/** Fires confetti from `root` each time it is clicked. */
export function createConfettiButton(root: HTMLElement, initial: Partial<ConfettiOptions>) {
  let options = initial
  const running = new Set<() => void>()
  const onClick = () => running.add(fireConfetti(root, options))
  root.addEventListener('click', onClick)
  return {
    update(next: Partial<ConfettiOptions>) {
      options = next
    },
    destroy() {
      root.removeEventListener('click', onClick)
      running.forEach((cancel) => cancel())
      running.clear()
    },
  }
}
