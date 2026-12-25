// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-line-shadow {
  from { background-position: 0 0; }
  to { background-position: 100% -100%; }
}`

/** Rendered by the component itself, so the effect works without client JavaScript. */
export const stylesheet = { id: 'kerf-line-shadow-text', css: KEYFRAMES }

/** The tags the text can be rendered as. */
export const lineShadowTags = ['span', 'div', 'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const
export type LineShadowTag = (typeof lineShadowTags)[number]

export const lineShadowTextStyles = tv({
  slots: {
    root: 'relative isolate inline-flex',
    // A copy of the text, a little down and right, filled with moving diagonal lines.
    shadow: [
      'pointer-events-none absolute inset-0 -z-10 translate-[0.07em] select-none',
      'bg-[linear-gradient(45deg,transparent_38%,var(--kerf-shadow)_38%,var(--kerf-shadow)_62%,transparent_0)]',
      'bg-size-[0.08em_0.08em] bg-clip-text text-transparent',
      'animate-[kerf-line-shadow_15s_linear_infinite] motion-reduce:animate-none',
    ],
  },
})
