// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// why: the band is a pseudo-element `size`% of the box that slides with `transform`, so the sweep
// runs on the compositor. (The first version animated background-position, which repaints every frame.)
// It travels from fully past one corner to fully past the other: `--kerf-glare-shift` of its own size.
const CSS = `
.kerf-glare { position: relative; overflow: hidden; }
.kerf-glare::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10;
  width: var(--kerf-glare-size);
  height: var(--kerf-glare-size);
  pointer-events: none;
  background-image: linear-gradient(
    var(--kerf-glare-angle),
    transparent 55%,
    var(--kerf-glare-color) 68%,
    transparent 82%
  );
  transform: translate3d(var(--kerf-glare-shift), var(--kerf-glare-shift), 0);
  transition: transform var(--kerf-glare-duration) cubic-bezier(0.4, 0, 0.2, 1);
}
.kerf-glare:hover::before,
.kerf-glare:focus-within::before {
  transform: translate3d(calc(var(--kerf-glare-shift) * -1), calc(var(--kerf-glare-shift) * -1), 0);
  will-change: transform;
}
.kerf-glare[data-once]:not(:hover, :focus-within)::before { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .kerf-glare::before { display: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-glare-hover', css: CSS }

export const glareHoverStyles = tv({ base: 'kerf-glare' })

export type GlareHoverOptions = {
  color: string
  opacity: number
  angle: number
  size: number
  duration: number
  playOnce: boolean
}

/** The custom properties the stylesheet reads. */
export function glareVars(o: GlareHoverOptions): Record<string, string> {
  return {
    '--kerf-glare-angle': `${o.angle}deg`,
    '--kerf-glare-size': `${o.size}%`,
    '--kerf-glare-shift': `${(1 - 100 / o.size) * 100}%`,
    '--kerf-glare-duration': `${o.duration}ms`,
    '--kerf-glare-color': `color-mix(in oklab, ${o.color} ${Math.round(o.opacity * 100)}%, transparent)`,
  }
}

/** `{ '--a': '1px' }` → `--a:1px`, for a `style` attribute. */
export function cssText(vars: Record<string, string>) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
