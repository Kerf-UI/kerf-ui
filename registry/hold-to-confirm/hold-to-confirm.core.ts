// The engine behind both the React and the Svelte component: no framework code.

export type HoldToConfirmOptions = {
  /** What the button does. */
  label: string
  /** What it says once confirmed. */
  done: string
  /** The fill colour. Any CSS colour; the wrapper sets it as `--htc-tone`. */
  tone: string
  /** How long to hold, in milliseconds. */
  duration: number
  /** Called once, when the hold completes. */
  onConfirm?: () => void
  /** A soft detent tick every quarter and a click when it lands. */
  sound: boolean
  /** Holds itself, silently, while nobody is on it. It never calls `onConfirm`. */
  autoplay: boolean
}

type State = 'idle' | 'holding' | 'done'

type Blip = {
  /** Start frequency, Hz (for noise: the band's centre). */
  f: number
  /** Glide to this frequency over the sound. */
  to?: number
  /** Length in seconds, at most 0.06. */
  d?: number
  /** Peak gain, capped at 0.06. */
  g?: number
  type?: OscillatorType
  /** A filtered noise burst instead of a tone (clicks, taps). */
  noise?: boolean
  /** Start this many seconds from now. */
  at?: number
}

/**
 * A tiny synthesized click: no audio files, nothing to load. Silent while the
 * page sets `<html data-kerf-mute="1">` and until the visitor has interacted
 * with the page. The AudioContext is created on the first sound.
 */
function createSound() {
  let ctx: AudioContext | null = null
  return {
    play(b: Blip) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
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
          const buf = a.createBuffer(1, Math.ceil(a.sampleRate * d), a.sampleRate)
          const ch = buf.getChannelData(0)
          for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
          const n = a.createBufferSource()
          n.buffer = buf
          const bp = a.createBiquadFilter()
          bp.type = 'bandpass'
          bp.frequency.value = b.f
          bp.Q.value = 1.4
          n.connect(bp).connect(amp)
          src = n
        } else {
          const o = a.createOscillator()
          o.type = b.type ?? 'sine'
          o.frequency.setValueAtTime(b.f, t)
          if (b.to) o.frequency.exponentialRampToValueAtTime(b.to, t + d)
          o.connect(amp)
          src = o
        }
        src.start(t)
        src.stop(t + d + 0.01)
      } catch {
        /* sound is a nicety; never let it break the button */
      }
    },
    close() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/**
 * Idle means: on screen, nobody pointing at it, no keyboard focus on it, and
 * motion is welcome. It comes back 2.5 s after someone leaves.
 */
function watchIdle(el: HTMLElement, reduced: MediaQueryList, set: (idle: boolean) => void) {
  let seen = false
  let over = false
  let focused = false
  let t = 0
  const update = () => set(seen && !over && !focused && !reduced.matches)
  const later = () => {
    clearTimeout(t)
    t = window.setTimeout(update, 2500)
  }
  const io = new IntersectionObserver(([e]) => {
    seen = e?.isIntersecting ?? false
    update()
  })
  io.observe(el)
  const enter = () => {
    over = true
    clearTimeout(t)
    update()
  }
  const exit = () => {
    over = false
    later()
  }
  const focusIn = () => {
    focused = true
    clearTimeout(t)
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
    clearTimeout(t)
    el.removeEventListener('pointerenter', enter)
    el.removeEventListener('pointerdown', enter)
    el.removeEventListener('pointerleave', exit)
    el.removeEventListener('focusin', focusIn)
    el.removeEventListener('focusout', focusOut)
    reduced.removeEventListener('change', update)
    set(false)
  }
}

/**
 * Drives the button: pointer and keyboard hold it, a rAF loop fills `--htc-p`
 * from 0 to 1 (and drains it twice as fast), `data-state` tells the CSS which
 * label to show. Nothing re-renders in the framework.
 */
