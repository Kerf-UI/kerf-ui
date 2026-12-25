// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
// The engine behind both the React and the Svelte component: no framework code.
// Every panel stays in the DOM as a direct child marked `data-panel`; only the active one is shown.
import type { TransitionPreset } from './transition-panel.styles'

export type TransitionPanelOptions = {
  /** Index of the panel to show. */
  index: number
  /** How panels swap. */
  preset: TransitionPreset
  /** Length of the swap, in milliseconds. */
  duration: number
}

const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'
/** The reference spring, for height and entering panels (not for blur, which cannot go negative). */
const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

// One query object for every panel on the page, instead of one per swap.
const reducedMotion =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : undefined

type Frames = { enter: Keyframe[]; exit: Keyframe[] }

/** Keyframes for a preset. `dir` is 1 when moving forward, -1 when moving back. */
function framesFor(preset: TransitionPreset, dir: 1 | -1): Frames {
  const out = { opacity: 0 }
  const rest = { opacity: 1, transform: 'none', filter: 'blur(0px)' }
  switch (preset) {
    case 'slide-up':
      return {
        enter: [{ ...out, transform: `translateY(${dir * 18}px)` }, rest],
        exit: [rest, { ...out, transform: `translateY(${dir * -18}px)` }],
      }
    case 'fade-blur':
      return {
        enter: [{ ...out, transform: 'scale(0.98)', filter: 'blur(8px)' }, rest],
        exit: [rest, { ...out, transform: 'scale(0.98)', filter: 'blur(8px)' }],
      }
    case 'scale':
      return {
        enter: [{ ...out, transform: `scale(${dir > 0 ? 0.92 : 1.06})` }, rest],
        exit: [rest, { ...out, transform: `scale(${dir > 0 ? 1.06 : 0.92})` }],
      }
    default:
      return {
        enter: [{ ...out, transform: `translateX(${dir * 28}%)` }, rest],
        exit: [rest, { ...out, transform: `translateX(${dir * -28}%)` }],
      }
  }
}

export function createTransitionPanel(root: HTMLElement, options: TransitionPanelOptions) {
  let opts = options
  let current = options.index
  let animations: Animation[] = []
  let token = 0

  const panels = () => Array.from(root.querySelectorAll<HTMLElement>(':scope > [data-panel]'))

  /** Shows panel `index` alone, in normal flow, with no inline leftovers. */
  function settle(index: number) {
    root.style.height = ''
    root.style.overflow = ''
    panels().forEach((panel, i) => {
      panel.style.position = ''
      panel.style.insetInline = ''
      panel.style.top = ''
      panel.style.willChange = ''
      panel.inert = false
      panel.removeAttribute('aria-hidden')
      panel.hidden = i !== index
    })
  }

  function cancel() {
    token++
    animations.forEach((a) => a.cancel())
    animations = []
  }

  settle(current)

  return {
    update(next: TransitionPanelOptions) {
      opts = next
      const list = panels()
      const target = Math.max(0, Math.min(next.index, list.length - 1))
      if (target === current) return

      // Interrupted mid-swap: keep the height we have reached and jump the panels.
      const reached = animations.length ? root.offsetHeight : 0
      cancel()
      settle(current)

      const from = list[current]
      const to = list[target]
      const dir = target > current ? 1 : -1
      current = target
      const reduced = !!reducedMotion?.matches
      if (!from || !to || reduced || opts.duration <= 0) {
        settle(target)
        return
      }

      const startHeight = reached || root.offsetHeight
      // Both panels leave the flow so they can overlap while the root's height does the work.
      for (const panel of [from, to]) {
        panel.style.position = 'absolute'
        panel.style.insetInline = '0'
        panel.style.top = '0'
        // Promoted only for the length of the swap, then released by `settle`.
        panel.style.willChange =
          opts.preset === 'fade-blur' ? 'transform, opacity, filter' : 'transform, opacity'
      }
      to.hidden = false
      const endHeight = to.offsetHeight
      root.style.height = `${startHeight}px`
      root.style.overflow = 'hidden'
      from.inert = true
      from.setAttribute('aria-hidden', 'true')

      const frames = framesFor(opts.preset, dir)
      const timing = { duration: opts.duration, easing: EASING, fill: 'both' as FillMode }
      const spring = { ...timing, easing: SPRING }
      animations = [
        root.animate({ height: [`${startHeight}px`, `${endHeight}px`] }, spring),
        from.animate(frames.exit, timing),
        to.animate(frames.enter, opts.preset === 'fade-blur' ? timing : spring),
      ]
      const mine = token
      Promise.all(animations.map((a) => a.finished)).then(
        () => {
          if (mine !== token) return
          animations.forEach((a) => a.cancel())
          animations = []
          settle(target)
        },
        () => {},
      )
    },
    destroy() {
      cancel()
      settle(current)
    },
  }
}
