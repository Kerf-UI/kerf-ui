// The engine behind both the React and the Svelte component: no framework code.

export type AsyncButtonOptions = {
  /** Resolve = saved, reject = failed. Without it the button runs a demo request. */
  action?: () => Promise<unknown>
  /** The idle label. */
  label: string
  /** The idle colour. Any CSS colour; the wrapper sets it as `--ab-tone`. */
  tone: string
  /** Demo only: which tries fail. */
  fail: 'alternate' | 'never' | 'always'
  /** Demo only: how long the fake request takes, in ms. */
  duration: number
  /** A click, a rising pair when saved, a low buzz on error. */
  sound: boolean
}

export type AsyncButtonPhase = 'idle' | 'loading' | 'success' | 'error'

/** What the button says once it has settled. */
export const ASYNC_BUTTON_LABELS = { success: 'Saved', error: 'Retry' } as const

type Note = { f: number; d?: number; g?: number; at?: number; type?: OscillatorType }

/**
 * A tiny synthesized sound. The AudioContext is made on first use, never before
 * the page has had a click or a key, and the sound stays off while the page
 * sets `<html data-kerf-mute="1">`. Each note is at most 60 ms, peak gain 0.06.
 */
function createSound() {
  let ctx: AudioContext | null = null
  return {
    play(notes: Note[]) {
      if (document.documentElement.dataset.kerfMute === '1') return
      const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
        .userActivation
      if (activation && !activation.hasBeenActive) return
      try {
        if (!ctx) {
          const AC =
            window.AudioContext ??
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
          if (!AC) return
          ctx = new AC()
        }
        if (ctx.state === 'suspended') void ctx.resume()
        const t0 = ctx.currentTime + 0.01
        for (const n of notes) {
          const at = t0 + (n.at ?? 0)
          const d = Math.min(0.06, n.d ?? 0.04)
          const o = ctx.createOscillator()
          const g = ctx.createGain()
          o.type = n.type ?? 'sine'
          o.frequency.setValueAtTime(n.f, at)
          g.gain.setValueAtTime(0.0001, at)
          g.gain.exponentialRampToValueAtTime(Math.min(0.06, n.g ?? 0.04), at + 0.005)
          g.gain.exponentialRampToValueAtTime(0.0001, at + d)
          o.connect(g).connect(ctx.destination)
          o.start(at)
          o.stop(at + d + 0.02)
        }
      } catch {
        /* no sound is fine */
      }
    },
    close() {
      void ctx?.close().catch(() => {})
      ctx = null
    },
  }
}

/**
 * Runs `tick(n)` every `every` ms while the block is on screen and nobody is
 * touching it. A pointer or the keyboard stops it at once; it starts again
 * `rest` ms after they leave. Never runs under reduced motion.
 */
function watchIdle(
  el: HTMLElement,
  reduced: MediaQueryList,
  tick: (n: number) => void,
  every: number,
  rest: number,
) {
  let n = 0
  let timer = 0
  let wait = 0
  let seen = false
  let held = false
  const stop = () => {
    clearInterval(timer)
    timer = 0
  }
  const start = () => {
    stop()
    if (seen && !held && !reduced.matches) timer = window.setInterval(() => tick(n++), every)
  }
  const take = () => {
    held = true
    clearTimeout(wait)
    stop()
  }
  const leave = () => {
    clearTimeout(wait)
    wait = window.setTimeout(() => {
      held = false
      start()
    }, rest)
  }
  const io = new IntersectionObserver(([e]) => {
    seen = e?.isIntersecting ?? false
    if (seen) start()
    else stop()
  })
  io.observe(el)
  el.addEventListener('pointerenter', take)
  el.addEventListener('pointerdown', take)
  el.addEventListener('focusin', take)
  el.addEventListener('pointerleave', leave)
  el.addEventListener('focusout', leave)
  reduced.addEventListener('change', start)
  return () => {
    io.disconnect()
    stop()
    clearTimeout(wait)
    el.removeEventListener('pointerenter', take)
    el.removeEventListener('pointerdown', take)
    el.removeEventListener('focusin', take)
    el.removeEventListener('pointerleave', leave)
    el.removeEventListener('focusout', leave)
    reduced.removeEventListener('change', start)
  }
}

/**
 * Drives the markup the wrappers render: the phase goes on `data-phase` (the
 * CSS does the rest), the button's width springs to the exact width of its next
 * label, and the label, the line under it and the screen-reader message are
 * swapped here. Nothing re-renders in the framework.
 */
