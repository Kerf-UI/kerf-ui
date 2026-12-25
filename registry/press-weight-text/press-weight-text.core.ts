// The engine behind both the React and the Svelte component: no framework code.

export type PressWeightTextOptions = {
  /** The word or line. */
  text: string
  /** Lightest weight on the font's wght axis. */
  min: number
  /** Heaviest weight on the font's wght axis. */
  max: number
  /** How far pressure spreads, in letters. */
  spread: number
  /** How fast pressure builds while held, per second. */
  rate: number
}

// Pressure heals at this speed (per second); the red ink of Kerf's touch lingers longer.
const HEAL = 0.55
const INK_FADE = 0.35
// Pressure is written in 200 steps, ink in 24: a handful of shared strings, none built per frame.
const STEPS = 200
const INK_STEPS = 24
const SINK: string[] = []
const INK: string[] = []
const WEIGHTS: string[] = []
const sinkValue = (q: number) =>
  (SINK[q] ??=
    `translateY(${((q / STEPS) * 0.06).toFixed(4)}em) scaleY(${(1 - (q / STEPS) * 0.05).toFixed(4)})`)
const inkValue = (q: number) =>
  (INK[q] ??=
    `color-mix(in oklab,var(--primary) ${Math.round((q / INK_STEPS) * 100)}%,var(--foreground))`)
const weightValue = (w: number) => (WEIGHTS[w] ??= `"wght" ${w}`)

// --- one ticker for every instance on the page -------------------------------------------
type Task = { step(dt: number): boolean; queued: boolean }
const tasks: Task[] = []
let raf = 0
let last = 0
let epoch = 0 // bumped on scroll and resize: cached pointer origins are stale after it
let watchers = 0

const bump = () => epoch++

function loop(now: number) {
  const dt = Math.min(0.05, last ? (now - last) / 1000 : 1 / 60)
  last = now
  // backwards, so a finished task can be swapped out with the one already stepped
  for (let i = tasks.length - 1; i >= 0; i--) {
    const task = tasks[i]
    if (!task.step(dt)) {
      task.queued = false
      tasks[i] = tasks[tasks.length - 1]
      tasks.pop()
    }
  }
  if (tasks.length) raf = requestAnimationFrame(loop)
  else {
    raf = 0
    last = 0
  }
}

const onVisibility = () => {
  if (document.hidden) {
    cancelAnimationFrame(raf)
    raf = 0
    last = 0
  } else if (tasks.length && !raf) raf = requestAnimationFrame(loop)
}

function enqueue(task: Task) {
  if (task.queued) return
  task.queued = true
  tasks.push(task)
  if (!raf && !document.hidden) raf = requestAnimationFrame(loop)
}

function watch() {
  if (watchers++) return
  document.addEventListener('visibilitychange', onVisibility)
  addEventListener('scroll', bump, { passive: true, capture: true })
  addEventListener('resize', bump, { passive: true })
}

function unwatch() {
  if (--watchers) return
  document.removeEventListener('visibilitychange', onVisibility)
  removeEventListener('scroll', bump, { capture: true })
  removeEventListener('resize', bump)
  cancelAnimationFrame(raf)
  raf = 0
  last = 0
}

/**
 * Fills `display` with one span per letter. Press and hold on the root: the letters under
 * the pointer grow heavier and sink, and take on Kerf red like ink soaking into paper; they
 * recover slowly once you let go, the stain a little slower than the weight. Space or Enter
 * does the same from the middle. Under reduced motion a press is a single step instead of a
 * build-up.
 */
