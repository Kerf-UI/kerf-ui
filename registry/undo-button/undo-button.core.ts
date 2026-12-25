// The engine behind both the React and the Svelte component: no framework code.

export type UndoButtonOptions = {
  /** Called when the visitor takes it back. */
  onUndo?: () => void
  /** Called when the countdown runs out. May be async; a rejection springs the button back with the error. */
  onCommit?: () => void | Promise<unknown>
  /** The idle label. */
  label: string
  /** What it says once done: "Deleted · Undo", then a small "Deleted". */
  doneLabel: string
  undoLabel: string
  tone: 'destructive' | 'neutral'
  icon: 'trash' | 'archive'
  /** How long the visitor has to change their mind, in ms. */
  duration: number
  /** A line under the idle button. */
  hint: string
  /** Back to the idle label after this many ms once done. 0 keeps the small "Done" pill. */
  resetAfter: number
  /** Demo only (no callbacks): presses itself while nobody is on it, takes every other one back. */
  autoplay: boolean
  /** Demo only: which commits fail. */
  fail: 'never' | 'alternate' | 'always'
}

type Phase = 'idle' | 'pending' | 'committing' | 'done'

/**
 * Drives the markup the wrappers render: the phase goes on `data-phase` (the CSS
 * does the rest), the pill's width springs to the exact width of its next state,
 * and the countdown, the line under it and the screen-reader message live here.
 */
