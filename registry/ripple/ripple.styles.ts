// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/** The keyframes the classes below name. Added to the document once, on first import. */
const KEYFRAMES = `
@keyframes kerf-ripple {
  0%, 100% { transform: translate(-50%, -50%) scale(1); animation-timing-function: cubic-bezier(0.3, 1.5, 0.4, 1); }
  50% { transform: translate(-50%, -50%) scale(0.9); animation-timing-function: cubic-bezier(0.3, 1.5, 0.4, 1); }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-ripple', css: KEYFRAMES }

export const rippleStyles = tv({
  slots: {
    root: 'pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,white,transparent)] select-none [contain:paint] [content-visibility:auto]',
    circle: [
      'absolute top-1/2 left-1/2 rounded-full border border-foreground bg-foreground/25 will-change-transform first:border-primary',
      '[transform:translate(-50%,-50%)_scale(1)] animate-[kerf-ripple_2s_infinite] motion-reduce:animate-none',
    ],
  },
})

/** Size, opacity and animation delay of each circle, from the inside out. */
export function rippleCircles(count: number, size: number, opacity: number) {
  return Array.from({ length: count }, (_, i) => ({
    size: size + i * 70,
    opacity: opacity - i * 0.03,
    delay: i * 0.06,
  }))
}
