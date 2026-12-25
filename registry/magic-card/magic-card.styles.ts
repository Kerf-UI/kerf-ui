// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const CSS = `
.kerf-magic {
  --kerf-magic-x: calc(var(--kerf-magic-size) * -1);
  --kerf-magic-y: calc(var(--kerf-magic-size) * -1);
  --kerf-magic-ox: 50%;
  --kerf-magic-oy: 50%;
  border: 1px solid transparent;
  background:
    linear-gradient(var(--card) 0 0) padding-box,
    radial-gradient(
      var(--kerf-magic-size) circle at var(--kerf-magic-x) var(--kerf-magic-y),
      var(--kerf-magic-from),
      var(--kerf-magic-to),
      var(--border) 100%
    ) border-box;
}
.kerf-magic-spot {
  background: radial-gradient(
    var(--kerf-magic-size) circle at var(--kerf-magic-x) var(--kerf-magic-y),
    var(--kerf-magic-spot),
    transparent 100%
  );
  opacity: 0;
  transition: opacity 300ms;
}
.kerf-magic:hover .kerf-magic-spot { opacity: 1; }
.kerf-magic-orb {
  width: var(--kerf-magic-glow-size);
  height: var(--kerf-magic-glow-size);
  border-radius: 9999px;
  background: linear-gradient(var(--kerf-magic-glow-angle), var(--kerf-magic-glow-from), var(--kerf-magic-glow-to));
  filter: blur(var(--kerf-magic-glow-blur));
  transform: translate(calc(var(--kerf-magic-ox) - 50%), calc(var(--kerf-magic-oy) - 50%));
  opacity: 0;
  transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms;
}
.kerf-magic:hover .kerf-magic-orb { opacity: var(--kerf-magic-glow-opacity); will-change: transform, opacity; }
.kerf-magic[data-snap] .kerf-magic-orb { transition: opacity 300ms; }
@media (prefers-reduced-motion: reduce) {
  .kerf-magic-orb { transition: opacity 300ms; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so the card is styled before any script runs.
 */
export const stylesheet = { id: 'kerf-magic-card', css: CSS }

export const magicCardStyles = tv({
  slots: {
    root: 'kerf-magic relative isolate overflow-hidden rounded-lg',
    spot: 'kerf-magic-spot pointer-events-none absolute inset-0',
    orb: 'kerf-magic-orb pointer-events-none absolute top-0 left-0',
    content: 'relative',
  },
})

export type MagicCardOptions = {
  /** `gradient` lights the border and a spotlight; `orb` adds a blurred glow that follows the pointer. */
  mode: 'gradient' | 'orb'
  /** Radius of the border light and the spotlight, in pixels. */
  gradientSize: number
  gradientFrom: string
  gradientTo: string
  /** Colour of the spotlight inside the card. */
  gradientColor: string
  glowFrom: string
  glowTo: string
  glowAngle: number
  glowSize: number
  glowBlur: number
  glowOpacity: number
}

export const MAGIC_CARD_DEFAULTS: MagicCardOptions = {
  mode: 'gradient',
  gradientSize: 220,
  gradientFrom: 'var(--primary)',
  gradientTo: 'var(--highlight)',
  gradientColor: 'color-mix(in oklab, var(--foreground) 11%, transparent)',
  glowFrom: 'var(--primary)',
  glowTo: 'var(--highlight)',
  glowAngle: 90,
  glowSize: 380,
  glowBlur: 70,
  glowOpacity: 0.3,
}

/** The custom properties the stylesheet reads. */
export function magicCardVars(o: MagicCardOptions): Record<string, string> {
  return {
    '--kerf-magic-size': `${o.gradientSize}px`,
    '--kerf-magic-from': o.gradientFrom,
    '--kerf-magic-to': o.gradientTo,
    '--kerf-magic-spot': o.gradientColor,
    '--kerf-magic-glow-from': o.glowFrom,
    '--kerf-magic-glow-to': o.glowTo,
    '--kerf-magic-glow-angle': `${o.glowAngle}deg`,
    '--kerf-magic-glow-size': `${o.glowSize}px`,
    '--kerf-magic-glow-blur': `${o.glowBlur}px`,
    '--kerf-magic-glow-opacity': String(o.glowOpacity),
  }
}

/** `{ '--a': '1px' }` → `--a:1px`, for a `style` attribute. */
export function cssText(vars: Record<string, string>) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
