// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/** Half the width of the colour band, in percent of the text width. */
export const BAND_HALF = 17

/**
 * The sweep is a CSS animation of one registered number, `--kerf-dia-pos`: the
 * middle of the colour band, from just off the left edge to just off the right.
 * The gradient reads it, so the browser runs the whole reveal off the main thread.
 */
const CSS = `
@property --kerf-dia-pos { syntax: '<number>'; inherits: false; initial-value: ${100 + BAND_HALF}; }
@keyframes kerf-dia-sweep {
  from { --kerf-dia-pos: -${BAND_HALF}; }
  to { --kerf-dia-pos: ${100 + BAND_HALF}; }
}
.kerf-dia {
  color: transparent;
  -webkit-background-clip: text;
  background-clip: text;
  /* The gradient is clipped to the box: give descenders room under tight line heights. */
  padding-block: 0.15em;
  margin-block: -0.15em;
}
.kerf-dia[data-state='idle'] { --kerf-dia-pos: -${BAND_HALF}; }
.kerf-dia[data-state='playing'] {
  animation: kerf-dia-sweep var(--kerf-dia-duration, 1.5s) cubic-bezier(0.65, 0, 0.35, 1)
    var(--kerf-dia-delay, 0s) both;
}
.kerf-dia-multi {
  display: inline-block;
  overflow: hidden;
  white-space: nowrap;
  vertical-align: bottom;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  .kerf-dia { animation: none !important; --kerf-dia-pos: ${100 + BAND_HALF} !important; }
  .kerf-dia-multi { transition: none; }
}`

/** The stylesheet, rendered by the component itself (React hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-dia-text-reveal', css: CSS }

export const diaTextRevealStyles = tv({
  base: 'kerf-dia text-inherit',
  variants: { multi: { true: 'kerf-dia-multi' } },
})

/**
 * The gradient that wipes the text in: `textColor` behind the band, the colours
 * inside it, nothing ahead of it. Positions follow `--kerf-dia-pos`.
 */
export function diaGradient(colors: string[], textColor: string) {
  const edge = `calc(var(--kerf-dia-pos) * 1% - ${BAND_HALF}%)`
  const stops = colors.map((color, i) => {
    const offset = colors.length === 1 ? BAND_HALF : (i / (colors.length - 1)) * BAND_HALF * 2
    return `${color} calc(var(--kerf-dia-pos) * 1% - ${BAND_HALF}% + ${offset}%)`
  })
  const end = `calc(var(--kerf-dia-pos) * 1% + ${BAND_HALF}%)`
  return `linear-gradient(90deg, ${textColor} 0%, ${textColor} ${edge}, ${stops.join(', ')}, transparent ${end}, transparent 100%)`
}
