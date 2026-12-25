// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The engine behind both the React and the Svelte component: rough-notation, plus the trigger.
import { annotate } from 'rough-notation'
import type { RoughAnnotation } from 'rough-notation/lib/model'

export type HighlighterAction =
  'highlight' | 'underline' | 'box' | 'circle' | 'strike-through' | 'crossed-off' | 'bracket'

export type HighlighterOptions = {
  action: HighlighterAction
  /** Any CSS colour, theme variables included. The default follows the action and the theme. */
  color?: string
  strokeWidth: number
  /** Milliseconds one stroke takes to draw. */
  animationDuration: number
  /** How many times the stroke is traced over. */
  iterations: number
  padding: number
  /** Draws one stroke per line when the text wraps. */
  multiline: boolean
  /** `'view'` draws when the text first scrolls into view, `'load'` straight away. */
  trigger: 'view' | 'load'
}

/** A soft wash for the marker, a solid stroke for everything else. Both read on a light and a dark theme. */
export function defaultColor(action: HighlighterAction) {
  return action === 'highlight'
    ? 'color-mix(in oklab, var(--highlight) 45%, transparent)'
    : 'var(--primary)'
}

/** Draws a hand-made mark around `el`. Redraws on resize through rough-notation, and under reduced motion shows the mark without drawing it. */
export function createHighlighter(el: HTMLElement, initial: HighlighterOptions) {
  let options = initial
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  let annotation: RoughAnnotation | null = null
  let observer: IntersectionObserver | null = null
  let revealed = false

  const draw = () => {
    annotation?.remove()
    annotation = annotate(el, {
      type: options.action,
      color: options.color ?? defaultColor(options.action),
      strokeWidth: options.strokeWidth,
      animationDuration: options.animationDuration,
      iterations: options.iterations,
      padding: options.padding,
      multiline: options.multiline,
      // why: a redraw after an option change must not replay the stroke.
      animate: !reduced.matches && !revealed,
    })
    annotation.show()
    unzoom()
    revealed = true
  }

  // rough-notation measures on screen and draws in an SVG it puts beside the text. Inside a
  // container with CSS zoom that SVG would be zoomed a second time, so it cancels the zoom out.
  const unzoom = () => {
    const zoom = (el as Element & { currentCSSZoom?: number }).currentCSSZoom ?? 1
    if (zoom === 1) return
    for (const node of [el.previousElementSibling, el.nextElementSibling]) {
      if (node instanceof SVGSVGElement && node.classList.contains('rough-annotation')) {
        node.style.zoom = String(1 / zoom)
      }
    }
  }

  const arm = () => {
    observer?.disconnect()
    observer = null
    if (options.trigger === 'load' || revealed) {
      draw()
      return
    }
    annotation?.remove()
    annotation = null
    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer?.disconnect()
        draw()
      },
      { rootMargin: '0px 0px -10% 0px' },
    )
    observer.observe(el)
  }

  arm()

  return {
    /** Redraws when an option changed. */
    update(next: HighlighterOptions) {
      if (JSON.stringify(next) === JSON.stringify(options)) return
      options = next
      arm()
    },
    destroy() {
      observer?.disconnect()
      annotation?.remove()
    },
  }
}
