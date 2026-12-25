// The engine behind both the React and the Svelte component: no framework code.

export type SeatStepperOptions = {
  /** What you are counting, in the plural. */
  label: string
  /** Controlled value. Leave it out for an uncontrolled stepper. */
  value?: number
  /** Starting value when uncontrolled. Only read when the component mounts. */
  defaultValue: number
  min: number
  max: number
  /** Unit price for the line underneath. 0 hides the line. */
  price: number
  /** Symbol before prices. */
  currency: string
  /** Called with the new value. */
  onChange?: (value: number) => void
  /** Adds and removes a few seats, silently, while nobody is using it. */
  autoplay: boolean
  /** A tick per step, a dull knock at a limit. */
  sound: boolean
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v)))

/** What the markup shows before the controller takes over: the first state, as plain values. */
export function firstState(o: SeatStepperOptions) {
  const n = clamp(o.value ?? o.defaultValue, o.min, o.max)
  return {
    n,
    total: Math.round(n * o.price),
    atMin: n <= o.min,
    atMax: n >= o.max,
    status: statusText(o, n),
  }
}

function statusText(o: SeatStepperOptions, n: number) {
  return `${o.label}: ${n}${o.price > 0 ? `, total ${o.currency}${Math.round(n * o.price)}` : ''}`
}

/* ------------------------------------------------------------------ sound
   A tiny synthesized click, made in the browser: no audio files. Silent when
   the page sets <html data-kerf-mute="1">, and until the visitor has
   interacted with the page. The AudioContext is created on the first sound. */
type Blip = {
  /** Start frequency in Hz (for noise: the band's centre). */
  f: number
  /** Glide to this frequency over the sound. */
  to?: number
  /** Length in seconds, 0.06 at most. */
  d?: number
  /** Peak gain, 0.06 at most. */
  g?: number
  type?: OscillatorType
  /** A filtered noise burst instead of a tone. */
  noise?: boolean
}

function createSound() {
  let ctx: AudioContext | null = null
  return {
    play(b: Blip) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as { userActivation?: { hasBeenActive: boolean } })
        .userActivation
      if (activation && !activation.hasBeenActive) return
      try {
        const AC =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!AC) return
        const a = (ctx ??= new AC())
        if (a.state === 'suspended') void a.resume()
        const t = a.currentTime
        const d = Math.min(b.d ?? 0.035, 0.06)
        const amp = a.createGain()
        amp.gain.setValueAtTime(0.0001, t)
        amp.gain.exponentialRampToValueAtTime(Math.min(b.g ?? 0.035, 0.06), t + 0.003)
        amp.gain.exponentialRampToValueAtTime(0.0001, t + d)
        amp.connect(a.destination)
        let src: AudioScheduledSourceNode
        if (b.noise) {
          const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate)
          const channel = buffer.getChannelData(0)
          for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1
          const noise = a.createBufferSource()
          noise.buffer = buffer
          const band = a.createBiquadFilter()
          band.type = 'bandpass'
          band.frequency.value = b.f
          band.Q.value = 1.4
          noise.connect(band).connect(amp)
          src = noise
        } else {
          const osc = a.createOscillator()
          osc.type = b.type ?? 'sine'
          osc.frequency.setValueAtTime(b.f, t)
          if (b.to) osc.frequency.exponentialRampToValueAtTime(b.to, t + d)
          osc.connect(amp)
          src = osc
        }
        src.start(t)
        src.stop(t + d + 0.01)
      } catch {
        /* sound is a nicety; it never breaks the stepper */
      }
    },
    destroy() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/* ------------------------------------------------------------------- idle
   True while the stepper is on screen, nobody is pointing at it, nothing in
   it has focus and motion is welcome. The self-playing demo runs on it. */
