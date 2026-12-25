// The engine behind both the React and the Svelte component: no framework code.

export type LikeBurstOptions = {
  /** Likes from everyone else. */
  count: number
  /** Whether you already like it. Only read when the component mounts. */
  defaultLiked: boolean
  /** What the button does, said by screen readers. */
  label: string
  /** Called with true or false on every press. */
  onChange?: (liked: boolean) => void
  /** Likes and unlikes itself, silently, while nobody is on it. */
  autoplay: boolean
  /** A soft pop on like, a quiet tick on unlike. */
  sound: boolean
}

export const HEART =
  'M12 20.2c-.3 0-.6-.1-.8-.3C8.6 17.8 3 13.4 3 8.9 3 6.1 5.1 4 7.7 4c1.8 0 3.3.9 4.3 2.4C13 4.9 14.5 4 16.3 4 18.9 4 21 6.1 21 8.9c0 4.5-5.6 8.9-8.2 11-.2.2-.5.3-.8.3z'

/** What the markup shows before the controller takes over: the first state, as plain values. */
export function firstState(count: number, defaultLiked: boolean, label: string) {
  const n = Math.max(0, Math.floor(count)) + (defaultLiked ? 1 : 0)
  return { liked: defaultLiked, text: n.toLocaleString('en-US'), name: ariaLabel(label, n) }
}

const ariaLabel = (label: string, n: number) => `${label}, ${n.toLocaleString('en-US')} likes`

/* The scraps fan up and out to the left, so none land on the count.
   Angle (deg), distance (px), spin (deg), colour slot, shape, size (px), delay (ms). */
const SCRAPS: [number, number, number, number, number, number, number][] = [
  [-90, 52, 140, 0, 0, 10, 0],
  [-66, 58, -110, 1, 1, 9, 20],
  [-44, 62, 200, 2, 2, 9, 10],
  [-26, 74, -160, 3, 3, 8, 30],
  [-114, 54, 120, 3, 1, 8, 0],
  [-138, 52, -90, 0, 0, 9, 40],
  [-162, 50, 170, 1, 3, 8, 15],
  [180, 48, -130, 2, 2, 9, 25],
  [156, 50, 100, 0, 3, 8, 5],
  [132, 48, -180, 3, 2, 9, 35],
  [110, 44, 150, 1, 1, 7, 10],
  [-80, 46, -70, 2, 0, 7, 45],
]
// One colour, four strengths: the sparks are the heart's own colour.
const PALETTE = [
  'var(--lkb-tone)',
  'color-mix(in srgb, var(--lkb-tone) 55%, #fff)',
  'color-mix(in srgb, var(--lkb-tone) 80%, #000)',
  'color-mix(in srgb, var(--lkb-tone) 30%, #fff)',
]

const SVG = 'http://www.w3.org/2000/svg'

/** A ring and twelve scraps. A fresh node on every like, so the animations replay from the start. */
function buildBurst() {
  const burst = document.createElement('span')
  burst.className = 'kerf-lkb-burst'
  const ring = document.createElement('span')
  ring.className = 'kerf-lkb-ring'
  burst.append(ring)
  for (const [angle, distance, spin, colour, shape, size, delay] of SCRAPS) {
    const rad = (angle * Math.PI) / 180
    const svg = document.createElementNS(SVG, 'svg')
    svg.setAttribute('class', 'kerf-lkb-scrap')
    svg.setAttribute('width', String(size))
    svg.setAttribute('height', String(size))
    svg.setAttribute('viewBox', '0 0 10 10')
    svg.style.setProperty('--x', `${(Math.cos(rad) * distance).toFixed(1)}px`)
    svg.style.setProperty('--y', `${(Math.sin(rad) * distance).toFixed(1)}px`)
    svg.style.setProperty('--r', `${spin}deg`)
    svg.style.setProperty('--delay', `${delay}ms`)
    svg.style.color = PALETTE[colour]!
    // A round spark or a thin streak.
    const mark = document.createElementNS(SVG, shape % 2 === 0 ? 'circle' : 'rect')
    const attrs =
      shape % 2 === 0
        ? { cx: '5', cy: '5', r: '3.2' }
        : { x: '0.5', y: '3.6', width: '9', height: '2.8', rx: '1.4' }
    for (const [name, value] of Object.entries(attrs)) mark.setAttribute(name, value)
    mark.setAttribute('fill', 'currentColor')
    svg.append(mark)
    burst.append(svg)
  }
  return burst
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
  /** Start this many seconds from now. */
  at?: number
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
        const t = a.currentTime + (b.at ?? 0)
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
        /* sound is a nicety; it never breaks the button */
      }
    },
    destroy() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/* ------------------------------------------------------------------- idle
   Idle means: on screen, nobody pointing at it, no keyboard focus inside and
   motion welcome. It comes back 2.5 s after someone leaves. */
