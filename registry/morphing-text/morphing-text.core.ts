// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type MorphingTextOptions = {
  texts: string[]
  /** Time one text takes to melt into the next, in seconds. */
  morphTime: number
  /** Time a text rests before the next morph, in seconds. */
  cooldownTime: number
}

/**
 * Cross-fades two stacked spans (`[data-morph="from"]` and `[data-morph="to"]`)
 * with a growing blur; the SVG threshold filter on `root` turns the blur into
 * a gooey melt. Stops off screen, and under reduced motion stays on the first text.
 */
export function createMorphingText(root: HTMLElement, initial: MorphingTextOptions) {
  let options = initial
  let frame = 0
  let last = 0
  let index = 0
  let elapsed = 0
  // why: the first text is held a moment before it starts to melt.
  let resting = 1
  let visible = true
  const from = root.querySelector<HTMLElement>('[data-morph="from"]')!
  const to = root.querySelector<HTMLElement>('[data-morph="to"]')!
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')

  const blur = (fraction: number) => Math.min(8 / fraction - 8, 100)
  // why: set the text only when the pair changes, not every frame (a text write forces layout).
  let shown = -1

  function still() {
    from.textContent = options.texts[index % options.texts.length] ?? ''
    to.textContent = ''
    from.style.filter = 'none'
    from.style.opacity = '1'
    to.style.opacity = '0'
    shown = -1
  }

  function paint(fraction: number) {
    // why: one decimal of blur is invisible and keeps the strings short and the filter cache warm.
    to.style.filter = `blur(${blur(fraction).toFixed(1)}px)`
    to.style.opacity = (fraction ** 0.4).toFixed(3)
    from.style.filter = `blur(${blur(1 - fraction).toFixed(1)}px)`
    from.style.opacity = ((1 - fraction) ** 0.4).toFixed(3)
    if (shown !== index) {
      shown = index
      from.textContent = options.texts[index % options.texts.length]
      to.textContent = options.texts[(index + 1) % options.texts.length]
    }
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick)
    const dt = Math.min((now - last) / 1000, 0.1)
    last = now

    if (resting > 0) {
      resting -= dt
      if (resting <= 0) {
        elapsed = 0
        resting = 0
      }
      return
    }
    elapsed += dt
    const fraction = elapsed / options.morphTime
    if (fraction >= 1) {
      index++
      still()
      resting = options.cooldownTime
      return
    }
    paint(Math.max(fraction, 0.0001))
  }

  function run() {
    cancelAnimationFrame(frame)
    frame = 0
    if (options.texts.length < 2 || reduced.matches) return
    if (!visible) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const onHidden = () => {
    visible = !document.hidden && onScreen
    run()
  }
  let onScreen = true
  document.addEventListener('visibilitychange', onHidden)

  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    visible = onScreen && !document.hidden
    run()
  })
  observer.observe(root)

  still()
  run()

  return {
    update(next: MorphingTextOptions) {
      const same =
        next.morphTime === options.morphTime &&
        next.cooldownTime === options.cooldownTime &&
        next.texts.length === options.texts.length &&
        next.texts.every((text, i) => text === options.texts[i])
      if (same) return
      options = next
      index = 0
      elapsed = 0
      resting = options.cooldownTime
      still()
      run()
    },
    destroy() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onHidden)
    },
  }
}
