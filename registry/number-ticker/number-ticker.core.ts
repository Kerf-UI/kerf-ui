// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type NumberTickerOptions = {
  /** The number the ticker ends on, or starts from when counting down. */
  value: number
  /** The number at the other end of the count. */
  startValue: number
  direction: 'up' | 'down'
  /** Seconds to wait once the number is on screen. */
  delay: number
  decimalPlaces: number
  /** BCP 47 locale for the digits and separators. */
  locale: string
}

const formatters = new Map<string, Intl.NumberFormat>()

/** Formats a number with a fixed count of decimals, in the given locale. */
export function formatNumber(value: number, decimalPlaces: number, locale: string) {
  const key = `${locale}|${decimalPlaces}`
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      minimumFractionDigits: decimalPlaces,
      maximumFractionDigits: decimalPlaces,
    })
    formatters.set(key, formatter)
  }
  return formatter.format(value)
}

/** The number shown before the count starts, and the one it ends on. */
export function tickerRange(o: Pick<NumberTickerOptions, 'value' | 'startValue' | 'direction'>) {
  return o.direction === 'down'
    ? { from: o.value, to: o.startValue }
    : { from: o.startValue, to: o.value }
}

// A slightly overdamped spring: it starts fast, settles softly and never overshoots (a count
// that passes its target and comes back reads as a mistake). The original's softer 100 / 60
// left the last digits ticking for seconds on big numbers.
const STIFFNESS = 120
const DAMPING = 30
const STEP = 1 / 120

/** Set on the element while the number moves, so CSS can tint it (Kerf red). */
const ATTR = 'data-counting'

// One animation loop for every ticker on the page. A tick returns false when it has landed;
// the loop stops by itself when nothing is counting.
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

/**
 * Writes the number into `el` and counts to the target with a spring, once `el`
 * has scrolled into view. A visitor who asks for reduced motion gets the final number.
 * A frame rewrites the text only when the digits on screen would change.
 */
export function createNumberTicker(el: HTMLElement, initial: NumberTickerOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let { from, to } = tickerRange(options)
  let current = from
  let velocity = 0
  let armed = false
  let timer = 0
  let last = 0
  // The last number written, as a whole count of the smallest shown unit: it decides whether
  // a frame has anything new to show before any formatting happens.
  let shown = NaN
  let scale = 10 ** options.decimalPlaces
  let half = 0.5 / scale
  let text: Text | null = el.firstChild?.nodeType === 3 ? (el.firstChild as Text) : null

  const show = (n: number) => {
    const key = Math.round(n * scale)
    if (key === shown) return
    shown = key
    const next = formatNumber(n, options.decimalPlaces, options.locale)
    if (text && text.parentNode === el) text.data = next
    else {
      el.textContent = next
      text = el.firstChild as Text
    }
  }

  const tick: Tick = (now) => {
    let elapsed = Math.min((now - last) / 1000, 0.1)
    last = now
    while (elapsed > 0) {
      const h = Math.min(STEP, elapsed)
      velocity += (STIFFNESS * (to - current) - DAMPING * velocity) * h
      current += velocity * h
      elapsed -= h
    }
    if (Math.abs(to - current) < half * 0.1 && Math.abs(velocity) < half) {
      current = to
      velocity = 0
      el.removeAttribute(ATTR)
      show(current)
      return false
    }
    show(current)
    return true
  }

  const run = () => {
    armed = true
    ticks.delete(tick)
    if (reduced.matches) {
      current = to
      el.removeAttribute(ATTR)
      show(current)
      return
    }
    last = performance.now()
    el.setAttribute(ATTR, '')
    enlist(tick)
  }

  const begin = () => {
    timer = window.setTimeout(run, options.delay * 1000)
  }

  show(current)
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry?.isIntersecting) return
    observer.disconnect()
    begin()
  })
  observer.observe(el)

  return {
    /** Applies new options. A count already under way heads for the new target. */
    update(next: NumberTickerOptions) {
      const same =
        next.value === options.value &&
        next.startValue === options.startValue &&
        next.direction === options.direction &&
        next.delay === options.delay &&
        next.decimalPlaces === options.decimalPlaces &&
        next.locale === options.locale
      if (same) return
      options = next
      ;({ from, to } = tickerRange(options))
      scale = 10 ** options.decimalPlaces
      half = 0.5 / scale
      shown = NaN
      if (armed) {
        run()
      } else {
        current = from
        show(current)
      }
    },
    destroy() {
      observer.disconnect()
      ticks.delete(tick)
      clearTimeout(timer)
      el.removeAttribute(ATTR)
    },
  }
}