function watchIdle(el: HTMLElement, onChange: (idle: boolean) => void) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let seen = false
  let over = false
  let focused = false
  let timer = 0
  const update = () => onChange(seen && !over && !focused && !reduced.matches)
  const later = () => {
    clearTimeout(timer)
    timer = window.setTimeout(update, 2500)
  }
  const io =
    typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => {
          seen = entry!.isIntersecting
          update()
        })
  if (io) io.observe(el)
  else seen = true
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
  const focusOut = () => {
    focused = false
    later()
  }
  el.addEventListener('pointerenter', enter)
  el.addEventListener('pointerleave', exit)
  el.addEventListener('focusin', focusIn)
  el.addEventListener('focusout', focusOut)
  update()
  return () => {
    io?.disconnect()
    clearTimeout(timer)
    el.removeEventListener('pointerenter', enter)
    el.removeEventListener('pointerleave', exit)
    el.removeEventListener('focusin', focusIn)
    el.removeEventListener('focusout', focusOut)
    onChange(false)
  }
}

/* ----------------------------------------------------------------- roller
   An odometer. Each column is a wheel whose position is the whole number
   above it (1,289 → units wheel at 1289, tens at 128…), so every wheel turns
   the right way and always the short way. Each wheel is a damped spring,
   painted straight to the DOM and interruptible. */

/** Where digit d sits relative to a wheel at position p, in rows (-5…5). */
const offset = (d: number, p: number) => ((((d - p) % 10) + 15) % 10) - 5

function createRoller(host: HTMLElement, first: number, places: number) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const ks = Array.from({ length: places }, (_, i) => places - 1 - i) // most significant first
  const shown = (value: number, k: number) => k === 0 || value >= 10 ** k
  const roller = document.createElement('span')
  roller.className = 'kerf-lkb-roller'
  const columns: HTMLElement[] = []
  const wheels: HTMLElement[] = []
  for (const k of ks) {
    const wrap = document.createElement('span')
    wrap.className = 'kerf-lkb-colwrap'
    wrap.dataset.shown = String(shown(first, k))
    const inner = document.createElement('span')
    inner.className = 'kerf-lkb-colin'
    const wheel = document.createElement('span')
    wheel.className = 'kerf-lkb-col'
    const placeholder = document.createElement('span')
    placeholder.className = 'kerf-lkb-ph'
    placeholder.textContent = '0'
    wheel.append(placeholder) // fixes the column's width
    for (let d = 0; d < 10; d++) {
      const digit = document.createElement('span')
      digit.className = 'kerf-lkb-digit'
      digit.textContent = String(d)
      wheel.append(digit)
    }
    inner.append(wheel)
    if (k > 0 && k % 3 === 0) {
      const sep = document.createElement('span')
      sep.className = 'kerf-lkb-sep'
      sep.textContent = ','
      inner.append(sep)
    }
    wrap.append(inner)
    roller.append(wrap)
    columns.push(wrap)
    wheels.push(wheel)
  }
  host.replaceChildren(roller)

  let pos = ks.map((k) => Math.floor(first / 10 ** k))
  let vel = ks.map(() => 0)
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
    set(value: number) {
      if (value === current) return
      current = value
      ks.forEach((k, i) => (columns[i]!.dataset.shown = String(shown(value, k))))
      const targets = ks.map((k) => Math.floor(value / 10 ** k))
      cancelAnimationFrame(raf)
      if (reduced.matches) {
        pos = targets.slice()
        vel = targets.map(() => 0)
        paint()
        return
      }
      let last = performance.now()
      const step = (now: number) => {
        const dt = Math.min(0.032, (now - last) / 1000)
        last = now
        let moving = false
        for (let i = 0; i < targets.length; i++) {
          const x = pos[i]! - targets[i]!
          vel[i]! += (-260 * x - 25 * vel[i]!) * dt
          pos[i]! += vel[i]! * dt
          if (Math.abs(pos[i]! - targets[i]!) > 0.002 || Math.abs(vel[i]!) > 0.02) moving = true
          else {
            pos[i] = targets[i]!
            vel[i] = 0
          }
        }
        paint()
        if (moving) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    },
    destroy() {
      cancelAnimationFrame(raf)
      host.replaceChildren()
    },
  }
}

