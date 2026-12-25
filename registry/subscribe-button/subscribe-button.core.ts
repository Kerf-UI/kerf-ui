// The engine behind both the React and the Svelte component: no framework code.

/** The CSS zoom an element is drawn at: boxes measure zoomed, widths are set unzoomed. */
const zoomOf = (el: Element) => (el as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1

export type SubscribeButtonOptions = {
  /** Resolve = subscribed, reject = failed (the error message becomes the hint). Without it the button runs a demo request. */
  action?: (email: string) => Promise<unknown>
  /** The button's label. It becomes the field's placeholder unless `placeholder` is set. */
  label: string
  /** The field's placeholder. Defaults to `label`. */
  placeholder?: string
  /** The line in the green pill. */
  successLabel: string
  /** The line under the button at rest. */
  hint: string
  /** The line under the green pill. */
  successHint: string
  /** The idle colour. Any CSS colour; the wrapper sets it as `--sb-tone`. */
  tone: string
  /** Fold the green pill back into the button after this many ms. 0 keeps it. */
  resetAfter: number
  /** Demo only: how long the fake request takes, in ms. */
  duration: number
}

export type SubscribeButtonPhase = 'idle' | 'open' | 'loading' | 'success' | 'error'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/**
 * Drives the markup the wrappers render. The phase goes on `data-phase` (the CSS
 * does the morph), the pill's width is set here from hidden twins, and the hint
 * and the screen-reader message are swapped here. Nothing re-renders in the framework.
 */
export function createSubscribeButton(root: HTMLElement, initial: SubscribeButtonOptions) {
  let options = initial
  const form = root.querySelector<HTMLFormElement>('.kerf-sub-form')!
  const pill = root.querySelector<HTMLElement>('.kerf-sub-pill')!
  const open = root.querySelector<HTMLButtonElement>('.kerf-sub-open')!
  const input = root.querySelector<HTMLInputElement>('.kerf-sub-input')!
  const go = root.querySelector<HTMLButtonElement>('.kerf-sub-go')!
  const hint = root.querySelector<HTMLElement>('.kerf-sub-hint')!
  const status = root.querySelector<HTMLElement>('.kerf-sub-sr')!
  const twins = {
    idle: root.querySelector<HTMLElement>('[data-twin="idle"]'),
    success: root.querySelector<HTMLElement>('[data-twin="success"]'),
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  let phase: SubscribeButtonPhase = 'idle'
  let invalid = false
  let timers: number[] = []
  let alive = true
  let widths = { idle: 150, success: 220 }
  let openWidth = 320
  let reason = ''
  let shake: Animation | undefined

  const clearTimers = () => {
    timers.forEach(clearTimeout)
    timers = []
  }

  const measure = () => {
    const w = (el: HTMLElement | null, fallback: number) =>
      el ? Math.ceil(el.getBoundingClientRect().width / zoomOf(el)) || fallback : fallback
    widths = { idle: w(twins.idle, 150), success: w(twins.success, 220) }
    openWidth = Math.max(widths.idle, Math.min(340, root.clientWidth || 340))
    pill.style.width = `${width()}px`
  }
  const width = () =>
    phase === 'idle' ? widths.idle : phase === 'success' ? widths.success : openWidth

  const say = (text: string, bad = false) => {
    const span = document.createElement('span')
    if (bad) span.className = 'kerf-sub-why'
    const dot = document.createElement('i')
    dot.className = 'kerf-sub-dot'
    span.append(dot, text)
    hint.replaceChildren(span)
  }

  const idleHint = () => (phase === 'idle' ? options.hint : '')
  const sync = () => {
    pill.dataset.phase = phase
    root.dataset.phase = phase
    if (invalid) {
      pill.dataset.invalid = ''
      root.dataset.invalid = ''
    } else {
      delete pill.dataset.invalid
      delete root.dataset.invalid
    }
    pill.style.width = `${width()}px`
    const fieldOn = phase === 'open' || phase === 'loading' || phase === 'error'
    open.inert = phase !== 'idle'
    input.inert = !fieldOn
    go.inert = !fieldOn
    input.readOnly = phase === 'loading'
    if (phase === 'loading') pill.setAttribute('aria-busy', 'true')
    else pill.removeAttribute('aria-busy')
    open.setAttribute('aria-expanded', String(fieldOn))
  }

  const setPhase = (next: SubscribeButtonPhase, line?: string, bad = false) => {
    phase = next
    invalid = false
    sync()
    say(
      line ??
        (next === 'idle'
          ? idleHint()
          : next === 'open'
            ? 'Press Enter to subscribe'
            : next === 'loading'
              ? 'Subscribing…'
              : next === 'success'
                ? options.successHint
                : reason),
      bad || next === 'error',
    )
  }

  const fold = (focusButton: boolean) => {
    clearTimers()
    setPhase('idle')
    status.textContent = ''
    if (focusButton) open.focus({ preventScroll: true })
  }

  const unfold = () => {
    if (phase !== 'idle') return
    clearTimers()
    setPhase('open')
    input.focus({ preventScroll: true })
  }

  const warn = (text: string) => {
    invalid = true
    sync()
    say(text, true)
    status.textContent = text
    input.focus({ preventScroll: true })
    if (reduced.matches) return
    shake?.cancel()
    shake = pill.animate(
      [0, -9, 8, -6, 4, -2, 0].map((x) => ({ translate: `${x}px 0` })),
      { duration: 460, easing: 'ease-out' },
    )
  }

  const submit = () => {
    if (phase === 'loading' || phase === 'success' || phase === 'idle') return
    const email = input.value.trim()
    if (!email) return warn('Enter your email address.')
    if (!EMAIL.test(email)) return warn("That doesn't look like an email address.")

    clearTimers()
    reason = ''
    setPhase('loading')
    status.textContent = 'Subscribing…'

    const done = (ok: boolean, why?: string) => {
      if (!alive) return
      if (ok) {
        input.value = ''
        setPhase('success')
        status.textContent = options.successLabel
        if (options.resetAfter > 0)
          timers.push(window.setTimeout(() => fold(false), options.resetAfter))
      } else {
        reason = why || "Couldn't subscribe. Try again in a moment."
        setPhase('error')
        status.textContent = reason
        input.focus({ preventScroll: true })
        input.select()
      }
    }

    if (options.action) {
      options.action(email).then(
        () => done(true),
        (err: unknown) => done(false, err instanceof Error ? err.message : undefined),
      )
      return
    }
    timers.push(window.setTimeout(() => done(true), options.duration))
  }

  const onOpen = () => unfold()
  const onSubmit = (e: Event) => {
    e.preventDefault()
    submit()
  }
  const onInput = () => {
    if (invalid || phase === 'error') {
      setPhase('open')
    }
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && (phase === 'open' || phase === 'error')) {
      e.preventDefault()
      fold(true)
    }
  }
  const onFocusOut = (e: FocusEvent) => {
    if (phase !== 'open' && phase !== 'error') return
    const to = e.relatedTarget as Node | null
    if (to && pill.contains(to)) return
    if (!input.value.trim()) fold(false)
  }
  // keep the field focused when the arrow is pressed with a mouse
  const onGoDown = (e: Event) => e.preventDefault()

  open.addEventListener('click', onOpen)
  form.addEventListener('submit', onSubmit)
  input.addEventListener('input', onInput)
  pill.addEventListener('keydown', onKey)
  pill.addEventListener('focusout', onFocusOut)
  go.addEventListener('pointerdown', onGoDown)
  const ro = new ResizeObserver(() => alive && measure())
  ro.observe(root)

  measure()
  setPhase('idle')
  void document.fonts?.ready.then(() => alive && measure()).catch(() => {})

  return {
    update(next: SubscribeButtonOptions) {
      const labelChanged =
        next.label !== options.label || next.successLabel !== options.successLabel
      options = next
      if (labelChanged) measure()
      if (phase === 'idle') say(idleHint())
      else if (phase === 'success') say(options.successHint)
    },
    destroy() {
      alive = false
      clearTimers()
      shake?.cancel()
      ro.disconnect()
      open.removeEventListener('click', onOpen)
      form.removeEventListener('submit', onSubmit)
      input.removeEventListener('input', onInput)
      pill.removeEventListener('keydown', onKey)
      pill.removeEventListener('focusout', onFocusOut)
      go.removeEventListener('pointerdown', onGoDown)
    },
  }
}