function watchIdle(el: HTMLElement, onChange: (idle: boolean) => void) {
  if (typeof IntersectionObserver === 'undefined') return () => {}
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let seen = false
  let over = false
  let focused = false
  let timer = 0
  const update = () => onChange(seen && !over && !focused && !reduced.matches)
  const later = () => {
    clearTimeout(timer)
    timer = window.setTimeout(update, 1800)
  }
  const io = new IntersectionObserver(([entry]) => {
    seen = entry!.isIntersecting
    update()
  })
  io.observe(el)
  const enter = () => {
    over = true
    clearTimeout(timer)
    update()
  }
  const exit = () => {
    over = false
    later()
  }
  const focusIn = () => {
    focused = true
    clearTimeout(timer)
    update()
  }
  const focusOut = (e: FocusEvent) => {
    focused = el.contains(e.relatedTarget as Node | null)
    later()
  }
  el.addEventListener('pointerenter', enter)
  el.addEventListener('pointerdown', enter)
  el.addEventListener('pointerleave', exit)
  el.addEventListener('focusin', focusIn)
  el.addEventListener('focusout', focusOut)
  reduced.addEventListener('change', update)
  return () => {
    io.disconnect()
    clearTimeout(timer)
    el.removeEventListener('pointerenter', enter)
    el.removeEventListener('pointerdown', enter)
    el.removeEventListener('pointerleave', exit)
    el.removeEventListener('focusin', focusIn)
    el.removeEventListener('focusout', focusOut)
    reduced.removeEventListener('change', update)
    onChange(false)
  }
}

/* ----------------------------------------------------------------- roller
   An odometer. Each column is a wheel whose position is the whole number
   above it (57 → units wheel at 57, tens at 5), so every wheel turns the
   right way: 9 → 10 rolls the units up through 0 while the tens turn 0 → 1.
   Each wheel is a damped spring painted straight to the DOM, so a long press
   can retarget it mid-roll without a jump. */

/** Where digit d sits relative to a wheel at position p, in rows (-5…5). */
const offset = (d: number, p: number) => ((((d - p) % 10) + 15) % 10) - 5

/**
 * `short` is for totals that jump by more than one: each wheel takes the
 * shortest way to its new digit, so 190 → 171 does not spin the units
 * through 19 rows.
 */
function createRoller(host: HTMLElement, first: number, places: number, short = false) {
  const ks = Array.from({ length: places }, (_, i) => places - 1 - i) // most significant first
  const shown = (value: number, k: number) => k === 0 || value >= 10 ** k
  const roller = document.createElement('span')
  roller.className = 'kerf-rlc-roller'
  const columns: HTMLElement[] = []
  const wheels: HTMLElement[] = []
  for (const k of ks) {
    const wrap = document.createElement('span')
    wrap.className = 'kerf-rlc-colwrap'
    wrap.dataset.shown = String(shown(first, k))
    const wheel = document.createElement('span')
    wheel.className = 'kerf-rlc-col'
    const placeholder = document.createElement('span')
    placeholder.className = 'kerf-rlc-ph'
    placeholder.textContent = '0'
    wheel.append(placeholder) // fixes the column's width
    for (let d = 0; d < 10; d++) {
      const digit = document.createElement('span')
      digit.className = 'kerf-rlc-digit'
      digit.textContent = String(d)
      wheel.append(digit)
    }
    wrap.append(wheel)
    roller.append(wrap)
    columns.push(wrap)
    wheels.push(wheel)
  }
  host.replaceChildren(roller)

  const start = ks.map((k) => Math.floor(first / 10 ** k))
  let pos = start.slice()
  let vel = ks.map(() => 0)
  let target = start.slice()
  let current = first
  let raf = 0
  const paint = () =>
    wheels.forEach((wheel, i) => {
      for (let d = 0; d < 10; d++) {
        const o = offset(d, pos[i]!)
        const node = wheel.children[d + 1] as HTMLElement
        node.style.setProperty('--o', o.toFixed(4))
        node.style.opacity = String(Math.max(0, 1 - Math.abs(o) * 0.9))
      }
    })
  paint()

  return {
    host,
    set(value: number) {
      if (value === current) return
      current = value
      ks.forEach((k, i) => (columns[i]!.dataset.shown = String(shown(value, k))))
      // Odometer: each wheel goes to the whole number above it (always the true way).
      const targets = short
        ? ks.map((k, i) => target[i]! + offset(Math.floor(value / 10 ** k) % 10, target[i]!))
        : ks.map((k) => Math.floor(value / 10 ** k))
      target = targets
      cancelAnimationFrame(raf)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        pos = targets.slice()
        vel = targets.map(() => 0)
        paint()
        return
      }
      let last = performance.now()
      const tick = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000)
        last = now
        let moving = false
        for (let i = 0; i < targets.length; i++) {
          vel[i]! += (-280 * (pos[i]! - targets[i]!) - 26 * vel[i]!) * dt
          pos[i]! += vel[i]! * dt
          if (Math.abs(pos[i]! - targets[i]!) > 0.002 || Math.abs(vel[i]!) > 0.02) moving = true
          else {
            pos[i] = targets[i]!
            vel[i] = 0
          }
        }
        paint()
        if (moving) raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    },
    destroy() {
      cancelAnimationFrame(raf)
      host.replaceChildren()
    },
  }
}

