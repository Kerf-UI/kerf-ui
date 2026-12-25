// The engine behind both the React and the Svelte component: no framework code.

export type PendulumTypeOptions = {
  /** The headline. */
  text: string
  /** Seconds between gusts that set the letters swinging, left to right; 0 for a single gust. */
  interval: number
  /** Seconds between neighbouring letters in a gust. */
  stagger: number
  /** Strength of a gust, roughly the peak swing in degrees. */
  swing: number
  /** Letters respond to the pointer brushing past them. */
  interactive: boolean
}

// Light damping on Kerf's spring feel: a few clear swings with one visible overshoot, then rest.
const DAMPING = 2.4
// How long the pin of the letter a gust started from stays red, in seconds.
const HOT_FOR = 1.1
// Rotation is written in steps of 0.02 deg.
const Q = 50
const DEG = 180 / Math.PI

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// --- one ticker for every instance on the page -------------------------------------------
type Task = { step(dt: number): boolean; queued: boolean }
const tasks: Task[] = []
let raf = 0
let last = 0
let watchers = 0

function loop(now: number) {
  const dt = last ? Math.min((now - last) / 1000, 0.04) : 1 / 60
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

/**
 * Fills `display` with the words and letters, each letter a pendulum on its own thread.
 * A gust passes through every few seconds and sets them swinging one after another, starting
 * from the first letter, whose pin turns Kerf red; brushing past a letter nudges it and its
 * neighbours. Between gusts nothing runs, not even a frame. Under reduced motion the letters
 * are drawn and stay still.
 */
export function createPendulumType(
  root: HTMLElement,
  display: HTMLElement,
  initial: PendulumTypeOptions,
) {
  let options = initial
  let chars: HTMLSpanElement[] = []
  let ang = new Float32Array(0)
  let vel = new Float32Array(0)
  let k = new Float32Array(0)
  // a gust is n scheduled kicks: when each fires and how hard, one slot per letter
  let fireAt = new Float32Array(0)
  let fireV = new Float32Array(0)
  let written = new Int32Array(0)
  let pending = 0
  let rand = mulberry32(1)
  let t = 0
  let nextGust = 0.35
  let hot = -1
  let hotUntil = 0
  let timer = 0
  let onScreen = false
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const task: Task = { step, queued: false }

  function build() {
    clearTimeout(timer)
    timer = 0
    display.textContent = ''
    let i = 0
    for (const word of options.text.split(/\s+/).filter(Boolean)) {
      const w = document.createElement('span')
      w.className = 'kerf-pt-word'
      for (const ch of word) {
        const c = document.createElement('span')
        c.className = 'kerf-pt-ch'
        c.dataset.i = String(i++)
        c.textContent = ch
        w.append(c)
      }
      display.append(w)
    }
    chars = Array.from(display.querySelectorAll<HTMLSpanElement>('.kerf-pt-ch'))
    const n = chars.length
    rand = mulberry32(n * 7919 + 17)
    ang = new Float32Array(n)
    vel = new Float32Array(n)
    fireAt = new Float32Array(n).fill(Infinity)
    fireV = new Float32Array(n)
    written = new Int32Array(n)
    pending = 0
    hot = -1
    // slightly longer pendulums further right, so a gust drifts out of phase as it travels
    k = new Float32Array(n)
    for (let j = 0; j < n; j++) k[j] = 70 - (j / Math.max(1, n - 1)) * 18
    t = 0
    nextGust = 0.35
    wake()
  }

  function setHot(i: number, until: number) {
    if (i !== hot) {
      if (hot >= 0) chars[hot]?.toggleAttribute('data-hot', false)
      chars[i]?.toggleAttribute('data-hot', true)
      hot = i
    }
    hotUntil = until
  }

  function gust(at: number) {
    const kickPer = (options.swing * Math.PI) / 180
    for (let i = 0; i < chars.length; i++) {
      // a kick of the last gust that has not fired yet lands now rather than being lost
      if (fireAt[i] !== Infinity) {
        vel[i] += fireV[i]
        pending--
      }
      fireAt[i] = at + i * options.stagger
      fireV[i] = kickPer * Math.sqrt(k[i]) * (0.8 + rand() * 0.4)
      pending++
    }
    if (chars.length) setHot(0, at + HOT_FOR)
  }

  function step(dt: number) {
    t += dt
    if (options.interval > 0 && t >= nextGust) {
      gust(t)
      nextGust = t + options.interval
    } else if (options.interval <= 0 && nextGust >= 0) {
      gust(t)
      nextGust = -1
    }
    if (hot >= 0 && t >= hotUntil) setHot(-1, 0)
    let busy = pending > 0 || hot >= 0
    for (let i = 0; i < chars.length; i++) {
      if (pending > 0 && fireAt[i] <= t) {
        vel[i] += fireV[i]
        fireAt[i] = Infinity
        pending--
      }
      let a = ang[i]
      let v = vel[i]
      if (a === 0 && v === 0) continue
      // semi-implicit Euler
      v += (-k[i] * Math.sin(a) - DAMPING * v) * dt
      a += v * dt
      if (Math.abs(a) < 1e-4 && Math.abs(v) < 1e-3) {
        a = 0
        v = 0
      } else busy = true
      ang[i] = a
      vel[i] = v
      const q = Math.round(a * DEG * Q)
      if (q !== written[i]) {
        written[i] = q
        chars[i].style.transform = `rotate(${q / Q}deg)`
      }
    }
    if (busy && onScreen) return true
    sleep()
    return false
  }

  // Nothing is moving: drop the layers and wake up for the next gust, not before.
  function sleep() {
    root.toggleAttribute('data-live', false)
    if (onScreen && options.interval > 0 && nextGust >= 0) {
      timer = window.setTimeout(
        () => {
          timer = 0
          t = nextGust
          wake()
        },
        Math.max(0, nextGust - t) * 1000,
      )
    }
  }

  function wake() {
    if (!onScreen || document.hidden || reduced.matches) return
    clearTimeout(timer)
    timer = 0
    root.toggleAttribute('data-live', true)
    enqueue(task)
  }

  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    if (onScreen) wake()
  })
  const onVisibility2 = () => {
    if (!document.hidden) wake()
  }
  const onMove = (e: PointerEvent) => {
    if (!options.interactive || e.pointerType === 'touch' || reduced.matches) return
    const target = (e.target as HTMLElement).closest<HTMLSpanElement>('.kerf-pt-ch')
    if (!target) return
    const i = Number(target.dataset.i)
    const push = Math.max(-1, Math.min(1, e.movementX / 14)) * 1.6
    for (let d = -2; d <= 2; d++) {
      const j = i + d
      if (j >= 0 && j < chars.length)
        vel[j] += push * (d === 0 ? 1 : Math.abs(d) === 1 ? 0.45 : 0.15)
    }
    if (push !== 0) {
      setHot(i, t + HOT_FOR * 0.6)
      wake()
    }
  }

  if (!watchers++) document.addEventListener('visibilitychange', onVisibility)
  document.addEventListener('visibilitychange', onVisibility2)
  build()
  io.observe(root)
  root.addEventListener('pointermove', onMove)

  return {
    update(next: PendulumTypeOptions) {
      const rebuild = next.text !== options.text
      options = next
      if (rebuild) build()
    },
    destroy() {
      clearTimeout(timer)
      task.step = () => false
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility2)
      if (!--watchers) {
        document.removeEventListener('visibilitychange', onVisibility)
        cancelAnimationFrame(raf)
        raf = 0
        last = 0
      }
      root.removeEventListener('pointermove', onMove)
    },
  }
}
