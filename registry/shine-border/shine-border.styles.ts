// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The frame is a masked ring; inside it, one square carries the conic gradient and turns with the
 * `rotate` property, which the browser runs on the compositor. The gradient is painted once. The
 * old version animated a registered angle, which repainted the whole ring on the main thread at
 * every frame.
 */
const CSS = `
@keyframes kerf-shine {
  to { rotate: 360deg; }
}
.kerf-shine {
  padding: var(--kerf-shine-width);
  overflow: hidden;
  container-type: size;
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask-composite: exclude;
  -webkit-mask-composite: xor;
}
.kerf-shine::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  /* A square that covers the box whatever its turn (the diagonal is at most 1.42 times the long side). */
  width: 150cqmax;
  height: 150cqmax;
  translate: -50% -50%;
  background-image: conic-gradient(from 90deg, var(--kerf-shine-stops));
  animation: kerf-shine var(--kerf-shine-duration) linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .kerf-shine::before { animation: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-shine-border', css: CSS }

export const shineBorderStyles = tv({
  base: 'kerf-shine pointer-events-none absolute inset-0 rounded-[inherit]',
})

export const DEFAULT_SHINE_COLORS = ['var(--primary)', 'var(--highlight)']

/** The custom properties the stylesheet reads. */
export function shineVars(
  borderWidth: number,
  duration: number,
  shineColor: string | string[],
): Record<string, string> {
  const colors = Array.isArray(shineColor) ? shineColor : [shineColor]
  return {
    '--kerf-shine-width': `${borderWidth}px`,
    '--kerf-shine-duration': `${duration}s`,
    // A comet: dark for the first half turn, then the colours, fading out at the end.
    '--kerf-shine-stops': `transparent 0deg 190deg, ${colors.join(', ')}, transparent 360deg`,
  }
}

/** `{ '--a': '1px' }` → `--a:1px`, for a `style` attribute. */
export function cssText(vars: Record<string, string>) {
  return Object.entries(vars)
    .map(([key, value]) => `${key}:${value}`)
    .join(';')
}
