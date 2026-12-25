// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

/**
 * The stylesheet. The glow is two layers: the box (blurred, scaled, clipped) and a fill inside it.
 * The fill is what moves, and it only ever moves with transform properties (rotate, translate), so
 * the browser animates it on the compositor and the gradient is painted once, never per frame.
 * The old way, animating a registered angle or background-position, repainted the blurred layer
 * on the main thread at every frame.
 */
const CSS = `
@keyframes kerf-glow-rotate { to { rotate: 360deg; } }
@keyframes kerf-glow-pulse {
  0%, 100% { transform: scale(var(--kerf-glow-scale)); opacity: 0.5; }
  50% { transform: scale(calc(var(--kerf-glow-scale) * 1.1)); opacity: 0.9; }
}
@keyframes kerf-glow-breathe {
  0%, 100% { transform: scale(var(--kerf-glow-scale)); }
  50% { transform: scale(calc(var(--kerf-glow-scale) * 1.06)); }
}
@keyframes kerf-glow-flow { to { translate: -50% 0; } }
@keyframes kerf-glow-shift { to { translate: -50% -50%; } }
.kerf-glow-fill {
  position: absolute;
  display: block;
  inset: 0;
  background-image: var(--kerf-glow-fill);
}
.kerf-glow-rotate { container-type: size; }
.kerf-glow-rotate > .kerf-glow-fill {
  /* A square that covers the box whatever its turn (the diagonal is at most 1.42 times the long side). */
  inset: auto;
  left: 50%;
  top: 50%;
  width: 145cqmax;
  height: 145cqmax;
  translate: -50% -50%;
  animation: kerf-glow-rotate var(--kerf-glow-duration) linear infinite;
}
.kerf-glow-color-shift > .kerf-glow-fill {
  inset: auto;
  left: 0;
  top: 0;
  width: 200%;
  height: 200%;
  animation: kerf-glow-shift var(--kerf-glow-duration) linear infinite;
}
.kerf-glow-flow-horizontal > .kerf-glow-fill {
  inset: auto;
  left: 0;
  top: 0;
  width: 200%;
  height: 100%;
  animation: kerf-glow-flow var(--kerf-glow-duration) linear infinite;
}
.kerf-glow-pulse { animation: kerf-glow-pulse var(--kerf-glow-duration) ease-in-out infinite; }
.kerf-glow-breathe { animation: kerf-glow-breathe var(--kerf-glow-duration) ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .kerf-glow-pulse,
  .kerf-glow-breathe,
  .kerf-glow > .kerf-glow-fill { animation: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes it; Svelte writes
 * it in place), so the glow works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-glow-effect', css: CSS }

export const glowEffectStyles = tv({
  base: 'kerf-glow pointer-events-none absolute inset-0 h-full w-full overflow-hidden [filter:blur(var(--kerf-glow-blur))] [transform:scale(var(--kerf-glow-scale))]',
  variants: {
    mode: {
      rotate: 'kerf-glow-rotate',
      pulse: 'kerf-glow-pulse',
      breathe: 'kerf-glow-breathe',
      'color-shift': 'kerf-glow-color-shift',
      'flow-horizontal': 'kerf-glow-flow-horizontal',
      static: '',
    },
  },
  defaultVariants: { mode: 'rotate' },
})

/** The class of the fill layer, the one child of the glow. */
export const glowFillClass = 'kerf-glow-fill'

export type GlowMode = 'rotate' | 'pulse' | 'breathe' | 'color-shift' | 'flow-horizontal' | 'static'
export type GlowBlur =
  number | 'none' | 'softest' | 'soft' | 'medium' | 'strong' | 'stronger' | 'strongest'

/** The theme's own accents, so the glow suits light and dark without being told. */
export const defaultColors = ['var(--primary)', 'var(--highlight)', 'var(--destructive)']

const BLUR_PX = {
  none: 0,
  softest: 4,
  soft: 8,
  medium: 12,
  strong: 16,
  stronger: 24,
  strongest: 40,
}

/** The CSS values the stylesheet reads: --kerf-glow-blur, -scale and -duration, plus the fill. */
export function glowStyle(
  mode: GlowMode,
  colors: string[],
  blur: GlowBlur,
  scale: number,
  duration: number,
) {
  // A gradient needs two stops; a single colour is a flat glow.
  const stops = colors.length === 1 ? [colors[0]!, colors[0]!] : colors
  // The first colour closes the loop, so the sweep has no seam. Two periods fill the oversized
  // tile of the flowing modes, so moving it by one tile is exactly one period: no jump on repeat.
  const loop = [...stops, stops[0]!]
  const twice = [...loop, ...loop].join(', ')
  const fill = {
    rotate: `conic-gradient(from 0deg, ${loop.join(', ')})`,
    pulse: `radial-gradient(ellipse at 50% 50%, ${stops.join(', ')}, transparent)`,
    breathe: `radial-gradient(ellipse at 50% 50%, ${stops.join(', ')}, transparent)`,
    'color-shift': `linear-gradient(135deg, ${twice})`,
    'flow-horizontal': `linear-gradient(to right, ${twice})`,
    static: `linear-gradient(to right, ${stops.join(', ')})`,
  }[mode]
  return {
    '--kerf-glow-fill': fill,
    '--kerf-glow-blur': `${typeof blur === 'number' ? blur : BLUR_PX[blur]}px`,
    '--kerf-glow-scale': String(scale),
    '--kerf-glow-duration': `${duration}s`,
  }
}
