// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type Text3DFlipOptions = {
  /** Seconds one letter takes to roll. */
  duration: number
  /** Seconds between one letter starting and the next. */
  staggerDuration: number
  /** Where the roll starts: an end, the middle, a letter index, or anywhere. */
  staggerFrom: 'first' | 'last' | 'center' | 'random' | number
}

/** Seconds each of `count` letters waits before it rolls. */
export function flipDelays(count: number, from: Text3DFlipOptions['staggerFrom'], step: number) {
  if (from === 'random') {
    const order = Array.from({ length: count }, (_, i) => i)
    for (let i = count - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j]!, order[i]!]
    }
    return order.map((rank) => rank * step)
  }
  const origin =
    from === 'first'
      ? 0
      : from === 'last'
        ? count - 1
        : from === 'center'
          ? Math.floor(count / 2)
          : from
  return Array.from({ length: count }, (_, i) => Math.abs(origin - i) * step)
}

/**
 * Rolls the letters of `root` when the pointer enters it. The roll is a CSS
 * transition switched on by `data-flip`; this only sets each letter's delay and
 * switches it off again once the last letter has landed.
 */
export function createText3DFlip(root: HTMLElement, initial: Text3DFlipOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let busy = false
  let timer = 0
  // Letters are looked up once, not at every flip.
  const chars = Array.from(root.querySelectorAll<HTMLElement>('.kerf-flip-char'))
  const mutations = new MutationObserver(() => {
    // why: the framework may re-render the letters when the text changes.
    chars.length = 0
    root.querySelectorAll<HTMLElement>('.kerf-flip-char').forEach((char) => chars.push(char))
  })
  mutations.observe(root, { childList: true, subtree: true })

  const applyDuration = () => root.style.setProperty('--kerf-flip-duration', `${options.duration}s`)

  const flip = () => {
    if (busy || reduced.matches) return
    busy = true
    const delays = flipDelays(chars.length, options.staggerFrom, options.staggerDuration)
    let longest = 0
    for (let i = 0; i < chars.length; i++) {
      chars[i]!.style.setProperty('--kerf-flip-delay', `${delays[i]}s`)
      if (delays[i]! > longest) longest = delays[i]!
    }
    root.dataset.flip = 'on'
    timer = window.setTimeout(
      () => {
        // The second face is the same letter, so snapping back to rest shows no change.
        delete root.dataset.flip
        busy = false
      },
      (longest + options.duration) * 1000 + 40,
    )
  }

  applyDuration()
  root.addEventListener('pointerenter', flip)

  return {
    update(next: Text3DFlipOptions) {
      options = next
      applyDuration()
    },
    destroy() {
      clearTimeout(timer)
      mutations.disconnect()
      root.removeEventListener('pointerenter', flip)
      delete root.dataset.flip
      root.style.removeProperty('--kerf-flip-duration')
      for (const char of chars) char.style.removeProperty('--kerf-flip-delay')
    },
  }
}