export function createAsyncButton(root: HTMLElement, initial: AsyncButtonOptions) {
  let options = initial
  const btn = root.querySelector<HTMLButtonElement>('.kerf-ab-btn')!
  const hint = root.querySelector<HTMLElement>('.kerf-ab-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-ab-sr')!
  const twins = {
    idle: root.querySelector<HTMLElement>('[data-twin="idle"]'),
    success: root.querySelector<HTMLElement>('[data-twin="success"]'),
    error: root.querySelector<HTMLElement>('[data-twin="error"]'),
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sound = createSound()

  let textEl = btn.querySelector<HTMLElement>('.kerf-ab-text')!
  let shown = options.label
  let phase: AsyncButtonPhase = 'idle'
  let reason = ''
  let widths: Record<AsyncButtonPhase, number> = {
    idle: 172,
    loading: 56,
    success: 124,
    error: 120,
  }
  let quiet = false // the idle loop never makes a sound
  let tries = 0
  let timers: number[] = []
  let shakeFrame = 0
  let alive = true
  let stopIdle: (() => void) | undefined

  const play = (notes: Note[]) => {
    if (options.sound && !quiet) sound.play(notes)
  }
  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }

  // Every label's width, measured from hidden twins (and again once fonts load).
  const measure = () => {
    const w = (el: HTMLElement | null, fallback: number) =>
      el ? Math.ceil(el.offsetWidth) : fallback
    widths = {
      idle: w(twins.idle, 172),
      loading: 56,
      success: w(twins.success, 124),
      error: w(twins.error, 120),
    }
    btn.style.width = `${widths[phase]}px`
  }

  const syncText = () => {
    const next =
      phase === 'idle' ? options.label : phase === 'loading' ? '' : ASYNC_BUTTON_LABELS[phase]
    if (next === shown) return
    shown = next
    const el = document.createElement('span')
    el.className = 'kerf-ab-text'
    el.textContent = next
    textEl.replaceWith(el)
    textEl = el
  }

  const setPhase = (next: AsyncButtonPhase) => {
    phase = next
    root.dataset.phase = next
    btn.dataset.phase = next
    btn.style.width = `${widths[next]}px`
    if (next === 'loading') {
      btn.setAttribute('aria-busy', 'true')
      btn.setAttribute('aria-label', 'Saving')
    } else {
      btn.removeAttribute('aria-busy')
      btn.removeAttribute('aria-label')
    }
    syncText()

    const line =
      next === 'loading'
        ? 'Saving…'
        : next === 'success'
          ? 'All changes saved'
          : next === 'error'
            ? reason
            : '3 unsaved changes'
    const span = document.createElement('span')
    if (next === 'error') span.className = 'kerf-ab-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-ab-dot'
    span.append(dot, line)
    hint.replaceChildren(span)

    status.textContent =
      next === 'loading'
        ? 'Saving…'
        : next === 'success'
          ? 'Saved'
          : next === 'error'
            ? `Couldn't save. ${reason}`
            : ''
  }

  // A head-shake: x = A·e^(−t/τ)·sin(ωt). Hard at first, dying out.
  const shake = () => {
    if (reduced.matches) return
    cancelAnimationFrame(shakeFrame)
    const t0 = performance.now()
    const step = (now: number) => {
      const t = (now - t0) / 1000
      const x = 10 * Math.exp(-t * 7.5) * Math.sin(t * Math.PI * 2 * 7)
      btn.style.translate = `${x.toFixed(2)}px 0`
      if (t < 0.6) shakeFrame = requestAnimationFrame(step)
      else btn.style.translate = ''
    }
    shakeFrame = requestAnimationFrame(step)
  }

  const submit = () => {
    if (phase === 'loading' || phase === 'success') return
    clearTimers()
    reason = ''
    setPhase('loading')
    play([{ f: 300, d: 0.025, g: 0.04, type: 'triangle' }])
    tries += 1

    const done = (ok: boolean, why?: string) => {
      if (!alive) return
      if (ok) {
        setPhase('success')
        play([
          { f: 880, d: 0.045, g: 0.03 },
          { f: 1318.5, d: 0.055, g: 0.03, at: 0.07 },
        ])
        // Back to the idle label, so the next try can start.
        timers.push(window.setTimeout(() => setPhase('idle'), options.action ? 2400 : 1800))
      } else {
        reason = why || "Couldn't reach the server. Nothing was lost."
        setPhase('error')
        play([
          { f: 196, d: 0.05, g: 0.035, type: 'square' },
          { f: 156, d: 0.06, g: 0.035, type: 'square', at: 0.075 },
        ])
        shake()
      }
    }

    if (options.action) {
      options.action().then(
        () => done(true),
        (err: unknown) => done(false, err instanceof Error ? err.message : undefined),
      )
      return
    }
    const { fail, duration } = options
    const ok = fail === 'never' ? true : fail === 'always' ? false : tries % 2 === 0
    timers.push(window.setTimeout(() => done(ok), duration))
  }

  // A visible press, then the request.
  const pressThenSubmit = (delay: number) => {
    timers.push(
      window.setTimeout(() => {
        btn.dataset.press = '1'
        timers.push(
          window.setTimeout(() => {
            delete btn.dataset.press
            submit()
          }, 170),
        )
      }, delay),
    )
  }

  // Nobody touching it: it presses itself. Only the demo does; with an `action`
  // the button waits for a hand, so nothing of yours is called on a timer.
  const syncIdle = () => {
    const want = !options.action
    if (want && !stopIdle) {
      stopIdle = watchIdle(
        root,
        reduced,
        () => {
          if (phase === 'loading' || phase === 'success') return
          quiet = true
          pressThenSubmit(0)
        },
        2900,
        2600,
      )
    } else if (!want && stopIdle) {
      stopIdle()
      stopIdle = undefined
    }
  }

  const onClick = () => {
    quiet = false
    submit()
  }
  btn.addEventListener('click', onClick)
  measure()
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})
  syncIdle()

  return {
    update(next: AsyncButtonOptions) {
      const previous = options
      options = next
      if (next.label !== previous.label) {
        measure()
        syncText()
      }
      syncIdle()

      // Demo only, a new value is shown at once (silent, nothing of yours is
      // called): a new colour brings the idle button back, a new outcome presses it.
      if (next.action || (previous.tone === next.tone && previous.fail === next.fail)) return
      clearTimers()
      cancelAnimationFrame(shakeFrame)
      btn.style.translate = ''
      reason = ''
      setPhase('idle')
      if (previous.fail === next.fail || reduced.matches) return
      quiet = true
      pressThenSubmit(250)
    },
    destroy() {
      alive = false
      clearTimers()
      cancelAnimationFrame(shakeFrame)
      stopIdle?.()
      stopIdle = undefined
      btn.removeEventListener('click', onClick)
      sound.close()
    },
  }
}
