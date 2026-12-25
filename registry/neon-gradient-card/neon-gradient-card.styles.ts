// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Two layers sit behind the card: the ring (sharp) and the glow (the same, blurred). Each is a
 * clipped box with one tall gradient inside, and the gradient slides with translateY, which the
 * browser runs on the compositor. The old version moved background-position, which repainted both
 * layers (one of them blurred) on the main thread at every frame.
 */
const CSS = `
@keyframes kerf-neon {
  to { transform: translateY(-50%); }
}
.kerf-neon-layer {
  position: absolute;
  inset: calc(var(--kerf-neon-border) * -1);
  z-index: -1;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}
.kerf-neon-layer::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 200%;
  background-image: linear-gradient(0deg, var(--kerf-neon-first), var(--kerf-neon-second));
  animation: kerf-neon var(--kerf-neon-duration) ease-in-out infinite alternate;
}
.kerf-neon-glow {
  filter: blur(var(--kerf-neon-glow));
  opacity: var(--kerf-neon-glow-opacity);
  transition: opacity 0.5s cubic-bezier(0.3, 1.5, 0.4, 1);
}
/* Kerf's touch: the glow lifts when the card is hovered, on the same overshoot spring as the buttons. */
.kerf-neon:hover > .kerf-neon-glow {
  opacity: min(1, calc(var(--kerf-neon-glow-opacity) + 0.25));
}
@media (prefers-reduced-motion: reduce) {
  .kerf-neon-layer::before { animation: none; transform: translateY(-25%); }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-neon-gradient-card', css: CSS }

export const neonGradientCardStyles = tv({
  slots: {
    root: 'kerf-neon relative isolate rounded-(--kerf-neon-radius)',
    ring: 'kerf-neon-layer',
    glow: 'kerf-neon-layer kerf-neon-glow',
    content:
      'bg-card text-card-foreground relative size-full min-h-[inherit] rounded-[calc(var(--kerf-neon-radius)-var(--kerf-neon-border))] p-6 wrap-break-word',
  },
})

export type NeonColors = { firstColor: string; secondColor: string }

export type NeonGradientCardOptions = {
  borderSize: number
  borderRadius: number | string
  neonColors: NeonColors
  glow: number
  glowOpacity: number
  duration: number
}

export const DEFAULT_NEON_COLORS: NeonColors = {
  firstColor: 'var(--primary)',
  secondColor: 'var(--highlight)',
}

/** The custom properties the stylesheet reads. */
export function neonVars(o: NeonGradientCardOptions): Record<string, string> {
  return {
    '--kerf-neon-border': `${o.borderSize}px`,
    '--kerf-neon-radius':
      typeof o.borderRadius === 'number' ? `${o.borderRadius}px` : o.borderRadius,
    '--kerf-neon-first': o.neonColors.firstColor,
    '--kerf-neon-second': o.neonColors.secondColor,
    '--kerf-neon-glow': `${o.glow}px`,
    '--kerf-neon-glow-opacity': String(o.glowOpacity),
    '--kerf-neon-duration': `${o.duration}s`,
  }
}

/** `{ '--a': '1px' }` → `--a:1px`, for a `style` attribute. */
export function cssText(vars: Record<string, string>) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