type Roller = ReturnType<typeof createRoller>

/**
 * Drives a stepper already in the page: its markup comes from the wrapper,
 * the value, the odometers, hold to repeat and the demo live here.
 */
export function createSeatStepper(root: HTMLElement, initial: SeatStepperOptions) {
  let options = initial
  let inner = initial.defaultValue
  const sound = createSound()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const num = root.querySelector<HTMLElement>('.kerf-rlc-num')!
  const less = root.querySelector<HTMLElement>('[data-dir="-1"]')!
  const more = root.querySelector<HTMLElement>('[data-dir="1"]')!
  const status = root.querySelector<HTMLElement>('.kerf-rlc-sr')!
  const widest = Math.max(Math.abs(initial.max), Math.abs(initial.min))
  const places = String(widest).length
  const totalPlaces = String(Math.round(widest * initial.price)).length

  const current = () => clamp(options.value ?? inner, options.min, options.max)
  let latest = current()
  let hush = false // true while the idle demo plays: it makes no sound
  let repeat: ReturnType<typeof setTimeout> | undefined
  let tour: ReturnType<typeof setInterval> | undefined
  let stopIdle: (() => void) | undefined
  const tourState = { dir: 1, left: 3 }

  const blip = (b: Blip) => {
    if (options.sound && !hush) sound.play(b)
  }

  // The price line comes and goes with the `price` prop; its odometers follow it.
  const rollers: Record<string, Roller | undefined> = {}
  const ensure = (
    name: string,
    host: HTMLElement | null,
    value: number,
    count: number,
    short = false,
  ) => {
    if (rollers[name]?.host !== host) {
      rollers[name]?.destroy()
      rollers[name] = host ? createRoller(host, value, count, short) : undefined
    }
    rollers[name]?.set(value)
  }

  const render = () => {
    const n = current()
    ensure('num', num, n, places)
    ensure('count', root.querySelector('[data-roll="count"]'), n, places)
    ensure(
      'total',
      root.querySelector('[data-roll="total"]'),
      Math.round(n * options.price),
      totalPlaces,
      true,
    )
    less.setAttribute('aria-disabled', String(n <= options.min))
    more.setAttribute('aria-disabled', String(n >= options.max))
    const text = statusText(options, n)
    if (status.textContent !== text) status.textContent = text
  }

  // At a limit the number refuses: a small shake towards the way you pushed.
  const bump = (dir: 1 | -1) => {
    num.getAnimations().forEach((a) => a.cancel())
    if (reduced.matches) {
      num.animate(
        [{ color: 'var(--destructive)' }, { color: 'var(--destructive)', offset: 0.6 }, {}],
        { duration: 420 },
      )
      return
    }
    const d = 7 * dir
    num.animate(
      [
        { transform: 'translateX(0)' },
        { transform: `translateX(${d}px)`, offset: 0.18 },
        { transform: `translateX(${-d * 0.7}px)`, offset: 0.42 },
        { transform: `translateX(${d * 0.4}px)`, offset: 0.66 },
        { transform: `translateX(${-d * 0.15}px)`, offset: 0.84 },
        { transform: 'translateX(0)' },
      ],
      { duration: 380, easing: 'ease-out' },
    )
  }

  /** One step. Returns false (and shakes) at a limit. */
  const step = (dir: 1 | -1) => {
    const next = latest + dir
    if (next < options.min || next > options.max) {
      blip({ f: 180, to: 120, d: 0.05, g: 0.04 })
      bump(dir)
      return false
    }
    latest = next
    // a dry tick, a semitone up or down per seat
    blip({ f: 2200 * Math.pow(2, (next - options.min) / 12), d: 0.018, g: 0.03, noise: true })
    if (options.value === undefined) {
      inner = next
      render()
    }
    options.onChange?.(next)
    return true
  }

  // Hold to repeat: one step now, then after a pause, faster and faster.
  // (It stops on pointer up, cancel or lost capture; not on blur, because
  // Safari blurs the focused button on mouse down.)
  const stop = () => clearTimeout(repeat)
  const press = (dir: 1 | -1) => (e: PointerEvent) => {
    if (e.button !== 0) return
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    stop()
    if (!step(dir)) return
    let delay = 150
    const go = () => {
      if (!step(dir)) return
      delay = Math.max(55, delay * 0.86)
      repeat = setTimeout(go, delay)
    }
    repeat = setTimeout(go, 420)
  }

  const keys = (dir: 1 | -1) => (e: KeyboardEvent) => {
    if (e.key === ' ') {
      // Space: step on every keydown, including the key's own auto-repeat.
      e.preventDefault()
      step(dir)
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      step(1)
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      step(-1)
    }
  }

  const cleanups: (() => void)[] = []
  for (const [button, dir] of [
    [less, -1],
    [more, 1],
  ] as const) {
    const on = <K extends keyof HTMLElementEventMap>(
      type: K,
      handler: (e: HTMLElementEventMap[K]) => void,
    ) => {
      button.addEventListener(type, handler)
      cleanups.push(() => button.removeEventListener(type, handler))
    }
    on('pointerdown', press(dir))
    on('pointerup', stop)
    on('pointercancel', stop)
    on('lostpointercapture', stop)
    on('keydown', keys(dir))
    // Enter and assistive tech arrive as a click with no pointer (detail 0).
    on('click', (e) => e.detail === 0 && step(dir))
    on('contextmenu', (e) => e.preventDefault())
  }

  // The demo: left alone, it adds a few seats one by one, then takes them away.
  const syncTour = (idle: boolean) => {
    hush = idle
    clearInterval(tour)
    tour = undefined
    if (!idle) return
    tour = setInterval(() => {
      if (tourState.left === 0) {
        // a breath at each end, then the other way
        tourState.dir = -tourState.dir
        tourState.left = 3
        return
      }
      tourState.left--
      inner = clamp(inner + tourState.dir, options.min, options.max)
      latest = current()
      render()
    }, 720)
  }
  const syncAutoplay = () => {
    stopIdle?.()
    stopIdle = undefined
    if (options.autoplay && options.value === undefined) stopIdle = watchIdle(root, syncTour)
  }

  render()
  syncAutoplay()

  return {
    update(next: SeatStepperOptions) {
      const previous = options
      options = next
      if (
        next.autoplay !== previous.autoplay ||
        (next.value === undefined) !== (previous.value === undefined)
      )
        syncAutoplay()
      else if (hush && (next.min !== previous.min || next.max !== previous.max)) syncTour(true)
      latest = current()
      render()
    },
    destroy() {
      stopIdle?.()
      clearInterval(tour)
      stop()
      cleanups.forEach((undo) => undo())
      Object.values(rollers).forEach((roller) => roller?.destroy())
      num.getAnimations().forEach((a) => a.cancel())
      sound.destroy()
    },
  }
}
