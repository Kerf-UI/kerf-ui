// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type BlurFadeOptions = {
  /** Wait until the element scrolls into view; otherwise it appears on mount. */
  inView: boolean
  /** `rootMargin` of the observer: negative values wait until it is well inside the viewport. */
  inViewMargin: string
  /** Appear once and stay (default), or hide again each time it leaves the viewport. */
  once: boolean
}

/** Flips `data-state` between "hidden" and "visible"; the stylesheet does the animating. */
export function createBlurFade(root: HTMLElement, initial: BlurFadeOptions) {
  let options = initial
  let observer: IntersectionObserver | undefined
  let frame = 0
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

  const show = (visible: boolean) => {
    root.dataset.state = visible ? 'visible' : 'hidden'
  }

  const stop = () => {
    observer?.disconnect()
    observer = undefined
    cancelAnimationFrame(frame)
  }

  const start = () => {
    stop()
    if (reduced.matches) return show(true)
    if (!options.inView) {
      // Two frames: the hidden state has to be painted once for the transition to run.
      frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => show(true))))
      return
    }
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return
        if (entry.isIntersecting) {
          show(true)
          if (options.once) stop()
        } else if (!options.once) {
          show(false)
        }
      },
      { rootMargin: options.inViewMargin },
    )
    observer.observe(root)
  }

  reduced.addEventListener('change', start)
  start()

  return {
    update(next: BlurFadeOptions) {
      const changed =
        next.inView !== options.inView ||
        next.inViewMargin !== options.inViewMargin ||
        next.once !== options.once
      options = next
      if (changed) start()
    },
    destroy() {
      stop()
      reduced.removeEventListener('change', start)
    },
  }
}
