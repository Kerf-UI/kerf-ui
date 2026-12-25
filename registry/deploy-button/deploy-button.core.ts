// The engine behind both the React and the Svelte component: no framework code.

export type DeployReport = (step: number) => void

export type DeployButtonOptions = {
  /**
   * Does the work. Call `report(i)` when step `i` (0-based) is finished; resolve when it is all
   * done, reject when it failed. `from` is the step to start at: 0, or the failed step on a retry.
   * Without it the button runs a demo.
   */
  action?: (report: DeployReport, from: number) => Promise<unknown>
  /** What the pill says while each step runs, in order. One segment per step. */
  steps: string[]
  /** The idle label. */
  label: string
  /** The label of the green pill once everything is done. */
  doneLabel: string
  /** The label of the link that opens after it. Needs an `href`. */
  linkLabel: string
  icon: 'rocket' | 'arrow'
  /** A line under the idle button. */
  hint: string
  /** Back to the idle label after this many ms once done. 0 keeps the result. */
  resetAfter: number
  /** Demo only (no `action`): presses itself while nobody is on it. */
  autoplay: boolean
  /** Demo only: the step that fails on the first try. */
  failAt: number | null
  /** Demo only: how long each fake step takes, in ms. */
  stepDuration: number
}

type Phase = 'idle' | 'run' | 'merge' | 'ok' | 'open' | 'fail'

const plain = (step: string) => step.replace(/\s*(…|\.{3})\s*$/, '').trim()
const cap = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/**
 * Drives the markup the wrappers render: the phase goes on `data-phase` (the CSS
 * does the rest), the pill's width springs to the exact width of its next state,
 * and the segments, the label, the line under it and the screen-reader message live here.
 */
