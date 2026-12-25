// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/**
 * The pill and its two ring animations. The ring is the button's own colour (`--bg`, the theme's
 * primary) mixed with transparency, so it follows the light and dark theme with no JavaScript.
 */
const CSS = `
.kerf-pb {
  --bg: var(--primary);
  position: relative; isolation: isolate; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 30px;
  border: 0; border-radius: 99px; outline: none; cursor: pointer; white-space: nowrap; font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  background: var(--bg); color: var(--primary-foreground); -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--bg) 80%, transparent);
  transition: transform 520ms ${SPRING}, box-shadow 280ms;
}
.kerf-pb:hover { transform: translateY(-1px); }
.kerf-pb:active { transform: scale(.94); transition-duration: 90ms, 280ms; }
.kerf-pb:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--bg); }
.kerf-pb:disabled { opacity: .5; pointer-events: none; }
.kerf-pb-label { position: relative; z-index: 1; }
.kerf-pb-ring {
  position: absolute; inset: 0; z-index: -1; border-radius: inherit; pointer-events: none; will-change: transform, opacity;
  box-shadow: 0 0 0 var(--distance) color-mix(in srgb, var(--pulse-color, var(--bg)) 38%, transparent);
}
.kerf-pb-pulse { animation: kerf-pb-pulse var(--duration) ease-in-out infinite; }
.kerf-pb-ripple { animation: kerf-pb-ripple var(--duration) cubic-bezier(.16,1,.3,1) infinite; }
/* The ring is one static shadow behind the pill; only its scale and opacity move, so the compositor does all the work. */
@keyframes kerf-pb-pulse {
  0%, 100% { transform: scale(.9); opacity: 1; }
  50% { transform: scale(1); opacity: 0; }
}
@keyframes kerf-pb-ripple {
  0% { transform: scale(.9); opacity: 1; }
  100% { transform: scale(1.12); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kerf-pb { transition: box-shadow 200ms; }
  .kerf-pb:hover, .kerf-pb:active { transform: none; }
  .kerf-pb-ring { animation: none; opacity: .5; box-shadow: 0 0 0 4px color-mix(in srgb, var(--pulse-color, var(--bg)) 18%, transparent); }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-pulsating-button', css: CSS }

export const pulsatingButtonStyles = tv({
  slots: {
    root: 'kerf-pb',
    label: 'kerf-pb-label',
    ring: 'kerf-pb-ring',
  },
  variants: {
    variant: {
      pulse: { ring: 'kerf-pb-pulse' },
      ripple: { ring: 'kerf-pb-ripple' },
    },
  },
  defaultVariants: { variant: 'pulse' },
})

/** The custom properties the keyframes read, from the component's props. */
export function pulseVars(options: { pulseColor?: string; duration: string; distance: string }) {
  return {
    ...(options.pulseColor && { '--pulse-color': options.pulseColor }),
    '--duration': options.duration,
    '--distance': options.distance,
  }
}
