// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

// why: the root animates ONE registered number, --kerf-tsw-t, from 0 to 1 over a whole cycle.
// Each letter turns it into its own bump: it starts at index × step seconds, lasts `dur` seconds,
// and sin() gives the 0 → 1 → 0 swell. All the times are plain numbers of seconds, so the only
// per-letter input is the index, --i.
//
// Kerf's touch: the swell is not a symmetric sine. Raising u to 0.7 before the sin() makes a
// letter rise fast and settle slowly, the feel of Kerf's springs, with no overshoot to clip.
// Perf: each letter has its own compositing layer (will-change) so a frame repaints one glyph,
// and the root is `contain: layout style` so the wave never reflows the page around it.
const CSS = `
@property --kerf-tsw-t {
  syntax: '<number>';
  inherits: true;
  initial-value: 0;
}
@keyframes kerf-tsw-run {
  from { --kerf-tsw-t: 0; }
  to { --kerf-tsw-t: 1; }
}
.kerf-tsw {
  animation: kerf-tsw-run calc(var(--kerf-tsw-total) * 1s) linear infinite;
  contain: layout style;
}
.kerf-tsw-word { display: inline-block; white-space: nowrap; }
.kerf-tsw-char {
  --u: clamp(0, (var(--kerf-tsw-t) * var(--kerf-tsw-total) - var(--i) * var(--kerf-tsw-step)) / var(--kerf-tsw-dur), 1);
  --w: sin(calc(pow(var(--u), 0.7) * 180deg));
  display: inline-block;
  white-space: pre;
  will-change: transform;
  color: color-mix(in oklab, var(--kerf-tsw-base) calc((1 - var(--w)) * 100%), var(--kerf-tsw-peak));
  transform: translateY(calc(var(--w) * var(--kerf-tsw-lift) * -1em)) scale(calc(1 + var(--w) * var(--kerf-tsw-grow)));
}
@media (prefers-reduced-motion: reduce) {
  .kerf-tsw { animation: none; }
  .kerf-tsw-word { display: inline-block; white-space: nowrap; }
.kerf-tsw-char { will-change: auto; }
}
`

/** Rendered by the component itself, so it also works without client JavaScript. */
export const stylesheet = { id: 'kerf-text-shimmer-wave', css: CSS }

export const textShimmerWaveStyles = tv({
  slots: {
    // The two colours are theme tokens; set --kerf-tsw-base / --kerf-tsw-peak in a class to change them.
    root: 'kerf-tsw inline-block [--kerf-tsw-base:var(--muted-foreground)] [--kerf-tsw-peak:var(--foreground)]',
    sr: 'sr-only',
    word: 'kerf-tsw-word',
    char: 'kerf-tsw-char',
  },
})

export type TextShimmerWaveTiming = {
  /** Seconds one letter takes to rise and fall. */
  duration?: number
  /** How much of the wave is on screen at once. 1 is one letter's duration across the whole text, 2 is twice as fast. */
  spread?: number
  /** Seconds of rest between two waves. */
  pause?: number
  /** How high a letter rises at its peak, in em. */
  lift?: number
  /** How much a letter grows at its peak: 0.08 is 8 %. */
  grow?: number
}

/** The letters, and the CSS variables the stylesheet reads. Everything else is the stylesheet's. */
export function shimmerWave(
  text: string,
  { duration = 1, spread = 1, pause = 0.8, lift = 0.1, grow = 0.08 }: TextShimmerWaveTiming,
) {
  const letters = Array.from(text)
  const step = duration / spread / Math.max(letters.length, 1)
  const total = letters.length * step + duration + pause
  // Letters grouped by word, each keeping its index in the wave, so a line only breaks between words.
  const words: { chars: string[]; start: number; space: boolean }[] = []
  let at = 0
  for (const part of text.split(/(\s+)/)) {
    if (!part) continue
    const chars = Array.from(part)
    words.push({ chars, start: at, space: /^\s+$/.test(part) })
    at += chars.length
  }
  return {
    letters,
    words,
    vars: {
      '--kerf-tsw-step': step.toFixed(4),
      '--kerf-tsw-dur': duration,
      '--kerf-tsw-total': total.toFixed(4),
      '--kerf-tsw-lift': lift,
      '--kerf-tsw-grow': grow,
    },
  }
}
