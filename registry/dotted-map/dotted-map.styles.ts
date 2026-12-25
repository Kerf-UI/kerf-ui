// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const CSS = `
@keyframes kerf-dotted-map-pulse {
  from { transform: scale(1); opacity: 0.9; }
  to { transform: scale(3.2); opacity: 0; }
}
.kerf-dotted-map-ring {
  transform-box: fill-box;
  transform-origin: center;
  animation: kerf-dotted-map-pulse 2.4s cubic-bezier(0.2, 0.6, 0.4, 1) infinite;
}
.kerf-dotted-map-ring[data-late] { animation-delay: 1.2s; }
@media (prefers-reduced-motion: reduce) {
  .kerf-dotted-map-ring { animation: none; opacity: 0; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-dotted-map', css: CSS }

// Shared word for word by the React and Svelte versions. Theme tokens only.
export const dottedMapStyles = tv({
  slots: {
    root: 'text-muted-foreground block size-full',
    ring: 'kerf-dotted-map-ring',
    pill: 'fill-card stroke-border',
    label: 'fill-foreground font-mono font-medium',
  },
})
