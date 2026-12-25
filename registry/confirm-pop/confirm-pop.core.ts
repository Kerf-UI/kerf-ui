// The engine behind both the React and the Svelte component: no framework code.

export type ConfirmPopOptions = {
  /** The button at rest. */
  label: string
  /** The half that does it. */
  confirmLabel: string
  /** The half that backs out. */
  cancelLabel: string
  /** What it says once done. */
  doneLabel: string
  /** The danger colour. Any CSS colour; the wrapper sets it as `--cfp-tone`. */
  tone: string
  /** Milliseconds before an unanswered question closes itself. */
  timeout: number
  /** Asks and answers itself while idle, silently. */
  autoplay: boolean
  /** A pop when it divides, a click when it closes. */
  sound: boolean
  /** Called when the red half is pressed. */
  onConfirm?: () => void
  /** Called when it closes without confirming. */
  onCancel?: () => void
}

type Phase = 'rest' | 'ask' | 'done'
type Who = 'main' | 'a' | 'b'

const DONE_ICON =
  '<svg viewBox="0 0 20 20" aria-hidden="true"><path class="kerf-cfp-tick" d="M5 10.4 8.6 14 15 6.6" pathLength="1" /></svg>'

/**
 * A tiny synthesized voice, no files. Silent until someone has interacted with
 * the page, and while `<html data-kerf-mute="1">` is set.
 */
