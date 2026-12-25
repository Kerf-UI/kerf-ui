// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type DiaTextRevealOptions = {
  /** The strings to show, in turn when `repeat` is on. */
  texts: string[]
  /** Duration of one sweep, in seconds. */
  duration: number
  /** Delay before the sweep starts, in seconds. */
  delay: number
  /** Sweep again and move on to the next string after each one. */
  repeat: boolean
  /** Pause between two sweeps when `repeat` is on, in seconds. */
  repeatDelay: number
  /** Wait until the text scrolls into view before the first sweep. */
  startOnView: boolean
  /** Sweep only the first time the text comes into view. */
  once: boolean
  /** Give every string the width of the widest instead of animating the width. */
  fixedWidth: boolean
  /** Called with the index of the string to show. The wrapper renders it. */
  onChange: (index: number) => void
}

type State = 'idle' | 'playing' | 'done'

/** Widths of each string in the element's own font, measured on an invisible clone. */
function measureWidths(root: HTMLElement, texts: string[]) {
  const ghost = root.cloneNode() as HTMLElement
  ghost.removeAttribute('id')
  ghost.setAttribute('aria-hidden', 'true')
  ghost.style.cssText =
    'position:absolute;visibility:hidden;pointer-events:none;width:auto;transition:none;white-space:nowrap'
  root.parentElement!.appendChild(ghost)
  const widths = texts.map((text) => {
    ghost.textContent = text
    return ghost.getBoundingClientRect().width
  })
  ghost.remove()
  return widths
}

/**
 * Wipes the text in with a band of colour and, when `repeat` is on, swaps the
 * string for the next one and wipes again. The wipe itself is a CSS animation:
 * this only starts it, watches for its end and keeps the width in step.
 */
export function createDiaTextReveal(root: HTMLElement, initial: DiaTextRevealOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let index = 0
  let widths: number[] = []
  let started = false
  let visible = !initial.startOnView
  let timer = 0
  let raf = 0

  const multi = () => options.texts.length > 1

  const setState = (next: State) => {
    root.dataset.state = next
  }

  let widest = 0
  const sizeFor = (i: number) => {
    if (!multi() || widths.length === 0) return ''
    return `${options.fixedWidth ? widest : widths[i]}px`
  }

  const applyTiming = () => {
    root.style.setProperty('--kerf-dia-duration', `${options.duration}s`)
    root.style.setProperty('--kerf-dia-delay', `${options.delay}s`)
  }

  const measure = () => {
    widths = multi() ? measureWidths(root, options.texts) : []
    widest = widths.length ? Math.max(...widths) : 0
    root.style.width = sizeFor(index)
  }

  const play = () => {
    clearTimeout(timer)
    root.removeAttribute('data-state')
    void root.offsetWidth // restarts the animation when it is already running
    setState('playing')
  }

  const next = () => {
    if (!options.repeat || !visible || reduced.matches) return
    timer = window.setTimeout(() => {
      index = (index + 1) % options.texts.length
      // Hidden while the wrapper swaps the string and the width eases to the new one.
      setState('idle')
      root.style.width = sizeFor(index)
      options.onChange(index)
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(play)))
    }, options.repeatDelay * 1000)
  }

  const onEnd = (event: AnimationEvent) => {
    if (event.animationName !== 'kerf-dia-sweep') return
    setState('done')
    next()
  }

  const start = () => {
    started = true
    if (reduced.matches) return setState('done')
    play()
  }

  const onVisibility = (isVisible: boolean) => {
    visible = isVisible
    if (isVisible) {
      if (!started) start()
      else if (options.repeat) next()
      else if (!options.once && !reduced.matches) {
        setState('idle')
        play()
      }
    } else {
      clearTimeout(timer)
      if (!options.once && !options.repeat && started && !reduced.matches) setState('idle')
    }
  }

  const observer = options.startOnView
    ? new IntersectionObserver(([entry]) => onVisibility(entry?.isIntersecting ?? false), {
        threshold: 0.1,
      })
    : null

  // why: a resize fires many events per frame; measure once per frame at most.
  let resizeRaf = 0
  const onResize = () => {
    if (resizeRaf) return
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0
      measure()
    })
  }

  applyTiming()
  measure()
  root.addEventListener('animationend', onEnd)
  window.addEventListener('resize', onResize)
  void document.fonts?.ready.then(measure)
  if (observer) {
    if (!reduced.matches) setState('idle')
    observer.observe(root)
  } else {
    start()
  }

  return {
    update(nextOptions: DiaTextRevealOptions) {
      const previous = options
      options = nextOptions
      applyTiming()
      const textsChanged = nextOptions.texts.join('\0') !== previous.texts.join('\0')
      if (textsChanged) index = 0
      if (textsChanged || nextOptions.fixedWidth !== previous.fixedWidth) measure()
      if (textsChanged) nextOptions.onChange(0)
    },
    destroy() {
      clearTimeout(timer)
      cancelAnimationFrame(raf)
      cancelAnimationFrame(resizeRaf)
      observer?.disconnect()
      root.removeEventListener('animationend', onEnd)
      window.removeEventListener('resize', onResize)
      root.removeAttribute('data-state')
      root.style.removeProperty('--kerf-dia-duration')
      root.style.removeProperty('--kerf-dia-delay')
      root.style.removeProperty('width')
    },
  }
}
