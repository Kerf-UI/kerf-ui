// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/**
 * A neutral pill. On hover a circle opens from the dot and floods it with the primary colour,
 * the label slides out and a copy of it, with an arrow, slides in. Pure CSS; rendered by the
 * component itself so it is styled before any JavaScript runs.
 */
const CSS = `
.kerf-ihb {
  position: relative; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; height: 52px; padding: 0 30px 0 26px;
  border: 0; border-radius: 99px; overflow: hidden; outline: none; cursor: pointer; white-space: nowrap; font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  background: color-mix(in srgb, var(--foreground) 8%, var(--background)); color: var(--foreground); -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.1);
  transition: transform 520ms ${SPRING}, box-shadow 320ms;
}
.kerf-ihb:hover { box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--primary) 80%, transparent); }
.kerf-ihb:active { transform: scale(.94); transition-duration: 90ms, 320ms; }
.kerf-ihb:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
.kerf-ihb:disabled { opacity: .5; pointer-events: none; }

.kerf-ihb-row { position: relative; display: flex; align-items: center; gap: 12px; }
.kerf-ihb-dot { width: 10px; height: 10px; border-radius: 10px; background: var(--primary); flex: none; }
.kerf-ihb-fill {
  position: absolute; left: 31px; top: 50%; width: 220%; aspect-ratio: 1; translate: -50% -50%; border-radius: 50%; background: var(--primary);
  transform: scale(0); transition: transform 560ms ${SPRING}; pointer-events: none;
}
.kerf-ihb-label { display: inline-block; transition: transform 460ms ${SPRING}, opacity 200ms; }
.kerf-ihb-reveal {
  position: absolute; inset: 0; z-index: 1; display: flex; align-items: center; justify-content: center; gap: 10px; padding-left: 8px; color: var(--primary-foreground);
  opacity: 0; transform: translateX(-18px) scale(.94); transition: transform 460ms ${SPRING}, opacity 200ms; pointer-events: none;
}
.kerf-ihb-reveal svg { width: 20px; height: 20px; flex: none; transition: transform 360ms ${SPRING} 80ms; transform: translateX(-4px); }

.kerf-ihb:hover .kerf-ihb-fill, .kerf-ihb:focus-visible .kerf-ihb-fill { transform: scale(1); }
.kerf-ihb:hover .kerf-ihb-label, .kerf-ihb:focus-visible .kerf-ihb-label { transform: translateX(28px); opacity: 0; }
.kerf-ihb:hover .kerf-ihb-reveal, .kerf-ihb:focus-visible .kerf-ihb-reveal { opacity: 1; transform: none; transition-delay: 60ms, 60ms; }
.kerf-ihb:hover .kerf-ihb-reveal svg, .kerf-ihb:focus-visible .kerf-ihb-reveal svg { transform: none; }

@media (prefers-reduced-motion: reduce) {
  .kerf-ihb, .kerf-ihb-fill, .kerf-ihb-label, .kerf-ihb-reveal, .kerf-ihb-reveal svg { transition-duration: 1ms; transition-delay: 0s; }
  .kerf-ihb:active { transform: none; }
}
`

export const stylesheet = { id: 'kerf-interactive-hover-button', css: CSS }

export const interactiveHoverButtonStyles = tv({
  slots: {
    root: 'kerf-ihb',
    row: 'kerf-ihb-row',
    dot: 'kerf-ihb-dot',
    label: 'kerf-ihb-label',
    fill: 'kerf-ihb-fill',
    reveal: 'kerf-ihb-reveal',
  },
})
