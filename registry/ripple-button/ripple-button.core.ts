// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Draws one ripple. No framework code, no state: the ripple is a span that removes itself.

export type RippleOptions = {
  /** Colour of the ripple, any CSS colour. */
  color: string
  /** Time the ripple takes to grow and fade, as a CSS time. */
  duration: string
}

// One media query for every button on the page, read once instead of on each click.
const reduceMotion =
  typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null

/**
 * Appends a ripple to `layer` (an element that fills the button), centred on the pointer.
 * The CSS animation grows and fades it, then `animationend` removes it.
 */
export function ripple(
  layer: HTMLElement,
  pointer: { clientX: number; clientY: number },
  { color, duration }: RippleOptions,
) {
  if (reduceMotion?.matches) return
  const rect = layer.getBoundingClientRect()
  // The button may sit in a zoomed or scaled container: measure on screen, draw in its own pixels.
  const scale = rect.width / layer.offsetWidth || 1
  const size = Math.max(rect.width, rect.height) / scale
  const dot = document.createElement('span')
  dot.className = 'kerf-rpl'
  dot.style.width = dot.style.height = `${size}px`
  dot.style.left = `${(pointer.clientX - rect.left) / scale - size / 2}px`
  dot.style.top = `${(pointer.clientY - rect.top) / scale - size / 2}px`
  dot.style.backgroundColor = color
  dot.style.animationDuration = duration
  dot.addEventListener('animationend', () => dot.remove(), { once: true })
  layer.append(dot)
}