export function createUndoButton(root: HTMLElement, initial: UndoButtonOptions) {
  let options = initial
  const pill = root.querySelector<HTMLElement>('.kerf-ub-pill')!
  const act = pill.querySelector<HTMLButtonElement>('.kerf-ub-act')!
  const undo = pill.querySelector<HTMLButtonElement>('.kerf-ub-undo')!
  const num = pill.querySelector<HTMLElement>('.kerf-ub-count b')!
  const ring = pill.querySelector<SVGElement>('.kerf-ub-ring')!
  const hint = root.querySelector<HTMLElement>('.kerf-ub-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-ub-sr')!
  const measureBox = root.querySelector<HTMLElement>('.kerf-ub-measure')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let phase: Phase = 'idle'
  let widths: Record<Phase, number> = { idle: 150, pending: 250, committing: 56, done: 120 }
  let reason = ''
  let remaining = 0
  let last = 0
  let raf = 0
  let shakeFrame = 0
  let timers: number[] = []
  let autoTimer = 0
  let alive = true
  let tries = 0
  let autoPresses = 0
  let hovered = false
  let focused = false
  let seen = false
  let held = false
  let wait = 0

  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }
  const paused = () => hovered || focused
  const seconds = () => Math.max(1, Math.ceil(options.duration / 1000))

  // Every state's width, measured on hidden clones (and again once fonts load).
  const measure = () => {
    const w = (state: Phase) => {
      const c = pill.cloneNode(true) as HTMLElement
      c.className = 'kerf-ub-pill kerf-ub-m'
      c.removeAttribute('style')
      c.removeAttribute('data-paused')
      c.removeAttribute('data-last')
      c.removeAttribute('data-press')
      c.dataset.phase = state
      c.querySelector('.kerf-ub-count b')!.textContent = String(seconds())
      measureBox.append(c)
      const width = Math.ceil(c.offsetWidth)
      c.remove()
      return width
    }
    widths = { idle: w('idle'), pending: w('pending'), committing: 56, done: w('done') }
    pill.style.width = `${widths[phase]}px`
  }

  const line = (text: string, why = false) => {
    const span = document.createElement('span')
    if (why) span.className = 'kerf-ub-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-ub-dot'
    span.append(dot, text)
    hint.replaceChildren(span)
  }

  const paint = () => {
    ring.style.strokeDashoffset = String(100 * (1 - Math.max(0, remaining) / options.duration))
    num.textContent = String(Math.max(1, Math.ceil(remaining / 1000)))
    if (remaining < 1000) pill.dataset.last = '1'
    else delete pill.dataset.last
  }

  const syncPause = () => {
    if (phase === 'pending' && paused()) pill.dataset.paused = '1'
    else delete pill.dataset.paused
  }

  const setPhase = (next: Phase) => {
    phase = next
    root.dataset.phase = next
    pill.dataset.phase = next
    pill.style.width = `${widths[next]}px`
    delete pill.dataset.paused
    if (next !== 'idle') delete root.dataset.error
    if (next === 'committing') pill.setAttribute('aria-busy', 'true')
    else pill.removeAttribute('aria-busy')

    if (next === 'idle') {
      if (reason) line(reason, true)
      else if (options.hint) line(options.hint)
      else hint.replaceChildren()
    } else if (next === 'pending') line('Nothing is final until the timer ends')
    else if (next === 'committing') line('Finishing up…')
    else line('This can no longer be undone')

    schedule()
  }

  const say = (text: string) => {
    status.textContent = text
  }

  // A head-shake: x = A·e^(−t/τ)·sin(ωt). Hard at first, dying out.
  const shake = () => {
    if (reduced.matches) return
    cancelAnimationFrame(shakeFrame)
    const t0 = performance.now()
    const step = (now: number) => {
      const t = (now - t0) / 1000
      const x = 10 * Math.exp(-t * 7.5) * Math.sin(t * Math.PI * 2 * 7)
      pill.style.translate = `${x.toFixed(2)}px 0`
      if (t < 0.6) shakeFrame = requestAnimationFrame(step)
      else pill.style.translate = ''
    }
    shakeFrame = requestAnimationFrame(step)
  }

  const startPending = () => {
    if (phase !== 'idle') return
    clearTimers()
    reason = ''
    const hadFocus = pill.contains(document.activeElement)
    hovered = false // a pointer resting where it clicked does not freeze the timer
    focused = false
    remaining = options.duration
    last = performance.now()
    paint()
    setPhase('pending')
    say(`${options.doneLabel}. You can undo this for ${seconds()} seconds.`)
    if (hadFocus) undo.focus({ preventScroll: true })
    cancelAnimationFrame(raf)
    raf = requestAnimationFrame(tick)
  }

  const tick = (now: number) => {
    if (!alive || phase !== 'pending') return
    const dt = Math.min(250, now - last)
    last = now
    if (!paused()) remaining -= dt
    paint()
    if (remaining <= 0) {
      commit()
      return
    }
    raf = requestAnimationFrame(tick)
  }

  const takeBack = () => {
    if (phase !== 'pending') return
    cancelAnimationFrame(raf)
    const hadFocus = pill.contains(document.activeElement)
    focused = false
    setPhase('idle')
    say('Undone.')
    if (hadFocus) act.focus({ preventScroll: true })
    options.onUndo?.()
  }

  const finish = () => {
    setPhase('done')
    say(`${options.doneLabel}.`)
    if (options.resetAfter > 0)
      timers.push(window.setTimeout(() => setPhase('idle'), options.resetAfter))
  }

  const fail = (why?: string) => {
    reason = why || "Couldn't finish. Nothing was changed."
    setPhase('idle')
    root.dataset.error = '1'
    say(`Couldn't finish. ${reason}`)
    shake()
  }

  const commit = () => {
    cancelAnimationFrame(raf)
    tries += 1
    let result: void | Promise<unknown>
    if (options.onCommit) {
      try {
        result = options.onCommit()
      } catch (err) {
        fail(err instanceof Error ? err.message : undefined)
        return
      }
    } else {
      const { fail: mode } = options
      const bad = mode === 'always' || (mode === 'alternate' && tries % 2 === 1)
      result = new Promise((resolve, reject) =>
        window.setTimeout(
          () =>
            bad ? reject(new Error('The server did not answer. It is still here.')) : resolve(null),
          900,
        ),
      )
    }
    if (!result || typeof (result as Promise<unknown>).then !== 'function') {
      finish()
      return
    }
    setPhase('committing')
    ;(result as Promise<unknown>).then(
      () => alive && finish(),
      (err: unknown) => alive && fail(err instanceof Error ? err.message : undefined),
    )
  }

  // A visible press, then the action.
  const pressThen = (fn: () => void) => {
    pill.dataset.press = '1'
    timers.push(
      window.setTimeout(() => {
        delete pill.dataset.press
        fn()
      }, 170),
    )
  }

  // Nobody touching it: it presses itself. Only the demo does; with callbacks the
  // button waits for a hand, so nothing of yours is called on a timer.
  const demo = () => options.autoplay && !options.onCommit && !options.onUndo
  function schedule() {
    clearTimeout(autoTimer)
    if (!alive || !demo() || !seen || held || reduced.matches) return
    if (phase === 'idle') {
      autoTimer = window.setTimeout(() => {
        autoPresses += 1
        pressThen(startPending)
      }, 1800)
    } else if (phase === 'pending' && autoPresses % 2 === 1) {
      autoTimer = window.setTimeout(() => pressThen(takeBack), options.duration * 0.5)
    }
  }

  const take = () => {
    held = true
    clearTimeout(wait)
    clearTimeout(autoTimer)
  }
  const leave = () => {
    clearTimeout(wait)
    wait = window.setTimeout(() => {
      held = false
      schedule()
    }, 2200)
  }
  const io = new IntersectionObserver(([e]) => {
    seen = e?.isIntersecting ?? false
    schedule()
  })
  io.observe(root)

  const onEnter = () => {
    hovered = true
    syncPause()
  }
  const onLeave = () => {
    hovered = false
    syncPause()
  }
  const onFocusIn = (e: FocusEvent) => {
    // only the keyboard pauses: a click leaves focus on the button it pressed
    focused = e.target instanceof Element && e.target.matches(':focus-visible')
    syncPause()
  }
  const onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && pill.contains(e.relatedTarget)) return
    focused = false
    syncPause()
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && phase === 'pending') takeBack()
  }
  const onAct = () => {
    take()
    startPending()
  }
  const onUndoClick = () => {
    take()
    takeBack()
  }

  act.addEventListener('click', onAct)
  undo.addEventListener('click', onUndoClick)
  pill.addEventListener('pointerenter', onEnter)
  pill.addEventListener('pointermove', onEnter)
  pill.addEventListener('pointerleave', onLeave)
  pill.addEventListener('focusin', onFocusIn)
  pill.addEventListener('focusout', onFocusOut)
  pill.addEventListener('keydown', onKey)
  root.addEventListener('pointerenter', take)
  root.addEventListener('pointerdown', take)
  root.addEventListener('focusin', take)
  root.addEventListener('pointerleave', leave)
  root.addEventListener('focusout', leave)
  reduced.addEventListener('change', schedule)

  root.dataset.tone = options.tone
  measure()
  setPhase('idle')
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})

  return {
    update(next: UndoButtonOptions) {
      const previous = options
      options = next
      root.dataset.tone = next.tone
      if (
        next.label !== previous.label ||
        next.doneLabel !== previous.doneLabel ||
        next.undoLabel !== previous.undoLabel ||
        next.icon !== previous.icon ||
        next.duration !== previous.duration
      ) {
        measure()
      }
      if (phase === 'idle' && next.hint !== previous.hint && !reason) setPhase('idle')
      schedule()
    },
    destroy() {
      alive = false
      clearTimers()
      clearTimeout(autoTimer)
      clearTimeout(wait)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(shakeFrame)
      io.disconnect()
      act.removeEventListener('click', onAct)
      undo.removeEventListener('click', onUndoClick)
      pill.removeEventListener('pointerenter', onEnter)
      pill.removeEventListener('pointermove', onEnter)
      pill.removeEventListener('pointerleave', onLeave)
      pill.removeEventListener('focusin', onFocusIn)
      pill.removeEventListener('focusout', onFocusOut)
      pill.removeEventListener('keydown', onKey)
      root.removeEventListener('pointerenter', take)
      root.removeEventListener('pointerdown', take)
      root.removeEventListener('focusin', take)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('focusout', leave)
      reduced.removeEventListener('change', schedule)
    },
  }
}
