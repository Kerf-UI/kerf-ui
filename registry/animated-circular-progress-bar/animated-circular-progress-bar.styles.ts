// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Everything is driven by two registered custom properties, so the arc and the
 * number animate together with a plain CSS transition: no JavaScript per frame.
 * Where `@property` is missing the gauge simply jumps to its value.
 */
const CSS = `
@property --kerf-cpb-v { syntax: '<number>'; inherits: true; initial-value: 0; }
@property --kerf-cpb-n { syntax: '<integer>'; inherits: true; initial-value: 0; }
@keyframes kerf-cpb-in { from { --kerf-cpb-v: 0; --kerf-cpb-n: 0; } }
.kerf-cpb {
  --kerf-cpb-gap: 6;
  contain: layout paint style;
  transition:
    --kerf-cpb-v 1.1s cubic-bezier(0.3, 0.7, 0.2, 1),
    --kerf-cpb-n 1.1s cubic-bezier(0.3, 0.7, 0.2, 1);
  animation: kerf-cpb-in 1.1s cubic-bezier(0.3, 0.7, 0.2, 1);
}
.kerf-cpb-arc {
  stroke: var(--kerf-cpb-color);
  stroke-dasharray: var(--kerf-cpb-v) 100;
  opacity: clamp(0, var(--kerf-cpb-v), 1);
}
.kerf-cpb-track {
  stroke: var(--kerf-cpb-track);
  stroke-dasharray: max(0, calc(100 - var(--kerf-cpb-v) - 2 * var(--kerf-cpb-gap))) 100;
  transform-box: fill-box;
  transform-origin: center;
  rotate: calc((var(--kerf-cpb-v) + var(--kerf-cpb-gap)) * 3.6deg);
  opacity: clamp(0, calc(100 - var(--kerf-cpb-v) - 2 * var(--kerf-cpb-gap)), 1);
}
.kerf-cpb-value { contain: layout paint style; counter-reset: kerf-cpb var(--kerf-cpb-n); }
.kerf-cpb-value::before { content: counter(kerf-cpb); }
.kerf-cpb-value::after { content: '%'; font-size: 0.5em; margin-left: 0.1em; opacity: 0.55; }
@media (prefers-reduced-motion: reduce) {
  .kerf-cpb { transition: none; animation: none; }
}`

/** Rendered by the component itself, so it works without client JavaScript. */
export const stylesheet = { id: 'kerf-cpb', css: CSS }

export const circularProgressStyles = tv({
  slots: {
    root: 'kerf-cpb text-foreground relative size-40 text-3xl font-semibold tabular-nums',
    svg: 'size-full -rotate-90',
    value: 'kerf-cpb-value absolute inset-0 flex items-center justify-center',
  },
})

/** The gauge's percentage, from 0 to 100, for any min and max. */
export function circularProgressPercent(value: number, min: number, max: number) {
  if (max <= min) return 0
  return Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100))
}

/** The custom properties the stylesheet reads. */
export function circularProgressVars(percent: number, color: string, trackColor: string) {
  return {
    '--kerf-cpb-v': String(Math.round(percent * 100) / 100),
    '--kerf-cpb-n': String(Math.round(percent)),
    '--kerf-cpb-color': color,
    '--kerf-cpb-track': trackColor,
  }
}