export function createPressWeightText(
  root: HTMLElement,
  display: HTMLElement,
  initial: PressWeightTextOptions,
) {
  let options = initial
  let spans: HTMLSpanElement[] = []
  let p = new Float32Array(0) // pressure, 0..1
  let ink = new Float32Array(0) // stain, 0..1
  let centres = new Float32Array(0)
  let wroteSink = new Int16Array(0)
  let wroteInk = new Int16Array(0)
  let wroteWeight = new Int16Array(0)
  let unit = 1
  let down = false
  let px = 0
  let stale = false
  let originEpoch = -1
  let ox = 0
  let visible = true
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const task: Task = { step, queued: false }

  function build() {
    display.textContent = ''
    for (const ch of options.text) {
      const s = document.createElement('span')
      s.className = 'kerf-pwt-ch'
      s.textContent = ch === ' ' ? '\u00a0' : ch
      display.append(s)
    }
    spans = Array.from(display.querySelectorAll<HTMLSpanElement>('.kerf-pwt-ch'))
    const n = spans.length
    p = new Float32Array(n)
    ink = new Float32Array(n)
    centres = new Float32Array(n)
    wroteSink = new Int16Array(n).fill(-1)
    wroteInk = new Int16Array(n).fill(-1)
    wroteWeight = new Int16Array(n).fill(-1)
    measure()
    for (let i = 0; i < n; i++) write(i)
  }

  // Runs on build, resize and font load, and once a press has healed: never in the loop.
  function measure() {
    stale = false
    for (let i = 0; i < spans.length; i++)
      centres[i] = spans[i].offsetLeft + spans[i].offsetWidth / 2
    unit = spans[0]?.offsetWidth || 1
  }

  // Writes only what changed since the last write, in steps the eye cannot tell apart.
  function write(i: number) {
    const k = p[i]
    const weight = Math.round(options.min + (options.max - options.min) * k)
    if (weight !== wroteWeight[i]) {
      wroteWeight[i] = weight
      spans[i].style.fontVariationSettings = weightValue(weight)
    }
    const q = Math.round(k * STEPS)
    if (q !== wroteSink[i]) {
      wroteSink[i] = q
      spans[i].style.transform = sinkValue(q)
    }
    const c = Math.round(ink[i] * INK_STEPS)
    if (c !== wroteInk[i]) {
      wroteInk[i] = c
      spans[i].style.color = c === 0 ? '' : inkValue(c)
    }
  }

  function step(dt: number) {
    let live = down
    const inv = 1 / (unit * options.spread)
    const gain = options.rate * dt
    for (let i = 0; i < spans.length; i++) {
      if (down) {
        const d = (centres[i] - px) * inv
        const d2 = d * d
        // past three widths the bell is under 1e-4: skip the exp
        if (d2 < 9) p[i] = Math.min(1, p[i] + Math.exp(-d2) * gain)
      } else p[i] = Math.max(0, p[i] - dt * HEAL)
      ink[i] = Math.max(p[i], ink[i] - dt * INK_FADE)
      if (p[i] > 0.001 || ink[i] > 0.001) live = true
      write(i)
    }
    if (live && visible) return true
    root.toggleAttribute('data-live', false)
    // the layout may have changed while letters were heavy: measure it again at rest
    if (stale) measure()
    return false
  }

  function start() {
    if (!visible) return
    root.toggleAttribute('data-live', true)
    enqueue(task)
  }

  function pos(e: PointerEvent) {
    if (originEpoch !== epoch) {
      ox = root.getBoundingClientRect().left
      originEpoch = epoch
    }
    px = e.clientX - ox
  }
  function onMove(e: PointerEvent) {
    if (down) pos(e)
  }
  function onDown(e: PointerEvent) {
    pos(e)
    down = true
    if (reduced.matches) {
      stamp()
      return
    }
    root.setPointerCapture(e.pointerId)
    start()
  }
  function onUp() {
    down = false
    if (reduced.matches) {
      p.fill(0)
      ink.fill(0)
      for (let i = 0; i < spans.length; i++) write(i)
    } else start()
  }
  function onKey(e: KeyboardEvent) {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    px = root.offsetWidth / 2
    down = e.type === 'keydown'
    if (!reduced.matches) start()
    else if (down) stamp()
    else onUp()
  }
  // reduced motion: a press is one step, drawn at once, instead of a build-up
  function stamp() {
    const inv = 1 / (unit * options.spread)
    for (let i = 0; i < spans.length; i++) {
      const d = (centres[i] - px) * inv
      p[i] = ink[i] = Math.exp(-d * d)
      write(i)
    }
  }

  build()
  watch()
  // widths of the letters depend on the face being loaded
  document.fonts?.ready.then(() => {
    if (root.isConnected) measure()
  })
  // a press changes the width of the word itself: wait for it to heal before measuring again
  const ro = new ResizeObserver(() => {
    if (task.queued) stale = true
    else measure()
  })
  ro.observe(root)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible && (down || p.some((v) => v > 0))) start()
  })
  io.observe(root)

  root.addEventListener('pointerdown', onDown)
  root.addEventListener('pointermove', onMove)
  root.addEventListener('pointerup', onUp)
  root.addEventListener('pointercancel', onUp)
  root.addEventListener('keydown', onKey)
  root.addEventListener('keyup', onKey)

  return {
    update(next: PressWeightTextOptions) {
      const rebuild = next.text !== options.text
      options = next
      if (rebuild) build()
      else for (let i = 0; i < spans.length; i++) write(i)
    },
    destroy() {
      task.step = () => false
      ro.disconnect()
      io.disconnect()
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('pointermove', onMove)
      root.removeEventListener('pointerup', onUp)
      root.removeEventListener('pointercancel', onUp)
      root.removeEventListener('keydown', onKey)
      root.removeEventListener('keyup', onKey)
      unwatch()
    },
  }
}
