// The engine behind both the React and the Svelte component: no framework code.

export type Step = {
  /** The big word on the drum. */
  label: string
  /** A line under the word while it is the current step. */
  detail?: string
}

export type StepperFlowOrder = { shipping: string; payment: string; total: number }

export type StepperFlowOptions = {
  steps: Step[]
  /** The step it opens on. Only read when the component mounts. */
  start: number
  /** A tick per step, two notes at the end. */
  sound: boolean
  /** Presses its own button while nobody touches it. */
  autoplay: boolean
  /** Called with the new step. */
  onStep?: (index: number) => void
  /** Called when the last step is confirmed. */
  onComplete?: (order: StepperFlowOrder) => void
}

export function defaultSteps(currency: string): Step[] {
  return [
    { label: 'Bag', detail: `2 items · ${currency}113.00` },
    { label: 'Shipping', detail: 'Standard · 2 to 4 days' },
    { label: 'Payment', detail: 'Card ending 4242' },
    { label: 'Review', detail: `Pay ${currency}113.00` },
  ]
}

const LINE = 58 // px between two lines on the drum

/** Where a line sits on the drum, from how far it is from the front. */
export function place(d: number) {
  const a = Math.min(2.4, Math.abs(d))
  // the line you're on carries a detail under it: the next one waits lower
  const push = d > 0 ? Math.min(1, d) * 16 : Math.max(-1, d) * 2
  return {
    transform: `translateY(${(d * LINE * (1 - a * 0.1) + push).toFixed(2)}px) rotateX(${(-d * 34).toFixed(2)}deg) scale(${(1 - a * 0.2).toFixed(3)})`,
    opacity: Math.max(0, 1 - a * 0.62).toFixed(3),
    near: Math.max(0, 1 - a * 2.2).toFixed(3),
  }
}

const clampStep = (value: number, n: number) => Math.max(0, Math.min(n - 1, Math.round(value)))

/** What the markup shows before the controller takes over: the first state, as plain values. */
export function firstState(steps: Step[], start: number) {
  const n = steps.length
  const first = clampStep(start, n)
  return {
    first,
    count: String(first + 1).padStart(2, '0'),
    total: String(n).padStart(2, '0'),
    status: statusText(steps, first),
    next: nextLabel(steps, first, false),
    lines: steps.map((_, i) => ({
      ...place(i - first),
      state: i < first ? 'done' : i === first ? 'now' : 'todo',
    })),
    dashoffset: 1 - (first + 1) / n,
  }
}

const statusText = (steps: Step[], step: number) =>
  `Step ${step + 1} of ${steps.length}: ${steps[step]?.label}`

function nextLabel(steps: Step[], step: number, done: boolean) {
  if (done) return 'Order placed'
  if (step === steps.length - 1) return steps[step]?.detail ?? 'Confirm'
  return `Continue to ${steps[step + 1]?.label.toLowerCase()}`
}

/* ------------------------------------------------------------------ sound
   A tiny synthesized voice: no audio files. Silent when the page sets
   <html data-kerf-mute="1">, and until someone has interacted with the
   page. The AudioContext is created on the first sound. */
type Voice = {
  f: number
  to?: number
  ms?: number
  gain?: number
  wave?: OscillatorType
  at?: number
}

function createSound() {
  let audio: AudioContext | null = null
  return {
    play(v: Voice) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as { userActivation?: { hasBeenActive: boolean } })
        .userActivation
      if (activation && !activation.hasBeenActive) return
      try {
        if (!audio) {
          const AC =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
          if (!AC) return
          audio = new AC()
        }
        const ac = audio
        if (ac.state === 'suspended') void ac.resume()
        const t = ac.currentTime + 0.004 + (v.at ?? 0) / 1000
        const d = Math.min(60, v.ms ?? 30) / 1000
        const env = ac.createGain()
        env.gain.setValueAtTime(0.0001, t)
        env.gain.exponentialRampToValueAtTime(Math.min(0.06, v.gain ?? 0.03), t + 0.003)
        env.gain.exponentialRampToValueAtTime(0.0001, t + d)
        env.connect(ac.destination)
        const osc = ac.createOscillator()
        osc.type = v.wave ?? 'sine'
        osc.frequency.setValueAtTime(v.f, t)
        if (v.to) osc.frequency.exponentialRampToValueAtTime(v.to, t + d)
        osc.connect(env)
        osc.start(t)
        osc.stop(t + d + 0.02)
      } catch {
        /* sound is a nicety; it never breaks the control */
      }
    },
    destroy() {
      void audio?.close().catch(() => {})
      audio = null
    },
  }
}