/**
 * Drives a like button already in the page: its markup comes from the wrapper,
 * the state, the heart, the burst and the count live here.
 */
export function createLikeBurst(root: HTMLElement, initial: LikeBurstOptions) {
  let options = initial
  let liked = initial.defaultLiked
  const places = Math.max(1, String(Math.floor(Math.abs(initial.count)) + 1).length)
  const sound = createSound()
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const icon = root.querySelector<HTMLElement>('.kerf-lkb-icon')!
  const heart = root.querySelector<HTMLElement>('.kerf-lkb-heart')!
  const total = () => Math.max(0, Math.floor(options.count)) + (liked ? 1 : 0)
  const roller = createRoller(root.querySelector<HTMLElement>('.kerf-lkb-count')!, total(), places)
  let burst: HTMLElement | null = null
  let stopIdle: (() => void) | undefined
  let timer = 0

  const refresh = () => {
    root.dataset.liked = String(liked)
    root.setAttribute('aria-pressed', String(liked))
    root.setAttribute('aria-label', ariaLabel(options.label, total()))
    roller.set(total())
  }

  const toggle = (quiet = false) => {
    const next = !liked
    if (quiet) {
      /* autoplay: no sound */
    } else if (options.sound) {
      if (next) {
        sound.play({ f: 520, to: 1040, d: 0.05, g: 0.045 })
        sound.play({ f: 4200, noise: true, d: 0.03, g: 0.015, at: 0.06 })
      } else sound.play({ f: 700, to: 480, d: 0.03, g: 0.025, type: 'triangle' })
    }
    liked = next
    burst?.remove()
    burst = null
    if (next) icon.prepend((burst = buildBurst()))
    refresh()
    if (!quiet) options.onChange?.(next)
    // Squash, stretch, pop, settle on a like; a small dip on an unlike.
    // The Web Animations API replays cleanly on every press, even mid-flight.
    if (reduced.matches) return
    heart.getAnimations().forEach((a) => a.cancel())
    if (next)
      heart.animate(
        [
          { transform: 'scale(1, 1)' },
          { transform: 'scale(1.22, 0.72)', offset: 0.14 },
          { transform: 'scale(0.86, 1.2)', offset: 0.34 },
          { transform: 'scale(1.14, 1.04)', offset: 0.56 },
          { transform: 'scale(0.97, 0.99)', offset: 0.76 },
          { transform: 'scale(1, 1)' },
        ],
        { duration: 620, easing: 'cubic-bezier(.3, .7, .4, 1)' },
      )
    else
      heart.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(0.86)', offset: 0.4 },
          { transform: 'scale(1)' },
        ],
        { duration: 260, easing: 'ease-out' },
      )
  }

  // Autoplay: like, hold, unlike, wait, for ever, while it is idle.
  const syncAutoplay = () => {
    stopIdle?.()
    stopIdle = undefined
    if (!options.autoplay) return
    stopIdle = watchIdle(root, (idle) => {
      clearInterval(timer)
      timer = idle ? window.setInterval(() => toggle(true), 1900) : 0
    })
  }

  const onClick = () => toggle()
  root.addEventListener('click', onClick)
  refresh()
  syncAutoplay()

  return {
    update(next: LikeBurstOptions) {
      const previous = options
      options = next
      if (next.autoplay !== previous.autoplay) syncAutoplay()
      if (next.count !== previous.count || next.label !== previous.label) refresh()
    },
    destroy() {
      stopIdle?.()
      clearInterval(timer)
      root.removeEventListener('click', onClick)
      heart.getAnimations().forEach((a) => a.cancel())
      burst?.remove()
      roller.destroy()
      sound.destroy()
    },
  }
}
