// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export const DEFAULT_CHARACTER_SET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export type HyperTextOptions = {
  /** The text that settles at the end. */
  text: string
  /** Time the scramble takes, in milliseconds. */
  duration: number
  /** Wait before the first scramble, in milliseconds. */
  delay: number
  /** Wait for the element to scroll into view before the first scramble. */
  startOnView: boolean
  /** Scramble again when the pointer enters or the element gets focus. */
  animateOnHover: boolean
  /** The characters the scramble draws from. */
  characterSet: string | readonly string[]
}

/** How often the unsettled letters change, in milliseconds. */
const SCRAMBLE_EVERY = 45

/** Set on the root while the letters are moving, so CSS can tint the text (Kerf red). */
const ATTR = 'data-scrambling'

// One animation loop for every HyperText on the page. A tick returns false when it is done;
// the loop stops by itself when nothing is left to draw.
type Tick = (now: number) => boolean
const ticks = new Set<Tick>()
let raf = 0
function loop(now: number) {
  raf = 0
  for (const tick of ticks) if (!tick(now)) ticks.delete(tick)
  if (ticks.size) raf = requestAnimationFrame(loop)
}
function enlist(tick: Tick) {
  ticks.add(tick)
  if (!raf) raf = requestAnimationFrame(loop)
}

// One IntersectionObserver for all of them: an instance scrolled out of view settles at once
// instead of spending frames on text nobody sees.
const onScreen = new WeakMap<Element, { visible: boolean }>()
let viewObserver: IntersectionObserver | undefined
function trackView(el: Element) {
  const state = { visible: true }
  onScreen.set(el, state)
  viewObserver ??= new IntersectionObserver((entries) => {
    for (const e of entries) {
      const s = onScreen.get(e.target)
      if (s) s.visible = e.isIntersecting
    }
  })
  viewObserver.observe(el)
  return state
}

// Letters are split and their prefixes built once per text, then shared by every instance.
type Plan = { letters: string[]; fixed: Uint8Array; prefix: string[] }
const plans = new Map<string, Plan>()
function planFor(text: string): Plan {
  let plan = plans.get(text)
  if (plan) return plan
  const letters = Array.from(text)
  const fixed = new Uint8Array(letters.length)
  const prefix = new Array<string>(letters.length + 1)
  prefix[0] = ''
  for (let i = 0; i < letters.length; i++) {
    fixed[i] = /\s/.test(letters[i]) ? 1 : 0
    prefix[i + 1] = prefix[i] + letters[i]
  }
  plan = { letters, fixed, prefix }
  if (plans.size > 200) plans.clear()
  plans.set(text, plan)
  return plan
}

const pools = new Map<string, string[]>()
function poolFor(set: string | readonly string[]) {
  if (typeof set !== 'string') return Array.from(set)
  let pool = pools.get(set)
  if (!pool) pools.set(set, (pool = Array.from(set)))
  return pool
}

/**
 * Scrambles the text in `display` (a span holding one text node) and settles it
 * letter by letter from the left. Only the text node's data changes, so the
 * framework that rendered it stays in charge of the DOM. Under reduced motion
 * the text is simply shown.
 */
export function createHyperText(
  root: HTMLElement,
  display: HTMLElement,
  initial: HyperTextOptions,
) {
  let options = initial
  let delayTimer: ReturnType<typeof setTimeout> | undefined
  let observer: IntersectionObserver | undefined
  let running = false
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const view = trackView(root)

  // State of the run in progress. Everything a frame needs is here, so a frame allocates
  // nothing but the string it writes.
  let target: Text | null = null
  let plan: Plan
  let chars: string[] = []
  let start = 0
  let lastScramble = 0
  let lastSettled = -1

  const node = () => display.firstChild as Text | null

  function stop() {
    running = false
    root.removeAttribute(ATTR)
    ticks.delete(tick)
  }

  function settle() {
    stop()
    const text = node()
    if (text) text.data = options.text
  }

  const tick: Tick = (now) => {
    const { letters, fixed, prefix } = plan
    const n = letters.length
    const progress = (now - start) / options.duration
    if (progress >= 1 || !view.visible) {
      settle()
      return false
    }
    const settled = Math.floor(progress * n)
    if (now - lastScramble < SCRAMBLE_EVERY && settled === lastSettled) return true
    lastScramble = now
    lastSettled = settled
    let out = prefix[settled]
    const size = chars.length
    for (let i = settled; i < n; i++)
      out += fixed[i] ? letters[i] : chars[(Math.random() * size) | 0]
    target!.data = out
    return true
  }

  function play() {
    ticks.delete(tick)
    target = node()
    if (!target || reduced.matches || !options.text || !options.characterSet.length) return
    plan = planFor(options.text)
    chars = poolFor(options.characterSet)
    start = performance.now()
    lastScramble = -Infinity
    lastSettled = -1
    running = true
    root.setAttribute(ATTR, '')
    enlist(tick)
  }

  function begin() {
    clearTimeout(delayTimer)
    delayTimer = setTimeout(play, options.delay)
  }

  function watch() {
    observer?.disconnect()
    observer = undefined
    if (!options.startOnView) return begin()
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer?.disconnect()
        begin()
      },
      { threshold: 0.1, rootMargin: '-30% 0px -30% 0px' },
    )
    observer.observe(root)
  }

  const hover = () => {
    if (options.animateOnHover && !running) play()
  }
  root.addEventListener('pointerenter', hover)
  root.addEventListener('focusin', hover)

  watch()

  return {
    update(next: HyperTextOptions) {
      const restart =
        next.text !== options.text ||
        next.startOnView !== options.startOnView ||
        next.delay !== options.delay
      options = next
      if (restart) {
        stop()
        watch()
      }
    },
    play,
    destroy() {
      stop()
      clearTimeout(delayTimer)
      observer?.disconnect()
      viewObserver?.unobserve(root)
      root.removeEventListener('pointerenter', hover)
      root.removeEventListener('focusin', hover)
    },
  }
}
