// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/**
 * `kerf-cm-pill` dresses the button you wrap: a primary pill with a springy press.
 * Rendered by the component itself, so it is there before any JavaScript runs.
 */
const CSS = `
.kerf-cm-pill {
  position: relative; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 30px;
  border: 0; border-radius: 99px; outline: none; cursor: pointer; white-space: nowrap; font: inherit; font-family: var(--font-sans, inherit); font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  background: var(--primary); color: var(--primary-foreground); -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--primary) 80%, transparent);
  transition: transform 520ms ${SPRING}, box-shadow 280ms;
}
.kerf-cm-pill:hover { transform: translateY(-1px); }
.kerf-cm-pill:active { transform: scale(.94); transition-duration: 90ms, 280ms; }
.kerf-cm-pill:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
@media (prefers-reduced-motion: reduce) {
  .kerf-cm-pill { transition: box-shadow 200ms; }
  .kerf-cm-pill:hover, .kerf-cm-pill:active { transform: none; }
}
`

export const stylesheet = { id: 'kerf-cool-mode', css: CSS }

export const coolModeStyles = tv({ base: 'inline-block' })
