// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

// Every direct child of the root (but the ring) is one orbiting item. `--angle`
// is set on each by the core; the rest comes from the root's custom properties.
const CSS = `
@keyframes kerf-orbit {
  from { transform: rotate(var(--angle)) translateY(var(--orbit-radius)) rotate(calc(var(--angle) * -1)); }
  to { transform: rotate(calc(var(--angle) + 360deg)) translateY(var(--orbit-radius)) rotate(calc(var(--angle) * -1 - 360deg)); }
}
.kerf-orbit > :not([data-orbit-ring]) {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--orbit-size);
  height: var(--orbit-size);
  border-radius: 9999px;
  pointer-events: auto;
  transform: rotate(var(--angle)) translateY(var(--orbit-radius)) rotate(calc(var(--angle) * -1));
  animation: kerf-orbit var(--orbit-duration) linear infinite;
  will-change: transform;
}
.kerf-orbit[data-paused] > :not([data-orbit-ring]) { animation-play-state: paused; will-change: auto; }
.kerf-orbit:not([data-ready]) > :not([data-orbit-ring]) { visibility: hidden; }
.kerf-orbit[data-reverse] > :not([data-orbit-ring]) { animation-direction: reverse; }
@media (prefers-reduced-motion: reduce) {
  .kerf-orbit > :not([data-orbit-ring]) { animation: none; will-change: auto; }
}`

/** Rendered by the component itself (React 19 hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-orbit', css: CSS }

export const orbitingCirclesStyles = tv({
  slots: {
    root: 'kerf-orbit pointer-events-none absolute inset-0 flex items-center justify-center [contain:layout_style]',
    ring: 'stroke-border fill-none stroke-1',
  },
})
