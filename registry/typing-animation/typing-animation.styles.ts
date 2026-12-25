// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place). The cursor is drawn in CSS and follows the
 * `data-state` the script sets: it stays solid while typing and blinks while waiting.
 * It is the one thing on the line that means "now": Kerf red, springing in and out.
 * Set `--kerf-ty-cursor` on the element to give it another colour.
 */
export const stylesheet = {
  id: 'kerf-typing-animation',
  css: `
@keyframes kerf-ty-blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
.kerf-ty-text { white-space: pre-wrap; }
.kerf-ty-cursor {
  display: inline-block;
  margin-left: 0.06em;
  background: var(--kerf-ty-cursor, var(--primary));
  transition:
    opacity 300ms ease,
    scale 380ms cubic-bezier(0.3, 1.5, 0.4, 1);
}
.kerf-ty[data-cursor="line"] .kerf-ty-cursor { width: 0.075em; min-width: 2px; height: 1.05em; vertical-align: -0.15em; }
.kerf-ty[data-cursor="block"] .kerf-ty-cursor { width: 0.55em; height: 1.05em; vertical-align: -0.15em; opacity: 0.85; }
.kerf-ty[data-cursor="underscore"] .kerf-ty-cursor { width: 0.6em; height: 0.09em; min-height: 2px; vertical-align: baseline; }
.kerf-ty[data-blink="true"]:is([data-state="idle"], [data-state="waiting"]) .kerf-ty-cursor {
  animation: kerf-ty-blink 1s linear infinite;
  will-change: opacity;
}
.kerf-ty[data-state="done"] .kerf-ty-cursor { opacity: 0; scale: 0.5; }
@media (prefers-reduced-motion: reduce) {
  .kerf-ty .kerf-ty-cursor { animation: none !important; opacity: 0; transition: none; }
}`,
}

export const typingAnimationStyles = tv({
  slots: {
    root: 'inline-block',
    sr: 'sr-only',
  },
})
