// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Each star twinkles for the first third of its loop and rests the rest of it.
// Under reduced motion the stars are not animated: they stay lit, as stills.
// Kerf's touch: a star pops in on Kerf's overshoot curve and leaves on a plain ease. A star
// only moves `opacity`, `scale` and `rotate`; the layer is paused while it is off screen.
const CSS = `
@keyframes kerf-sparkle {
  0% { opacity: 0; scale: 0; rotate: 75deg; animation-timing-function: cubic-bezier(0.3, 1.5, 0.4, 1); }
  16% { opacity: 1; scale: var(--kerf-sparkle-scale); rotate: 120deg; animation-timing-function: ease-in; }
  33%, 100% { opacity: 0; scale: 0; rotate: 150deg; }
}
.kerf-sparkles { contain: layout style; }
.kerf-sparkles[data-paused] .kerf-sparkle { animation-play-state: paused; }
.kerf-sparkle {
  will-change: opacity, scale, rotate;
  position: absolute;
  width: max(12px, 0.4em);
  height: auto;
  translate: -50% -50%;
  opacity: 0;
  pointer-events: none;
  animation: kerf-sparkle 2s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .kerf-sparkle {
    animation: none;
    opacity: 0.9;
    scale: var(--kerf-sparkle-scale);
    rotate: 120deg;
  }
}`

/** Rendered by the component itself, so the sparkles keep their style on both frameworks. */
export const stylesheet = { id: 'kerf-sparkles-text', css: CSS }

/** The colours the stars are picked from: the theme's two accents. */
export const defaultColors = ['var(--primary)', 'var(--highlight)']

export const sparklesTextStyles = tv({
  slots: {
    root: 'relative inline-block font-bold',
    layer: 'kerf-sparkles pointer-events-none absolute inset-0 z-10 select-none',
  },
})