export function createHoldToConfirm(root: HTMLElement, initial: HoldToConfirmOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sound = createSound()
  const blip = (b: Blip) => {
    if (options.sound) sound.play(b)
  }

  let state: State = 'idle'
  let alive = true
  let idle = false
  // True while the button is holding itself (the idle demo): no sound, no onConfirm.
  let auto = false
  let detent = 0
  let progress = 0 // 0 → 1 while holding, painted through a CSS variable
  let frame = 0
  let resetTimer = 0
  let planTimer = 0
  let stopWatching: (() => void) | undefined

  const paint = () => root.style.setProperty('--htc-p', String(progress))
  const name = () =>
    state === 'done' ? options.done : `${options.label}. Press and hold to confirm.`

  const run = (direction: 1 | -1) => {
    cancelAnimationFrame(frame)
    let last = performance.now()
    const step = (now: number) => {
      // Draining is twice as fast as filling: letting go should feel instant.
      const quiet = auto
      const dt = (now - last) / (direction === 1 ? options.duration : options.duration / 2)
      last = now
      progress = Math.min(1, Math.max(0, progress + dt * direction))
      paint()
      // A detent every quarter while filling, rising in pitch, like a dial.
      const q = Math.floor(progress * 4)
      if (direction === 1 && q > detent && q < 4 && !quiet) {
        blip({ f: 520 + q * 140, d: 0.03, g: 0.03, type: 'triangle' })
      }
      detent = direction === 1 ? Math.max(detent, q) : Math.min(detent, q)
      if (direction === 1 && progress >= 1) {
        setState('done')
        if (quiet) return
        blip({ f: 2400, noise: true, d: 0.02, g: 0.05 })
        blip({ f: 1180, to: 1560, d: 0.06, g: 0.04, at: 0.012 })
        options.onConfirm?.()
        return
      }
      if (direction === -1 && progress <= 0) return
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
  }

  // Idle: after a pause the button holds itself and the fill pours in.
  const plan = () => {
    clearTimeout(planTimer)
    if (!idle || state !== 'idle') return
    planTimer = window.setTimeout(() => {
      auto = true
      setState('holding')
      run(1)
    }, 1500)
  }

  function setState(next: State) {
    state = next
    root.dataset.state = next
    root.setAttribute('aria-label', name())
    // Confirmed: wait a moment, then reset so it can be played again.
    clearTimeout(resetTimer)
    if (next === 'done') {
      resetTimer = window.setTimeout(() => {
        setState('idle')
        run(-1)
      }, 1800)
    }
    plan()
  }

  const setIdle = (next: boolean) => {
    if (!alive || idle === next) return
    idle = next
    if (idle) {
      plan()
      return
    }
    clearTimeout(planTimer)
    // The pointer arriving (or focus) drains the demo at once.
    if (auto) {
      auto = false
      setState('idle')
      run(-1)
    }
  }

  const press = () => {
    // A real press takes the demo over from wherever its fill has got to.
    const wasAuto = auto
    auto = false
    if (state === 'done') {
      if (!wasAuto) return
      progress = 0
      detent = 0
      paint()
    }
    blip({ f: 3200, noise: true, d: 0.018, g: 0.04 })
    setState('holding')
    run(1)
  }
  const release = () => {
    if (state !== 'holding') return
    setState('idle')
    run(-1)
  }

  const onPointerDown = (e: PointerEvent) => {
    root.setPointerCapture(e.pointerId)
    press()
  }
  const onKeyDown = (e: KeyboardEvent) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault()
      press()
    }
  }
  const onKeyUp = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Enter') release()
  }
  const onContextMenu = (e: Event) => e.preventDefault()

  root.addEventListener('pointerdown', onPointerDown)
  root.addEventListener('pointerup', release)
  root.addEventListener('pointercancel', release)
  root.addEventListener('keydown', onKeyDown)
  root.addEventListener('keyup', onKeyUp)
  root.addEventListener('blur', release)
  root.addEventListener('contextmenu', onContextMenu)

  const syncWatcher = () => {
    if (options.autoplay && !stopWatching) stopWatching = watchIdle(root, reduced, setIdle)
    else if (!options.autoplay && stopWatching) {
      stopWatching()
      stopWatching = undefined
    }
  }
  syncWatcher()

  return {
    update(next: HoldToConfirmOptions) {
      options = next
      root.setAttribute('aria-label', name())
      syncWatcher()
    },
    destroy() {
      stopWatching?.()
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(resetTimer)
      clearTimeout(planTimer)
      root.removeEventListener('pointerdown', onPointerDown)
      root.removeEventListener('pointerup', release)
      root.removeEventListener('pointercancel', release)
      root.removeEventListener('keydown', onKeyDown)
      root.removeEventListener('keyup', onKeyUp)
      root.removeEventListener('blur', release)
      root.removeEventListener('contextmenu', onContextMenu)
      sound.close()
    },
  }
}
