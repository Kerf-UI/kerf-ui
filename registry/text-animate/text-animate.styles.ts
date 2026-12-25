// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'
import { TEXT_ANIMATIONS, type TextAnimation } from './text-animate.core'

/** The `from` frame of each preset; the animation ends on the text as laid out. */
const FROM: Record<TextAnimation, string> = {
  fadeIn: 'opacity: 0; transform: translateY(0.4em);',
  blurIn: 'opacity: 0; filter: blur(0.35em);',
  blurInUp: 'opacity: 0; filter: blur(0.3em); transform: translateY(0.45em);',
  blurInDown: 'opacity: 0; filter: blur(0.3em); transform: translateY(-0.45em);',
  slideUp: 'opacity: 0; transform: translateY(0.6em);',
  slideDown: 'opacity: 0; transform: translateY(-0.6em);',
  slideLeft: 'opacity: 0; transform: translateX(0.6em);',
  slideRight: 'opacity: 0; transform: translateX(-0.6em);',
  scaleUp: 'opacity: 0; transform: scale(0.5);',
  scaleDown: 'opacity: 0; transform: scale(1.5);',
  rotateIn: 'opacity: 0; transform: translateY(0.6em) rotate(45deg) scale(0.5);',
}

/** Presets that overshoot a little before settling. */
const SPRING = new Set<TextAnimation>(['scaleUp', 'scaleDown', 'rotateIn'])

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)

const KEYFRAMES = TEXT_ANIMATIONS.map(
  (name) => `@keyframes kerf-ta-${kebab(name)} { from { ${FROM[name]} } }`,
).join('\n')

const RULES = TEXT_ANIMATIONS.map(
  (name) =>
    `.kerf-ta[data-animation="${name}"][data-state="show"] .kerf-ta-seg { animation-name: kerf-ta-${kebab(name)}; animation-timing-function: ${
      SPRING.has(name) ? 'cubic-bezier(0.3, 1.5, 0.4, 1)' : 'cubic-bezier(0.22, 1, 0.36, 1)'
    }; }`,
).join('\n')

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place). The text is hidden until the script reveals it,
 * so it is shown as is when scripting is off or motion is reduced.
 */
export const stylesheet = {
  id: 'kerf-text-animate',
  css: `${KEYFRAMES}
.kerf-ta-seg { display: inline-block; white-space: pre; }
.kerf-ta[data-by="line"] .kerf-ta-seg { display: block; white-space: pre-wrap; }
.kerf-ta-word { display: inline-block; white-space: nowrap; }
.kerf-ta:not([data-state="show"]) .kerf-ta-seg { opacity: 0; }
.kerf-ta[data-state="show"] .kerf-ta-seg {
  animation-duration: var(--kerf-ta-duration, 600ms);
  animation-delay: calc(var(--kerf-ta-delay, 0ms) + var(--i, 0) * var(--kerf-ta-stagger, 0ms));
  animation-fill-mode: both;
}
${RULES}
@media (scripting: none), (prefers-reduced-motion: reduce) {
  .kerf-ta .kerf-ta-seg { opacity: 1 !important; animation: none !important; }
}`,
}

export const textAnimateStyles = tv({
  slots: {
    root: 'whitespace-pre-wrap',
    sr: 'sr-only',
    body: 'contents',
  },
})
