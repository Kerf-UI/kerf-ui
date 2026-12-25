// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place). Every text, plus the two that melt, sits in
 * one grid cell: the invisible ones give the box the size of the largest text.
 */
export const stylesheet = {
  id: 'kerf-morphing-text',
  css: `
.kerf-mt { display: grid; }
.kerf-mt > * { grid-area: 1 / 1; }
.kerf-mt > [data-size] { visibility: hidden; }
@media (prefers-reduced-motion: reduce) {
  .kerf-mt { filter: none !important; }
}`,
}

export const morphingTextStyles = tv({
  slots: {
    root: 'kerf-mt text-foreground relative w-full text-center text-5xl leading-tight font-bold tracking-tight md:text-7xl',
    sr: 'sr-only',
  },
})
