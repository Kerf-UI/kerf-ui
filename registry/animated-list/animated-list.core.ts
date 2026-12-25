// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: no framework code.

export type AnimatedListOptions = {
  /** Milliseconds between one item appearing and the next. */
  delay: number
}

const SLIDE = { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
// Kerf's overshoot spring, the same feel as the deploy and confirm buttons.
const POP = { duration: 520, easing: 'cubic-bezier(.3,1.5,.4,1)' }
const POP_FRAMES: Keyframe[] = [
  { opacity: 0, transform: 'scale(0.8)' },
  { opacity: 1, transform: 'scale(1)' },
]

/**
 * Reveals the direct children of `root` one at a time, in order, by setting
 * `data-shown` on each. The new one pops in at the top and the ones already
 * there glide down (a FLIP animation, so any child markup works). It waits until
 * the list is on screen, pauses when it leaves, and with reduced motion shows
 * everything at once.
 */
export function createAnimatedList(root: HTMLElement, initial: AnimatedListOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let timer = 0
  let visible = false

  // Scans `root.children` in place: no array is built per step.
  const pending = () => {
    for (const el of root.children)
      if (el instanceof HTMLElement && !el.hasAttribute('data-shown')) return el
  }

  const reveal = (el: HTMLElement) => {
    // The list is a single column, so every item already shown moves by the same distance:
    // one layout read before and one after (the first item) replace one pair per item.
    const anchor = root.querySelector<HTMLElement>(':scope > [data-shown]')
    const before = anchor ? anchor.getBoundingClientRect().top : 0
    el.setAttribute('data-shown', '')
    if (reduced.matches) return
    if (anchor) {
      const dy = before - anchor.getBoundingClientRect().top
      if (dy) {
        const frames = [{ transform: `translateY(${dy}px)` }, { transform: 'none' }]
        for (const child of root.children) {
          if (child !== el && child.hasAttribute('data-shown')) child.animate(frames, SLIDE)
        }
      }
    }
    el.animate(POP_FRAMES, POP)
  }

  const step = () => {
    timer = 0
    const el = pending()
    if (!el) return
    reveal(el)
    schedule()
  }

  const schedule = () => {
    window.clearTimeout(timer)
    timer = 0
    if (!visible || !pending()) return
    if (reduced.matches) {
      for (const el of root.children) el.setAttribute('data-shown', '')
      return
    }
    // The first item shows at once; the next ones follow `delay` apart.
    if (!root.querySelector('[data-shown]')) step()
    else timer = window.setTimeout(step, options.delay)
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? false
    schedule()
  })
  // Children that arrive later join the sequence.
  const mutation = new MutationObserver(() => {
    if (!timer) schedule()
  })
  intersection.observe(root)
  mutation.observe(root, { childList: true })
  reduced.addEventListener('change', schedule)

  return {
    update(next: AnimatedListOptions) {
      options = next
    },
    destroy() {
      window.clearTimeout(timer)
      intersection.disconnect()
      mutation.disconnect()
      reduced.removeEventListener('change', schedule)
    },
  }
}
