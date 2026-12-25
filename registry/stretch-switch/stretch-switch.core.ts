// The engine behind both the React and the Svelte component: no framework code.

export type StretchSwitchOptions = {
  /** Controlled value. Leave it out for an uncontrolled switch. */
  checked?: boolean
  /** Starting value when uncontrolled. Only read when the component mounts. */
  defaultChecked: boolean
  /** Called with the new value. */
  onChange?: (checked: boolean) => void
  /** Flips itself, silently, while nobody touches it. Never when `checked` is set. */
  autoplay: boolean
  /** A click on the flip and a soft knock when the drop hits the end. */
  sound: boolean
}

// Travel of the knob, as a fraction of its own diameter (set in the CSS too).
const TRAVEL = 0.9

/** The knob's resting style for a state: the markup starts from it. */
export function restingStyle(on: boolean) {
  const edge = on ? 1 : 0
  return { track: { '--p': edge }, knob: { '--l': edge, '--r': edge, '--sy': 1 } }
}

/* ------------------------------------------------------------------ sound
   A tiny synthesized click, made in the browser: no audio files. Silent when
   the page sets <html data-kerf-mute="1">, and until the visitor has
   interacted with the page. The AudioContext is created on the first sound. */
type Blip = {
  /** Start frequency in Hz. */
  f: number
  /** Glide to this frequency over the sound. */
  to?: number
  /** Length in seconds, 0.06 at most. */
  d?: number
  /** Peak gain, 0.06 at most. */
  g?: number
  type?: OscillatorType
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
        const osc = a.createOscillator()
        osc.type = b.type ?? 'sine'
        osc.frequency.setValueAtTime(b.f, t)
        if (b.to) osc.frequency.exponentialRampToValueAtTime(b.to, t + d)
        osc.connect(amp)
        osc.start(t)
        osc.stop(t + d + 0.01)
      } catch {
        /* sound is a nicety; it never breaks the switch */
      }
    },
    destroy() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/**
 * Drives a switch already in the page: its markup comes from the wrapper, the
 * state, the two edge springs and the self-play live here.
 *
 * Each edge of the knob is its own spring, so flicking it back mid-travel just
 * turns the drop around; nothing jumps.
 */
export function createStretchSwitch(root: HTMLElement, initial: StretchSwitchOptions) {
  let options = initial
  let inner = initial.defaultChecked
  const sound = createSound()
  const track = root.querySelector<HTMLElement>('.kerf-lqt-track')!
  const knob = root.querySelector<HTMLElement>('.kerf-lqt-knob')!
  const isOn = () => options.checked ?? inner
  let shown = isOn()
  let quiet = false // true while it plays itself: no sound, no onChange
  let armed = false // a knock only after a real flip, never on mount
  let raf = 0
  let timer = 0
  let stopAuto: (() => void) | undefined
  // The two edges of the knob, 0 (left) … 1 (right), each a spring.
  const s = { l: shown ? 1 : 0, r: shown ? 1 : 0, vl: 0, vr: 0 }

  const blip = (b: Blip) => {
    if (options.sound && !quiet) sound.play(b)
  }

  const paint = () => {
    const w = 1 + (s.r - s.l) * TRAVEL // width in knob diameters
    knob.style.setProperty('--l', s.l.toFixed(4))
    knob.style.setProperty('--r', s.r.toFixed(4))
    // Keep the area roughly constant: longer means thinner, squashed means taller.
    knob.style.setProperty('--sy', Math.min(1.14, Math.max(0.8, 1 / Math.sqrt(w))).toFixed(4))
    // The colour follows the drop: the track fills as the knob's middle crosses it.
    track.style.setProperty('--p', Math.min(1, Math.max(0, (s.l + s.r) / 2)).toFixed(4))
  }

  const run = () => {
    const on = shown
    const target = on ? 1 : 0
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // The edge in front is stiff and springy; the one behind is softer, so it lags.
    const lead = { k: 560, c: 27 }
    const tail = { k: 210, c: 16 }
    const calm = { k: 900, c: 60 } // reduced motion: both edges together, no overshoot
    const L = reduced ? calm : on ? tail : lead
    const R = reduced ? calm : on ? lead : tail

    cancelAnimationFrame(raf)
    let last = performance.now()
    const step = (now: number) => {
      const dt = Math.min(0.024, (now - last) / 1000)
      last = now
      s.vl += (-L.k * (s.l - target) - L.c * s.vl) * dt
      s.vr += (-R.k * (s.r - target) - R.c * s.vr) * dt
      s.l += s.vl * dt
      s.r += s.vr * dt
      // The walls: the knob can't leave the track…
      const hit = (s.r > 1 && s.vr > 0.6) || (s.l < 0 && s.vl < -0.6)
      if (s.r > 1) {
        s.r = 1
        s.vr = Math.min(0, s.vr)
      }
      if (s.l < 0) {
        s.l = 0
        s.vl = Math.max(0, s.vl)
      }
      if (hit && armed) {
        armed = false
        blip({ f: 240, to: 150, d: 0.045, g: 0.04 })
      }
      // …and can squash to about three quarters of its width, no further.
      const squash = 0.26 / TRAVEL
      if (s.l > s.r + squash) s.l = s.r + squash
      if (s.r < s.l - squash) s.r = s.l - squash
      paint()
      const busy =
        Math.abs(s.l - target) + Math.abs(s.r - target) > 0.0008 ||
        Math.abs(s.vl) + Math.abs(s.vr) > 0.004
      if (busy) raf = requestAnimationFrame(step)
      else {
        s.l = s.r = target
        s.vl = s.vr = 0
        paint()
      }
    }
    raf = requestAnimationFrame(step)
  }

  /** Shows the current state, and sends the knob towards it when it changed. */
  const sync = () => {
    const on = isOn()
    if (on === shown) return
    shown = on
    root.dataset.on = String(on)
    track.setAttribute('aria-checked', String(on))
    run()
  }

  const flip = () => {
    const next = !isOn()
    if (options.checked === undefined) {
      inner = next
      sync()
    }
    if (!quiet) options.onChange?.(next)
    armed = true
    blip({ f: 1900, to: 1200, d: 0.026, g: 0.03, type: 'triangle' })
  }

  /* ── Self-play ───────────────────────────────────────────────────────
     While nobody touches it, it flips itself every couple of seconds. It
     stops the moment a pointer or focus arrives and starts again after you
     leave. */
  const syncAutoplay = () => {
    stopAuto?.()
    stopAuto = undefined
    if (!options.autoplay || options.checked !== undefined) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let n = 0
    let hands = false
    let seen = false
    const beat = () => {
      window.clearTimeout(timer)
      if (hands || !seen) return
      timer = window.setTimeout(
        () => {
          quiet = true
          inner = !inner
          sync()
          beat()
        },
        n++ % 2 ? 1500 : 2100,
      )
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
      timer = window.setTimeout(beat, 2200)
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

  root.dataset.on = String(shown)
  track.setAttribute('aria-checked', String(shown))
  track.addEventListener('click', flip)
  paint()
  syncAutoplay()

  return {
    update(next: StretchSwitchOptions) {
      const previous = options
      options = next
      if (
        next.autoplay !== previous.autoplay ||
        (next.checked === undefined) !== (previous.checked === undefined)
      )
        syncAutoplay()
      sync()
    },
    destroy() {
      stopAuto?.()
      cancelAnimationFrame(raf)
      track.removeEventListener('click', flip)
      sound.destroy()
    },
  }
}
