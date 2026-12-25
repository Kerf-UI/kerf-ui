// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const CSS = `
@keyframes kerf-beam {
  from { offset-distance: var(--kerf-beam-start); }
  to { offset-distance: var(--kerf-beam-end); }
}
.kerf-beam-frame {
  border: var(--kerf-beam-width) solid transparent;
  mask: linear-gradient(transparent, transparent), linear-gradient(#000, #000);
  mask-clip: padding-box, border-box;
  mask-composite: intersect;
  -webkit-mask-clip: padding-box, border-box;
  -webkit-mask-composite: source-in;
}
.kerf-beam {
  width: var(--kerf-beam-size);
  aspect-ratio: 1;
  offset-path: rect(0 auto auto 0 round max(0px, calc(var(--kerf-beam-radius) - var(--kerf-beam-width))));
  offset-distance: var(--kerf-beam-start);
  /* Kerf's touch: a mid stop lets the body fade in two steps, so the tail reads as a comet, not a ramp. */
  background: linear-gradient(
    to left,
    var(--kerf-beam-head),
    var(--kerf-beam-body) 35%,
    color-mix(in oklab, var(--kerf-beam-body) 30%, transparent) 70%,
    transparent
  );
  /* Only the offset animates, and only on this layer: it gets its own layer instead of repainting the card. */
  will-change: offset-distance;
  animation: kerf-beam var(--kerf-beam-duration) linear var(--kerf-beam-delay) infinite;
}
@media (prefers-reduced-motion: reduce) {
  .kerf-beam { display: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-border-beam', css: CSS }

export const borderBeamStyles = tv({
  slots: {
    frame: 'kerf-beam-frame pointer-events-none absolute inset-0 block rounded-[inherit]',
    beam: 'kerf-beam absolute block',
  },
})

export type BorderBeamOptions = {
  size: number
  duration: number
  delay: number
  colorFrom: string
  colorTo: string
  reverse: boolean
  initialOffset: number
  borderWidth: number
  radius: number | string
}

/** The custom properties the stylesheet reads: `frame` for the border, `beam` for the light. */
export function beamVars(o: BorderBeamOptions) {
  const radius = typeof o.radius === 'number' ? `${o.radius}px` : o.radius
  return {
    frame: {
      '--kerf-beam-width': `${o.borderWidth}px`,
      '--kerf-beam-radius': radius,
    },
    beam: {
      '--kerf-beam-size': `${o.size}px`,
      '--kerf-beam-duration': `${o.duration}s`,
      '--kerf-beam-delay': `${-o.delay}s`,
      '--kerf-beam-head': o.colorFrom,
      '--kerf-beam-body': o.colorTo,
      '--kerf-beam-start': `${o.reverse ? 100 - o.initialOffset : o.initialOffset}%`,
      '--kerf-beam-end': `${o.reverse ? -o.initialOffset : 100 + o.initialOffset}%`,
    } as Record<string, string>,
  }
}

/** `{ '--a': '1px' }` → `--a:1px`, for a `style` attribute. */
export function cssText(vars: Record<string, string>) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
