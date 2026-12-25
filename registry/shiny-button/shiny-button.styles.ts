// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The neutral pill and the shine. Rendered by the component itself. */
const CSS = `
.kerf-sb {
  position: relative; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  height: 56px; padding: 0 30px; border: 0; border-radius: 99px; overflow: hidden; outline: none; cursor: pointer; white-space: nowrap;
  background: color-mix(in srgb, var(--foreground) 9%, var(--background)); color: var(--foreground);
  font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14);
  transition: transform 480ms ${SPRING}, box-shadow 280ms;
}
.kerf-sb:hover { transform: translateY(-1px); }
.kerf-sb:active { transform: scale(.94); transition: transform 90ms ease-out, box-shadow 280ms; }
.kerf-sb:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
.kerf-sb:disabled { cursor: not-allowed; opacity: .5; transform: none; }
.kerf-sb-label {
  position: relative; z-index: 1;
  background: linear-gradient(105deg, color-mix(in srgb, var(--foreground) 72%, var(--background)) 38%, var(--foreground) 50%, color-mix(in srgb, var(--foreground) 72%, var(--background)) 62%) 100% 0 / 260% 100% no-repeat;
  -webkit-background-clip: text; background-clip: text; color: transparent; -webkit-text-fill-color: transparent;
  animation: kerf-sb-shine 3.6s cubic-bezier(.5,0,.3,1) infinite;
}
.kerf-sb-sheen {
  position: absolute; inset: 0; border-radius: inherit; pointer-events: none; will-change: transform;
  background: linear-gradient(105deg, transparent 38%, color-mix(in srgb, var(--foreground) 8%, transparent) 50%, transparent 62%);
  transform: translateX(-100%);
  animation: kerf-sb-sheen 3.6s cubic-bezier(.5,0,.3,1) infinite;
}
@keyframes kerf-sb-shine { 0% { background-position: 100% 0; } 55%, 100% { background-position: 0 0; } }
@keyframes kerf-sb-sheen { 0% { transform: translateX(-100%); } 55%, 100% { transform: translateX(100%); } }
@media (prefers-reduced-motion: reduce) {
  .kerf-sb, .kerf-sb:active { transition: box-shadow 280ms; }
  .kerf-sb:hover, .kerf-sb:active { transform: none; }
  .kerf-sb-label { animation: none; background: none; color: var(--foreground); -webkit-text-fill-color: currentColor; }
  .kerf-sb-sheen { display: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-shiny-button', css: CSS }

export const shinyButtonStyles = tv({
  slots: {
    root: 'kerf-sb',
    label: 'kerf-sb-label',
    sheen: 'kerf-sb-sheen',
  },
})
