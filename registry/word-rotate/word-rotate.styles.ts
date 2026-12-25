// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place). Every word sits in the same grid cell, so the
 * box is as wide as the longest word and nothing around it moves.
 *
 * Kerf's touch: the new word drops in on Kerf's overshoot spring and the old one
 * leaves on a quick ease. Only transform and opacity move, and only the two words
 * in motion are promoted; the idle ones are hidden.
 */
export const stylesheet = {
  id: 'kerf-word-rotate',
  css: `
.kerf-wr {
  display: inline-grid;
  overflow: hidden;
  padding-block: 0.12em;
  margin-block: -0.12em;
  vertical-align: bottom;
}
.kerf-wr > [data-word] {
  grid-area: 1 / 1;
  text-align: inherit;
}
.kerf-wr > [data-state="active"] {
  opacity: 1;
  transform: none;
  transition: transform 520ms cubic-bezier(0.3, 1.5, 0.4, 1), opacity 260ms ease-out;
  will-change: transform, opacity;
}
.kerf-wr > [data-state="leaving"] {
  opacity: 0;
  transform: translateY(70%);
  transition: transform 300ms cubic-bezier(0.4, 0, 1, 1), opacity 220ms ease-in;
  will-change: transform, opacity;
}
.kerf-wr > [data-state="idle"] {
  opacity: 0;
  transform: translateY(-70%);
  visibility: hidden;
  transition: none;
}
@media (prefers-reduced-motion: reduce) {
  .kerf-wr > [data-word] { transition: none; will-change: auto; }
}`,
}

export const wordRotateStyles = tv({
  slots: {
    root: 'kerf-wr',
    sr: 'sr-only',
  },
})
