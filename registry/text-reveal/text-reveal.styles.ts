// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The words read their opacity from two custom properties: `--kerf-p`, the scroll
 * progress the core writes on the root, and `--i` / `--n`, the word's index and the
 * word count. Without JavaScript, or under reduced motion, the text is simply shown.
 *
 * Kerf's touch: the word being lit (and only that one) leans to the primary red at the
 * middle of its fade, then settles into ink. `4f(1-f)` is 0 at both ends and 1 in the
 * middle; a browser without `color-mix` keeps the text colour.
 */
const CSS = `
.kerf-reveal {
  --kerf-p: 1;
  position: relative;
  height: var(--kerf-reveal-track, 200vh);
}
.kerf-reveal-stage {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  height: var(--kerf-reveal-view, 100vh);
}
.kerf-reveal-word {
  --f: clamp(0, var(--kerf-p) * var(--n) - var(--i), 1);
  opacity: calc(0.18 + 0.82 * var(--f));
  color: color-mix(in oklab, var(--primary) calc(4 * var(--f) * (1 - var(--f)) * 100%), currentcolor);
}
@media (prefers-reduced-motion: reduce) {
  .kerf-reveal { --kerf-p: 1 !important; height: auto; }
  .kerf-reveal-stage { position: static; height: auto; }
}`

/** The stylesheet, rendered by the component itself (React hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-text-reveal', css: CSS }

export const textRevealStyles = tv({
  slots: {
    root: 'kerf-reveal',
    stage: 'kerf-reveal-stage mx-auto w-full max-w-4xl px-4',
    text: 'text-foreground text-2xl font-bold tracking-tight text-balance md:text-3xl lg:text-4xl xl:text-5xl',
  },
})

/** The words of a sentence, split on whitespace. */
export const splitWords = (text: string) => text.trim().split(/\s+/).filter(Boolean)
