// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

/**
 * One highlight, moved with a transform and resized with width and height. The core writes
 * --ab-x, --ab-y, --ab-w and --ab-h in the root's own pixels, so it stays right inside a zoomed
 * container. It sits behind the items (z-index -1 inside an isolated root), so items need no wrapper.
 */
const CSS = `
.kerf-abg { position: relative; isolation: isolate; }
.kerf-abg-highlight {
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  width: var(--ab-w, 0px);
  height: var(--ab-h, 0px);
  transform: translate3d(var(--ab-x, 0px), var(--ab-y, 0px), 0);
  opacity: 0;
  pointer-events: none;
  contain: layout style;
  transition:
    transform var(--ab-duration, 480ms) var(--ab-ease, cubic-bezier(.3,1.5,.4,1)),
    width var(--ab-duration, 480ms) var(--ab-ease, cubic-bezier(.3,1.5,.4,1)),
    height var(--ab-duration, 480ms) var(--ab-ease, cubic-bezier(.3,1.5,.4,1)),
    opacity 200ms ease;
}
.kerf-abg[data-visible='true'] > .kerf-abg-highlight { opacity: 1; }
.kerf-abg-highlight[data-instant] { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .kerf-abg-highlight { transition: opacity 120ms linear; }
}`

/** Rendered by the component itself (React hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-animated-background', css: CSS }

export const animatedBackgroundStyles = tv({
  slots: {
    root: 'kerf-abg',
    highlight: 'kerf-abg-highlight rounded-md bg-muted',
  },
})
