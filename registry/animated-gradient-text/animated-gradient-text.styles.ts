// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const KEYFRAMES = `
@keyframes kerf-gradient {
  to { background-position: var(--kerf-bg-size, 300%) 0; }
}`

/** Rendered by the component itself, so the effect works without client JavaScript. */
export const stylesheet = { id: 'kerf-animated-gradient-text', css: KEYFRAMES }

export const animatedGradientTextStyles = tv({
  base: [
    'inline bg-clip-text text-transparent',
    'bg-[linear-gradient(to_right_in_oklch,var(--kerf-from),var(--kerf-to),var(--kerf-from))]',
    '[background-size:var(--kerf-bg-size)_100%]',
    'animate-[kerf-gradient_8s_linear_infinite] motion-reduce:animate-none',
  ],
})