function createSound() {
  let ctx: AudioContext | null = null
  return {
    blip(f: number, to: number, ms = 40, gain = 0.035, at = 0) {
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
        const t = ctx.currentTime + 0.004 + at / 1000
        const d = Math.min(60, ms) / 1000
        const env = ctx.createGain()
        env.gain.setValueAtTime(0.0001, t)
        env.gain.exponentialRampToValueAtTime(Math.min(0.06, gain), t + 0.004)
        env.gain.exponentialRampToValueAtTime(0.0001, t + d)
        env.connect(ctx.destination)
        const o = ctx.createOscillator()
        o.type = 'sine'
        o.frequency.setValueAtTime(f, t)
        o.frequency.exponentialRampToValueAtTime(to, t + d)
        o.connect(env)
        o.start(t)
        o.stop(t + d + 0.02)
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
 * Idle means: on screen, nobody pointing at it and no keyboard focus in it.
 * The self-play runs only then.
 */
function watchIdle(el: HTMLElement, reduced: MediaQueryList, set: (idle: boolean) => void) {
  let seen = false
  let over = false
  let focus = false
  let t = 0
  const sync = (delay: number) => {
    clearTimeout(t)
    if (seen && !over && !focus && !reduced.matches) t = window.setTimeout(() => set(true), delay)
    else set(false)
  }
  const io = new IntersectionObserver(
    (entries) => {
      seen = entries.some((e) => e.isIntersecting)
      sync(900)
    },
    { threshold: 0.3 },
  )
  io.observe(el)
  const enter = () => {
    if (over) return
    over = true
    sync(0)
  }
  const leave = () => {
    over = false
    sync(2400)
  }
  const focusIn = (e: FocusEvent) => {
    if (!(e.target instanceof Element) || !e.target.matches(':focus-visible')) return
    focus = true
    sync(0)
  }
  const focusOut = () => {
    focus = false
    sync(2400)
  }
  const motion = () => sync(900)
  el.addEventListener('pointerenter', enter)
  el.addEventListener('pointermove', enter)
  el.addEventListener('pointerdown', enter)
  el.addEventListener('pointerleave', leave)
  el.addEventListener('pointercancel', leave)
  el.addEventListener('focusin', focusIn)
  el.addEventListener('focusout', focusOut)
  reduced.addEventListener('change', motion)
  return () => {
    clearTimeout(t)
    io.disconnect()
    el.removeEventListener('pointerenter', enter)
    el.removeEventListener('pointermove', enter)
    el.removeEventListener('pointerdown', enter)
    el.removeEventListener('pointerleave', leave)
    el.removeEventListener('pointercancel', leave)
    el.removeEventListener('focusin', focusIn)
    el.removeEventListener('focusout', focusOut)
    reduced.removeEventListener('change', motion)
    set(false)
  }
}

/**
 * Drives the markup the wrappers render: the phase goes on `data-phase` and the
 * CSS divides the pill. Owns the question's timeout, the keyboard, the demo
 * reset and the self-play script. Nothing re-renders in the framework.
 */
export function createConfirmPop(root: HTMLElement, initial: ConfirmPopOptions) {
  let options = initial
  const main = root.querySelector<HTMLButtonElement>('.kerf-cfp-main')!
  const keep = root.querySelector<HTMLButtonElement>('.kerf-cfp-keep')!
  const yes = root.querySelector<HTMLButtonElement>('.kerf-cfp-yes')!
  const doneEl = root.querySelector<HTMLElement>('.kerf-cfp-done')!
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const sound = createSound()
  const blip = (...args: Parameters<typeof sound.blip>) => {
    if (options.sound) sound.blip(...args)
  }

  let phase: Phase = 'rest'
  let askTimer = 0
  let resetTimer = 0
  let idle = false
  let script: number[] = []
  let stopWatching: (() => void) | undefined

  const hasFocus = () => root.contains(document.activeElement)
  const setPress = (who: Who | '') => {
    if (who) root.dataset.press = who
    else delete root.dataset.press
  }

  // An unanswered question closes itself (the bar on the red half is the clock).
  const armAsk = () => {
    clearTimeout(askTimer)
    if (phase === 'ask') askTimer = window.setTimeout(() => back(false), options.timeout)
  }

  const setPhase = (next: Phase) => {
    const previous = phase
    phase = next
    root.dataset.phase = next
    main.setAttribute('aria-expanded', String(next === 'ask'))
    main.tabIndex = next === 'rest' ? 0 : -1
    keep.tabIndex = yes.tabIndex = next === 'ask' ? 0 : -1
    if (next === 'done') {
      doneEl.innerHTML = DONE_ICON
      doneEl.append(options.doneLabel)
    } else if (previous === 'done') {
      doneEl.replaceChildren()
    }
    armAsk()
    // Demo reset: after "done", go back to rest so it can be played again.
    clearTimeout(resetTimer)
    if (next === 'done') resetTimer = window.setTimeout(() => setPhase('rest'), 1900)
  }

  const ask = (byUser: boolean) => {
    if (phase !== 'rest') return
    const refocus = byUser && hasFocus()
    setPhase('ask')
    if (byUser) blip(240, 520, 46, 0.04)
    if (refocus) requestAnimationFrame(() => keep.focus({ preventScroll: true }))
  }
  const back = (byUser: boolean) => {
    if (phase !== 'ask') return
    const refocus = hasFocus()
    setPhase('rest')
    if (byUser) {
      blip(520, 300, 30, 0.03)
      options.onCancel?.()
    }
    if (refocus) requestAnimationFrame(() => main.focus({ preventScroll: true }))
  }
  const confirm = (byUser: boolean) => {
    if (phase !== 'ask') return
    setPhase('done')
    if (byUser) {
      blip(440, 220, 50, 0.045)
      blip(180, 90, 60, 0.04, 70)
      options.onConfirm?.()
    }
  }

  // Self-play: while idle it divides, backs out, divides again and deletes, silently.
  const startScript = () => {
    const tap = (who: Who, then: () => void) => {
      setPress(who)
      script.push(
        window.setTimeout(() => {
          setPress('')
          then()
        }, 150),
      )
    }
    const steps: [number, () => void][] = [
      [700, () => tap('main', () => ask(false))],
      [1700, () => tap('a', () => back(false))],
      [1500, () => tap('main', () => ask(false))],
      [1500, () => tap('b', () => confirm(false))],
      [3300, () => undefined],
    ]
    let i = 0
    const next = () => {
      const [wait, step] = steps[i % steps.length]!
      script.push(
        window.setTimeout(() => {
          step()
          i++
          next()
        }, wait),
      )
    }
    next()
  }
  const stopScript = () => {
    script.forEach(clearTimeout)
    script = []
    setPress('')
    setPhase('rest')
  }
  const setIdle = (next: boolean) => {
    if (idle === next) return
    idle = next
    if (idle) startScript()
    else stopScript()
  }

  // Pressing a half squashes it.
  const hold = (el: HTMLElement, who: Who) => {
    const down = () => setPress(who)
    const up = () => setPress('')
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointerleave', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointerleave', up)
      el.removeEventListener('pointercancel', up)
    }
  }
  const unhold = [hold(main, 'main'), hold(keep, 'a'), hold(yes, 'b')]

  const onAsk = () => ask(true)
  const onKeep = () => back(true)
  const onYes = () => confirm(true)
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && phase === 'ask') {
      e.stopPropagation()
      back(true)
    }
  }
  main.addEventListener('click', onAsk)
  keep.addEventListener('click', onKeep)
  yes.addEventListener('click', onYes)
  root.addEventListener('keydown', onKeyDown)

  const syncWatcher = () => {
    if (options.autoplay && !stopWatching) stopWatching = watchIdle(root, reduced, setIdle)
    else if (!options.autoplay && stopWatching) {
      stopWatching()
      stopWatching = undefined
    }
  }
  syncWatcher()

  return {
    update(next: ConfirmPopOptions) {
      const previous = options
      options = next
      if (next.timeout !== previous.timeout) armAsk()
      if (phase === 'done' && next.doneLabel !== previous.doneLabel) {
        doneEl.innerHTML = DONE_ICON
        doneEl.append(next.doneLabel)
      }
      syncWatcher()
    },
    destroy() {
      stopWatching?.()
      stopWatching = undefined
      clearTimeout(askTimer)
      clearTimeout(resetTimer)
      script.forEach(clearTimeout)
      unhold.forEach((off) => off())
      main.removeEventListener('click', onAsk)
      keep.removeEventListener('click', onKeep)
      yes.removeEventListener('click', onYes)
      root.removeEventListener('keydown', onKeyDown)
      sound.close()
    },
  }
}
