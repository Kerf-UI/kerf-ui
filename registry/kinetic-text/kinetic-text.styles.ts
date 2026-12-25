// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * Plain CSS, shared by both frameworks. The letter next to the hovered one
 * thickens a little, the one after that even less, so the weight rolls like a
 * wave. Everything is switched off without a hover-capable pointer and when the
 * visitor asks for reduced motion.
 */
const CSS = `
.kerf-kinetic {
  --kerf-kinetic-pad: calc(1em / 12);
  --kerf-kinetic-stroke: calc(1em * 125 / 6000);
  font-weight: 300;
}
.kerf-kinetic-word {
  display: inline-flex;
  white-space: nowrap;
}
.kerf-kinetic-letter {
  display: inline-block;
  -webkit-text-stroke: var(--kerf-kinetic-stroke) transparent;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .kerf-kinetic-letter {
    transition:
      font-weight 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      padding 0.4s cubic-bezier(0.22, 1, 0.36, 1),
      -webkit-text-stroke-color 0.4s,
      color 0.25s;
  }
  .kerf-kinetic-letter:hover {
    padding-inline: var(--kerf-kinetic-pad);
    font-weight: 900;
    color: var(--primary);
    -webkit-text-stroke-color: currentColor;
    -webkit-text-stroke-width: calc(var(--kerf-kinetic-stroke) * 2);
  }
  .kerf-kinetic-letter:has(+ .kerf-kinetic-letter:hover),
  .kerf-kinetic-letter:hover + .kerf-kinetic-letter {
    padding-inline: var(--kerf-kinetic-pad);
    font-weight: 600;
  }
  .kerf-kinetic-letter:has(+ .kerf-kinetic-letter + .kerf-kinetic-letter:hover),
  .kerf-kinetic-letter:hover + .kerf-kinetic-letter + .kerf-kinetic-letter {
    font-weight: 400;
  }
}`

export const stylesheet = { id: 'kerf-kinetic-text', css: CSS }

/** Splits a text into words of letters. Spaces stay real spaces, so lines still break between words. */
export function splitWords(text: string): string[][] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => Array.from(word))
}

export const kineticTextStyles = tv({ base: 'kerf-kinetic' })