export function createDeployButton(root: HTMLElement, initial: DeployButtonOptions) {
  let options = initial
  const pill = root.querySelector<HTMLElement>('.kerf-db-pill')!
  const act = pill.querySelector<HTMLButtonElement>('.kerf-db-act')!
  const retry = pill.querySelector<HTMLButtonElement>('.kerf-db-retry')!
  const link = pill.querySelector<HTMLElement>('.kerf-db-link')
  const hint = root.querySelector<HTMLElement>('.kerf-db-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-db-sr')!
  const measureBox = root.querySelector<HTMLElement>('.kerf-db-measure')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let phase: Phase = 'idle'
  let widths: Record<string, number> = {}
  let done = 0 // steps finished
  let failed = 0
  let reason = ''
  let token = 0
  let t0 = 0
  let took = 0
  let timers: number[] = []
  let autoTimer = 0
  let alive = true
  let demoFailed = false
  let hovered = false
  let focused = false
  let seen = false
  let held = false
  let wait = 0

  const steps = () => (options.steps.length ? options.steps : ['Working…'])
  const key = (p: Phase, i: number) => (p === 'run' || p === 'fail' ? `${p}:${i}` : p)
  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }
  const sleep = (ms: number) =>
    new Promise<void>((resolve) => timers.push(window.setTimeout(resolve, ms)))

  // Puts `el` (the pill, or a hidden clone of it) in a state: the phase, the segments, the labels.
  const fill = (el: HTMLElement, p: Phase, i: number, finished: number, animate: boolean) => {
    const list = steps()
    el.dataset.phase = p
    el.querySelectorAll<HTMLElement>('.kerf-db-seg').forEach((seg, n) => {
      const s =
        p === 'merge' || p === 'ok' || p === 'open'
          ? 'done'
          : p === 'fail'
            ? n < i
              ? 'done'
              : n === i
                ? 'bad'
                : 'todo'
            : p === 'run'
              ? n < finished
                ? 'done'
                : n === finished
                  ? 'active'
                  : 'todo'
              : 'todo'
      if (seg.dataset.s !== s) seg.dataset.s = s
    })
    const box = el.querySelector<HTMLElement>('.kerf-db-stepbox')
    if (box && p === 'run') {
      const text = list[Math.min(i, list.length - 1)]!
      if (box.dataset.text !== text || !animate) {
        box.dataset.text = text
        const span = document.createElement('span')
        span.className = 'kerf-db-text'
        span.textContent = text
        box.replaceChildren(span)
      }
    }
    const rl = el.querySelector<HTMLElement>('.kerf-db-rl')
    if (rl && p === 'fail') {
      const text = `Retry from ${plain(list[Math.min(i, list.length - 1)]!).toLowerCase()}`
      if (rl.textContent !== text) rl.textContent = text
    }
  }

  // Every state's width, measured on hidden clones (and again once fonts load).
  const measure = () => {
    const n = steps().length
    const w = (p: Phase, i: number, finished = i) => {
      const c = pill.cloneNode(true) as HTMLElement
      c.className = 'kerf-db-pill kerf-db-m'
      c.removeAttribute('style')
      c.removeAttribute('data-press')
      fill(c, p, i, finished, false)
      measureBox.append(c)
      const width = Math.ceil(c.offsetWidth)
      c.remove()
      return width
    }
    const next: Record<string, number> = { idle: w('idle', 0), ok: w('ok', 0), open: w('open', 0) }
    for (let i = 0; i < n; i++) {
      next[key('run', i)] = w('run', i)
      next[key('fail', i)] = w('fail', i)
    }
    next.merge = next[key('run', n - 1)]!
    widths = next
    pill.style.width = `${widths[key(phase, phase === 'fail' ? failed : Math.min(done, n - 1))] ?? ''}px`
  }

  const line = (text: string, kind?: 'why') => {
    if (!text) {
      hint.replaceChildren()
      return
    }
    const span = document.createElement('span')
    if (kind) span.className = 'kerf-db-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-db-dot'
    span.append(dot, text)
    hint.replaceChildren(span)
  }

  const say = (text: string) => {
    status.textContent = text
  }

  const go = (next: Phase, i = 0) => {
    const n = steps().length
    phase = next
    root.dataset.phase = next
    const shown = next === 'fail' ? failed : Math.min(i, n - 1)
    fill(pill, next, next === 'fail' ? failed : shown, next === 'run' ? i : done, true)
    pill.style.width = `${widths[key(next, shown)] ?? ''}px`
    if (next === 'run') pill.setAttribute('aria-busy', 'true')
    else pill.removeAttribute('aria-busy')

    if (next === 'idle') line(options.hint)
    else if (next === 'run') line(`Step ${Math.min(i + 1, n)} of ${n}`)
    else if (next === 'fail') line(reason, 'why')
    else line(`Finished in ${(took / 1000).toFixed(1)} s`)
    schedule()
  }

  const demoAction = async (report: DeployReport, from: number) => {
    for (let i = from; i < steps().length; i++) {
      await sleep(options.stepDuration * (0.8 + ((i * 7) % 5) * 0.1))
      if (options.failAt === i && !demoFailed) {
        demoFailed = true
        throw new Error('Exit code 1. Nothing went live.')
      }
      report(i)
    }
  }

  const fail = (at: number, message?: string) => {
    failed = Math.min(at, steps().length - 1)
    const name = plain(steps()[failed]!)
    reason = `${cap(name)} failed. ${message || 'Nothing went live.'}`
    go('fail', failed)
    say(reason)
    if (document.activeElement === pill) retry.focus({ preventScroll: true })
  }

  const finishLater = () => {
    if (options.resetAfter <= 0) return
    timers.push(
      window.setTimeout(function again() {
        if (hovered || focused) {
          timers.push(window.setTimeout(again, 1500))
          return
        }
        done = 0
        demoFailed = false
        reason = ''
        go('idle')
      }, options.resetAfter),
    )
  }

  const start = async (from: number) => {
    if (phase !== 'idle' && phase !== 'fail') return
    const my = ++token
    clearTimers()
    reason = ''
    const hadFocus = pill.contains(document.activeElement)
    t0 = performance.now()
    done = from
    go('run', from)
    say(steps()[Math.min(from, steps().length - 1)]!)
    if (hadFocus) pill.focus({ preventScroll: true })

    const n = steps().length
    const report: DeployReport = (i) => {
      if (my !== token || phase !== 'run') return
      const d = Math.min(n, Math.max(done, Math.floor(i) + 1))
      if (d === done) return
      done = d
      go('run', done)
      if (done < n) say(steps()[done]!)
    }
    try {
      await Promise.resolve((options.action ?? demoAction)(report, from))
    } catch (err) {
      if (my === token && alive) fail(done, err instanceof Error ? err.message : undefined)
      return
    }
    if (my !== token || !alive) return
    // Resolved without reporting every step: the rest fills in quickly.
    while (done < n) {
      await sleep(220)
      if (my !== token || !alive) return
      done += 1
      go('run', done)
    }
    took = performance.now() - t0
    await sleep(520)
    if (my !== token || !alive) return
    go('merge')
    await sleep(reduced.matches ? 0 : 480)
    if (my !== token || !alive) return
    go('ok')
    say(`${options.doneLabel}. Deployed.`)
    if (link) {
      await sleep(reduced.matches ? 0 : 1100)
      if (my !== token || !alive) return
      go('open')
    }
    finishLater()
  }

  // A visible press, then the work.
  const pressThen = (fn: () => void) => {
    pill.dataset.press = '1'
    timers.push(
      window.setTimeout(() => {
        delete pill.dataset.press
        fn()
      }, 170),
    )
  }

  // Nobody touching it: it presses itself. Only the demo does; with an `action` the
  // button waits for a hand, so nothing of yours is called on a timer.
  const demo = () => options.autoplay && !options.action
  function schedule() {
    clearTimeout(autoTimer)
    if (!alive || !demo() || !seen || held || reduced.matches) return
    if (phase === 'idle') autoTimer = window.setTimeout(() => pressThen(() => void start(0)), 1700)
    else if (phase === 'fail')
      autoTimer = window.setTimeout(() => pressThen(() => void start(failed)), 2000)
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

  const onAct = () => {
    take()
    void start(0)
  }
  const onRetry = () => {
    take()
    void start(failed)
  }
  const onEnter = () => (hovered = true)
  const onLeave = () => (hovered = false)
  const onFocusIn = () => (focused = true)
  const onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && pill.contains(e.relatedTarget)) return
    focused = false
  }

  act.addEventListener('click', onAct)
  retry.addEventListener('click', onRetry)
  pill.addEventListener('pointerenter', onEnter)
  pill.addEventListener('pointerleave', onLeave)
  pill.addEventListener('focusin', onFocusIn)
  pill.addEventListener('focusout', onFocusOut)
  root.addEventListener('pointerenter', take)
  root.addEventListener('pointerdown', take)
  root.addEventListener('focusin', take)
  root.addEventListener('pointerleave', leave)
  root.addEventListener('focusout', leave)
  reduced.addEventListener('change', schedule)

  measure()
  go('idle')
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})

  return {
    update(next: DeployButtonOptions) {
      const previous = options
      options = next
      if (
        next.label !== previous.label ||
        next.doneLabel !== previous.doneLabel ||
        next.linkLabel !== previous.linkLabel ||
        next.icon !== previous.icon ||
        next.steps.join('|') !== previous.steps.join('|')
      ) {
        measure()
        if (phase === 'idle' || phase === 'run') go(phase, done)
      }
      if (phase === 'idle' && next.hint !== previous.hint) line(next.hint)
      schedule()
    },
    destroy() {
      alive = false
      token += 1
      clearTimers()
      clearTimeout(autoTimer)
      clearTimeout(wait)
      io.disconnect()
      act.removeEventListener('click', onAct)
      retry.removeEventListener('click', onRetry)
      pill.removeEventListener('pointerenter', onEnter)
      pill.removeEventListener('pointerleave', onLeave)
      pill.removeEventListener('focusin', onFocusIn)
      pill.removeEventListener('focusout', onFocusOut)
      root.removeEventListener('pointerenter', take)
      root.removeEventListener('pointerdown', take)
      root.removeEventListener('focusin', take)
      root.removeEventListener('pointerleave', leave)
      root.removeEventListener('focusout', leave)
      reduced.removeEventListener('change', schedule)
    },
  }
}
