// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The pill's look and the ripple's keyframes. Rendered by the component itself. */
const CSS = `
.kerf-rpl-btn {
  position: relative; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  height: 56px; padding: 0 30px; border: 0; border-radius: 99px; overflow: hidden; outline: none; cursor: pointer; white-space: nowrap;
  background: var(--primary); color: var(--primary-foreground); font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--primary) 80%, transparent);
  transition: transform 480ms ${SPRING}, box-shadow 280ms;
}
.kerf-rpl-btn:hover { transform: translateY(-1px); }
.kerf-rpl-btn:active { transform: scale(.94); transition: transform 90ms ease-out, box-shadow 280ms; }
.kerf-rpl-btn:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
.kerf-rpl-btn:disabled { cursor: not-allowed; opacity: .5; transform: none; }
.kerf-rpl { position: absolute; border-radius: 9999px; transform: scale(0); will-change: transform, opacity; pointer-events: none; animation: kerf-rpl-grow 600ms cubic-bezier(.2,.7,.3,1); }
@keyframes kerf-rpl-grow {
  0% { transform: scale(0); opacity: 1; }
  100% { transform: scale(2); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kerf-rpl-btn, .kerf-rpl-btn:active { transition: box-shadow 280ms; }
  .kerf-rpl-btn:hover, .kerf-rpl-btn:active { transform: none; }
}`

/** Rendered by the component itself, so the markup is styled before any JavaScript runs. */
export const stylesheet = { id: 'kerf-ripple-button', css: CSS }

export const rippleButtonStyles = tv({
  slots: {
    root: 'kerf-rpl-btn',
    label: 'relative z-10',
    layer: 'pointer-events-none absolute inset-0',
  },
})