/**
 * Drives a checkout stepper already in the page: its markup comes from the
 * wrapper, the steps, the drum spring, the ring and the self-play live here.
 */
export function createStepperFlow(root: HTMLElement, initial: StepperFlowOptions) {
  let options = initial
  const sound = createSound()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const ring = root.querySelector<SVGCircleElement>('.kerf-sfl-ring-fill')!
  const go = root.querySelector<HTMLElement>('.kerf-sfl-go')!
  const back = root.querySelector<HTMLButtonElement>('.kerf-sfl-back')!
  const count = root.querySelector<HTMLElement>('.kerf-sfl-count-n')!
  const status = root.querySelector<HTMLElement>('.kerf-sfl-count .kerf-sfl-sr')!
  const lines = () => Array.from(root.querySelectorAll<HTMLElement>('.kerf-sfl-line'))
  let drum = lines()
  const n = () => options.steps.length
  const first = clampStep(initial.start, n())
  let step = first
  let done = false
  let quiet = false // true while it plays itself: no sound, no callbacks
  let resetTimer = 0
  let timer = 0
  let stopAuto: (() => void) | undefined
  // The drum and the ring are two springs, painted straight to the DOM.
  const sim = {
    x: first,
    v: 0,
    aim: first,
    fill: (first + 1) / n(),
    fv: 0,
    fillAim: (first + 1) / n(),
    raf: 0,
    last: 0,
  }

  /* the drum: every line is placed from one number, how far it is from the front */
  const paint = () => {
    for (let i = 0; i < drum.length; i++) {
      const at = place(i - sim.x)
      const el = drum[i]!
      el.style.transform = at.transform
      el.style.opacity = at.opacity
      el.style.setProperty('--sfl-near', at.near)
    }
    ring.style.strokeDashoffset = String(Math.max(0, 1 - sim.fill).toFixed(4))
  }

  const run = () => {
    if (sim.raf) return
    sim.last = 0
    const tick = (now: number) => {
      const dt = Math.min(0.032, sim.last ? (now - sim.last) / 1000 : 0.016)
      sim.last = now
      /* an underdamped spring: it rolls past the line and comes back */
      sim.v += (-190 * (sim.x - sim.aim) - 15 * sim.v) * dt
      sim.x += sim.v * dt
      sim.fv += (-150 * (sim.fill - sim.fillAim) - 13 * sim.fv) * dt
      sim.fill += sim.fv * dt
      paint()
      const still =
        Math.abs(sim.x - sim.aim) < 0.001 &&
        Math.abs(sim.v) < 0.01 &&
        Math.abs(sim.fill - sim.fillAim) < 0.001 &&
        Math.abs(sim.fv) < 0.01
      if (still) {
        sim.x = sim.aim
        sim.fill = sim.fillAim
        paint()
        sim.raf = 0
        return
      }
      sim.raf = requestAnimationFrame(tick)
    }
    sim.raf = requestAnimationFrame(tick)
  }

  const aimAt = (i: number, full: boolean) => {
    sim.aim = i
    sim.fillAim = full ? 1 : (i + 1) / n()
    if (reduced.matches) {
      sim.x = sim.aim
      sim.v = 0
      sim.fill = sim.fillAim
      sim.fv = 0
      paint()
      return
    }
    run()
  }

  const setText = (el: HTMLElement, text: string) => {
    if (el.textContent !== text) el.textContent = text
  }

  /** Everything that follows the step and the done flag, but the drum and the ring. */
  const render = () => {
    root.toggleAttribute('data-done', done)
    drum.forEach((li, i) => {
      li.dataset.state = i < step || done ? 'done' : i === step ? 'now' : 'todo'
      if (i === step) li.setAttribute('aria-current', 'step')
      else li.removeAttribute('aria-current')
    })
    setText(count, String(step + 1).padStart(2, '0'))
    setText(status, statusText(options.steps, step))
    const label = nextLabel(options.steps, step, done)
    go.setAttribute('aria-label', label)
    go.title = label
    back.disabled = step === 0 || done
  }

  const goTo = (dir: 1 | -1) => {
    if (done) return
    const list = options.steps
    if (dir === 1 && step === n() - 1) {
      done = true
      aimAt(step, true)
      sim.v -= 1.6 // a small nod
      run()
      render()
      if (options.sound && !quiet) {
        sound.play({ f: 660, ms: 50, gain: 0.04 })
        sound.play({ f: 990, ms: 60, gain: 0.04, at: 90 })
      }
      if (!quiet)
        options.onComplete?.({
          shipping: list[1]?.detail ?? '',
          payment: list[2]?.detail ?? '',
          total: 113,
        })
      /* demo: unwind after a moment so the next person can try. */
      resetTimer = window.setTimeout(() => {
        done = false
        step = 0
        aimAt(0, false)
        render()
      }, 1900)
      return
    }
    const next = Math.max(0, Math.min(n() - 1, step + dir))
    if (next === step) {
      sim.v += dir * 2.2 // nothing that way: it rocks and stays
      run()
      return
    }
    step = next
    aimAt(next, false)
    render()
    if (options.sound && !quiet)
      sound.play({
        f: dir === 1 ? 420 + next * 70 : 360,
        to: dir === 1 ? 520 + next * 70 : 300,
        ms: 36,
        gain: 0.035,
        wave: 'triangle',
      })
    if (!quiet) options.onStep?.(next)
  }

  /* ── Self-play ───────────────────────────────────────────────────────
     While nobody touches it, it presses its own button. It stops the
     moment a pointer or focus arrives and starts again after you leave. */
  const syncAutoplay = () => {
    stopAuto?.()
    stopAuto = undefined
    if (!options.autoplay || reduced.matches) return
    let hands = false
    let seen = false
    const beat = () => {
      window.clearTimeout(timer)
      if (hands || !seen) return
      timer = window.setTimeout(() => {
        quiet = true
        goTo(1)
        beat()
      }, 1500)
    }
    const enter = () => {
      hands = true
      quiet = false
      window.clearTimeout(timer)
    }
    const leave = () => {
      if (root.matches(':hover') || root.querySelector(':focus-visible')) return // still here
      hands = false
      window.clearTimeout(timer)
      timer = window.setTimeout(beat, 2400)
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        seen = entry!.isIntersecting
        if (seen) beat()
        else window.clearTimeout(timer)
      },
      { threshold: 0.4 },
    )
    io.observe(root)
    root.addEventListener('pointerenter', enter)
    root.addEventListener('pointerdown', enter)
    root.addEventListener('pointerleave', leave)
    root.addEventListener('focusin', enter)
    root.addEventListener('focusout', leave)
    stopAuto = () => {
      window.clearTimeout(timer)
      io.disconnect()
      root.removeEventListener('pointerenter', enter)
      root.removeEventListener('pointerdown', enter)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('focusin', enter)
      root.removeEventListener('focusout', leave)
    }
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      goTo(1)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      goTo(-1)
    }
  }
  const onNext = () => goTo(1)
  const onBack = () => goTo(-1)
  go.addEventListener('click', onNext)
  back.addEventListener('click', onBack)
  root.addEventListener('keydown', onKey)
  paint()
  render()
  syncAutoplay()

  return {
    update(next: StepperFlowOptions) {
      const previous = options
      options = next
      drum = lines()
      if (next.autoplay !== previous.autoplay) syncAutoplay()
      render()
    },
    destroy() {
      stopAuto?.()
      cancelAnimationFrame(sim.raf)
      sim.raf = 0
      window.clearTimeout(resetTimer)
      go.removeEventListener('click', onNext)
      back.removeEventListener('click', onBack)
      root.removeEventListener('keydown', onKey)
      sound.destroy()
    },
  }
}
