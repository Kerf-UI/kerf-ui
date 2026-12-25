// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Opacity and blur settle on a plain ease-out (neither can overshoot); the travel uses
 * Kerf's soft spring, so the element lands with a hair of give. The hidden state is the default; the core flips `data-state` to "visible". Without
 * JavaScript (`scripting: none`) the content simply shows. Under reduced motion
 * the core skips the animation altogether.
 */
const CSS = `
.kerf-blur-fade {
  transition:
    opacity var(--bf-duration, 0.6s) cubic-bezier(0.22, 1, 0.36, 1) var(--bf-delay, 0s),
    filter var(--bf-duration, 0.6s) cubic-bezier(0.22, 1, 0.36, 1) var(--bf-delay, 0s),
    transform var(--bf-duration, 0.6s) cubic-bezier(0.3, 1.25, 0.4, 1) var(--bf-delay, 0s);
}
.kerf-blur-fade[data-state="hidden"] {
  opacity: 0;
  filter: blur(var(--bf-blur, 8px));
  transform: translate3d(var(--bf-x, 0), var(--bf-y, 0), 0);
  will-change: opacity, filter, transform;
}
@media (prefers-reduced-motion: reduce) {
  .kerf-blur-fade { transition: none; }
}
@media (scripting: none) {
  .kerf-blur-fade[data-state="hidden"] { opacity: 1; filter: none; transform: none; }
}`

/** Rendered by the component itself, so it works without client JavaScript. */
export const stylesheet = { id: 'kerf-blur-fade', css: CSS }

export const blurFadeStyles = tv({ base: 'kerf-blur-fade' })

export type BlurFadeDirection = 'up' | 'down' | 'left' | 'right'

export type BlurFadeLook = {
  /** Seconds to wait before the fade starts. */
  delay: number
  /** Seconds the fade lasts. */
  duration: number
  /** How far it travels, in pixels. */
  offset: number
  /** The way it moves while appearing. */
  direction: BlurFadeDirection
  /** Starting blur, any CSS length. */
  blur: string
}

/** The CSS variables the stylesheet reads. */
export function blurFadeVars({ delay, duration, offset, direction, blur }: BlurFadeLook) {
  // "down" starts above and moves down, "up" starts below and moves up.
  const distance = direction === 'right' || direction === 'down' ? -offset : offset
  const horizontal = direction === 'left' || direction === 'right'
  return {
    '--bf-delay': `${0.04 + delay}s`,
    '--bf-duration': `${duration}s`,
    '--bf-blur': blur,
    '--bf-x': horizontal ? `${distance}px` : '0px',
    '--bf-y': horizontal ? '0px' : `${distance}px`,
  }
}
