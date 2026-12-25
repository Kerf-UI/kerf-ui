// The engine behind both the React and the Svelte component: no framework code.

export type DownloadButtonOptions = {
  /** Resolve = downloaded, reject = failed. Call `report(0…1)` as bytes arrive. Without it the button runs a demo. */
  action?: (report: (progress: number) => void) => Promise<unknown>
  /** The idle label. */
  label: string
  /** What the button says once the file is there. */
  doneLabel: string
  /** The line under the button while idle, e.g. the file name and size. */
  meta: string
  /** Called when the finished button is pressed ("Open file"). */
  onOpen?: () => void
  /** Demo only: which tries fail. */
  fail: 'alternate' | 'never' | 'always'
  /** Demo only: how long the fake download takes, in ms. */
  duration: number
  /** Presses itself while nobody is on it. Meant for the demo. */
  autoplay: boolean
  /** Back to the idle label this many ms after success. 0 keeps "Open file". */
  resetAfter: number
}

export type DownloadButtonPhase = 'idle' | 'loading' | 'finishing' | 'success' | 'error'

/** Labels the wrappers render in the hidden twins. */
export const DOWNLOAD_BUTTON_LABELS = { error: 'Retry', progress: '100%' } as const

/**
 * Runs `tick()` every `every` ms while the block is on screen and nobody is
 * touching it. A pointer or the keyboard stops it at once; it starts again
 * `rest` ms after they leave. Never runs under reduced motion.
 */
