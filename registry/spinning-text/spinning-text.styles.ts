// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * One CSS animation turns the whole ring; each letter sits on it at its own angle.
 * `--total` is the letter count, `--i` a letter's index, `--r` the radius in `ch`
 * (the width of a "0"), which by default grows with the text so the letters never touch.
 */
const CSS = `
@keyframes kerf-spin { to { transform: rotate(360deg); } }
.kerf-spin {
  --r: var(--kerf-spin-r, calc(var(--total) * 1.15 / 6.2832));
  position: relative;
  display: inline-block;
  width: calc(var(--r) * 2ch + 1.5em);
  aspect-ratio: 1;
  contain: layout style;
}
.kerf-spin-ring {
  position: absolute;
  inset: 0;
  animation: kerf-spin var(--kerf-spin-duration, 10s) linear infinite;
  animation-direction: var(--kerf-spin-direction, normal);
  /* One layer, rasterised once: the compositor only rotates it. */
  will-change: transform;
}
/* The first letter is where the text starts: the one red mark on the ring. */
.kerf-spin-letter:first-child { color: var(--primary); }
.kerf-spin-letter {
  position: absolute;
  top: 50%;
  left: 50%;
  white-space: pre;
  transform: translate(-50%, -50%) rotate(calc(360deg / var(--total) * var(--i)))
    translateY(calc(var(--r) * -1ch));
}
@media (prefers-reduced-motion: reduce) {
  .kerf-spin-ring { animation: none; will-change: auto; }
}`

/** The stylesheet, rendered by the component itself, so it also works without client JavaScript. */
export const stylesheet = { id: 'kerf-spinning-text', css: CSS }

export const spinningTextStyles = tv({
  slots: {
    root: 'kerf-spin text-foreground font-mono text-base uppercase',
    ring: 'kerf-spin-ring',
    letter: 'kerf-spin-letter',
    center: 'absolute inset-0 grid place-items-center',
  },
})

/** The letters of the ring, one per grapheme, plus a gap before the text comes round again. */
export const spinningLetters = (text: string) => [...Array.from(text), ' ']