function watchIdle(
  el: HTMLElement,
  reduced: MediaQueryList,
  tick: () => void,
  every: number,
  rest: number,
) {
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
    if (seen && !held && !reduced.matches) timer = window.setInterval(tick, every)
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
 * Drives the markup the wrappers render. The phase goes on `data-phase` (the CSS
 * does the shape, the colours and the icons), the width springs to the exact
 * width of the next state, the percentage eases towards what `report()` says and
 * paints the fill. Nothing re-renders in the framework.
 */
export function createDownloadButton(root: HTMLElement, initial: DownloadButtonOptions) {
  let options = initial
  const btn = root.querySelector<HTMLButtonElement>('.kerf-dl-btn')!
  const hint = root.querySelector<HTMLElement>('.kerf-dl-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-dl-sr')!
  const twins = {
    idle: root.querySelector<HTMLElement>('[data-twin="idle"]'),
    loading: root.querySelector<HTMLElement>('[data-twin="loading"]'),
    success: root.querySelector<HTMLElement>('[data-twin="success"]'),
    error: root.querySelector<HTMLElement>('[data-twin="error"]'),
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let textEl = btn.querySelector<HTMLElement>('.kerf-dl-text')!
  let shown = options.label
  let phase: DownloadButtonPhase = 'idle'
  let reason = ''
  let widths: Record<DownloadButtonPhase, number> = {
    idle: 168,
    loading: 120,
    finishing: 56,
    success: 150,
    error: 120,
  }
  let tries = 0
  let run = 0 // a new press invalidates the callbacks of the previous one
  let target = 0
  let eased = 0
  let settled = false
  let raf = 0
  let last = 0
  let shakeFrame = 0
  let timers: number[] = []
  let alive = true
  let stopIdle: (() => void) | undefined

  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }

  // Every state's width, measured from hidden twins (and again once fonts load).
  const measure = () => {
    const w = (el: HTMLElement | null, fallback: number) =>
      el ? Math.ceil(el.offsetWidth) : fallback
    widths = {
      idle: w(twins.idle, 168),
      loading: w(twins.loading, 120),
      finishing: Math.ceil(btn.offsetHeight) || 56,
      success: w(twins.success, 150),
      error: w(twins.error, 120),
    }
    btn.style.width = `${widths[phase]}px`
  }

  const labelFor = (p: DownloadButtonPhase) =>
    p === 'idle'
      ? options.label
      : p === 'loading'
        ? `${Math.floor(eased * 100)}%`
        : p === 'success'
          ? options.doneLabel
          : p === 'error'
            ? DOWNLOAD_BUTTON_LABELS.error
            : ''

  // A new label enters with a small rise; the percentage only changes its digits.
  const syncText = (enter: boolean) => {
    const next = labelFor(phase)
    if (next === shown) return
    shown = next
    if (!enter) {
      textEl.textContent = next
      return
    }
    const el = document.createElement('span')
    el.className = 'kerf-dl-text'
    el.textContent = next
    textEl.replaceWith(el)
    textEl = el
  }

  const setHint = (line: string, isError = false) => {
    const span = document.createElement('span')
    if (isError) span.className = 'kerf-dl-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-dl-dot'
    span.append(dot, line)
    hint.replaceChildren(span)
  }

  const setPhase = (next: DownloadButtonPhase) => {
    phase = next
    root.dataset.phase = next
    btn.dataset.phase = next
    btn.style.width = `${widths[next]}px`
    const busy = next === 'loading' || next === 'finishing'
    if (busy) {
      btn.setAttribute('aria-busy', 'true')
      btn.setAttribute('aria-disabled', 'true')
      btn.setAttribute('aria-label', next === 'loading' ? 'Downloading' : 'Download complete')
    } else {
      btn.removeAttribute('aria-busy')
      btn.removeAttribute('aria-disabled')
      btn.removeAttribute('aria-label')
    }
    if (next === 'loading' || next === 'error') btn.style.setProperty('--p', '0')
    syncText(true)

    setHint(
      next === 'loading'
        ? 'Downloading…'
        : next === 'finishing' || next === 'success'
          ? 'Saved to your downloads'
          : next === 'error'
            ? reason
            : options.meta,
      next === 'error',
    )
    status.textContent =
      next === 'loading'
        ? 'Downloading…'
        : next === 'success'
          ? 'Download complete'
          : next === 'error'
            ? `Download failed. ${reason}`
            : ''
  }

  const reset = () => {
    run += 1
    cancelAnimationFrame(raf)
    cancelAnimationFrame(shakeFrame)
    clearTimers()
    btn.style.translate = ''
    target = eased = 0
    settled = false
    reason = ''
    setPhase('idle')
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

  const fail = (why?: string) => {
    if (!alive) return
    cancelAnimationFrame(raf)
    reason = why || "Couldn't finish the download. Nothing was saved."
    setPhase('error')
    shake()
  }

  // The shrink to a circle, the check, then the pill opens to its final label.
  const finish = () => {
    if (!alive) return
    setPhase('finishing')
    const mine = run
    timers.push(
      window.setTimeout(
        () => {
          if (run !== mine) return
          setPhase('success')
          if (options.resetAfter > 0) {
            timers.push(window.setTimeout(() => run === mine && reset(), options.resetAfter))
          }
        },
        reduced.matches ? 0 : 900,
      ),
    )
  }

  // The percentage eases towards what the action reported; the fill follows it.
  const frame = (now: number) => {
    const dt = Math.min(64, now - last)
    last = now
    eased = reduced.matches ? target : eased + (target - eased) * (1 - Math.exp(-dt / 120))
    if (target - eased < 0.002) eased = target
    btn.style.setProperty('--p', eased.toFixed(4))
    syncText(false)
    if (settled && eased >= 1) {
      finish()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  // Without an `action`: a believable fake download.
  const demo = (report: (p: number) => void) =>
    new Promise<void>((resolve, reject) => {
      const breaks =
        options.fail === 'never' ? false : options.fail === 'always' ? true : tries % 2 === 1
      let p = 0
      const t0 = performance.now()
      const step = () => {
        const t = (performance.now() - t0) / options.duration
        p = Math.min(1, Math.max(p, t + 0.05 * Math.sin(t * 12 + tries)))
        if (breaks && p > 0.58) {
          reject(new Error('Connection lost at 58%. Nothing was saved.'))
          return
        }
        report(p)
        if (p >= 1) resolve()
        else timers.push(window.setTimeout(step, 90))
      }
      timers.push(window.setTimeout(step, 240))
    })

  const submit = () => {
    if (phase === 'loading' || phase === 'finishing') return
    if (phase === 'success') {
      options.onOpen?.()
      return
    }
    clearTimers()
    cancelAnimationFrame(shakeFrame)
    btn.style.translate = ''
    reason = ''
    tries += 1
    const mine = ++run
    target = eased = 0
    settled = false
    setPhase('loading')
    last = performance.now()
    raf = requestAnimationFrame(frame)

    const report = (p: number) => {
      if (run !== mine || !Number.isFinite(p)) return
      target = Math.max(target, Math.min(1, p))
    }
    const action = options.action ?? demo
    action(report).then(
      () => {
        if (run !== mine || !alive) return
        target = 1
        settled = true
      },
      (err: unknown) => {
        if (run !== mine) return
        fail(err instanceof Error ? err.message : undefined)
      },
    )
  }

  // A visible press, then the download.
  const pressThenSubmit = () => {
    btn.dataset.press = '1'
    timers.push(
      window.setTimeout(() => {
        delete btn.dataset.press
        submit()
      }, 170),
    )
  }

  const syncIdle = () => {
    if (options.autoplay && !stopIdle) {
      stopIdle = watchIdle(
        root,
        reduced,
        () => {
          if (phase === 'idle' || phase === 'error') pressThenSubmit()
        },
        2800,
        2600,
      )
    } else if (!options.autoplay && stopIdle) {
      stopIdle()
      stopIdle = undefined
    }
  }

  const onClick = () => submit()
  btn.addEventListener('click', onClick)
  measure()
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})
  syncIdle()

  return {
    update(next: DownloadButtonOptions) {
      const previous = options
      options = next
      measure()
      if (phase === 'idle') {
        syncText(true)
        if (previous.meta !== next.meta) setHint(next.meta)
      } else if (phase === 'success') {
        syncText(true)
      }
      syncIdle()
    },
    destroy() {
      alive = false
      run += 1
      cancelAnimationFrame(raf)
      cancelAnimationFrame(shakeFrame)
      clearTimers()
      stopIdle?.()
      stopIdle = undefined
      btn.removeEventListener('click', onClick)
    },
  }
}
