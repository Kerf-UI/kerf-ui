// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/**
 * The pill, the rainbow that slides around its edge and under it, and the reduced-motion rule.
 * The five hues are CSS variables (`--rainbow-1` to `--rainbow-5`), so a parent can recolour every
 * button by setting them. Their lightness and chroma are held in a middle band so the glow reads
 * on the light paper and on the dark ground alike.
 */
const CSS = `
.kerf-rb {
  --rb-gradient: linear-gradient(90deg,
    var(--rainbow-1, oklch(68% .17 25)),
    var(--rainbow-5, oklch(80% .14 85)),
    var(--rainbow-3, oklch(72% .13 165)),
    var(--rainbow-4, oklch(70% .13 245)),
    var(--rainbow-2, oklch(66% .16 305)),
    var(--rainbow-1, oklch(68% .17 25)));
  --rb-border: 2px;
  position: relative; isolation: isolate; box-sizing: border-box; display: inline-flex; flex: none; align-items: center; justify-content: center; gap: 8px;
  height: 52px; padding: 0 30px; border: var(--rb-border) solid transparent; border-radius: 99px; outline: none; cursor: pointer; white-space: nowrap;
  font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em; -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  background: none;
  box-shadow: 0 1px 2px rgba(0,0,0,.14);
  transition: transform 520ms ${SPRING}, box-shadow 280ms;
}
/* The pill itself: fill, rainbow edge and top light. It sits in the button's own stacking context
   above the glow, so the glow shows around the pill whatever the parent's background is. */
.kerf-rb::after {
  content: ""; position: absolute; inset: calc(-1 * var(--rb-border)); z-index: -1; border-radius: inherit; pointer-events: none;
  border: var(--rb-border) solid transparent;
  background: linear-gradient(var(--rb-fill), var(--rb-fill)) padding-box, var(--rb-gradient) border-box;
  background-size: 100% 100%, 200% 100%; background-position: 0 0, 0% 0;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16);
  animation: kerf-rb-slide var(--speed, 2.4s) linear infinite;
}
/* the glow under the pill */
.kerf-rb::before {
  content: ""; position: absolute; left: 50%; bottom: -12px; z-index: -1; width: 64%; height: 20px; border-radius: 99px; translate: -50% 0;
  background: var(--rb-gradient); filter: blur(14px); opacity: .5; pointer-events: none; will-change: filter;
  animation: kerf-rb-hue var(--speed, 2.4s) linear infinite; transition: opacity 280ms;
}
.kerf-rb:hover { transform: translateY(-1px); }
.kerf-rb:hover::before { opacity: .75; }
.kerf-rb:active { transform: scale(.94); transition-duration: 90ms, 280ms; }
.kerf-rb:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
.kerf-rb:disabled { pointer-events: none; opacity: .5; }
.kerf-rb svg { pointer-events: none; flex: none; width: 18px; height: 18px; }
.kerf-rb-default { --rb-fill: var(--primary); color: var(--primary-foreground); }
.kerf-rb-outline { --rb-border: 1.5px; --rb-fill: color-mix(in srgb, var(--foreground) 8%, var(--background)); color: var(--foreground); }
.kerf-rb-sm { height: 40px; padding: 0 20px; font-size: 14px; }
.kerf-rb-lg { height: 60px; padding: 0 38px; font-size: 17px; }
.kerf-rb-icon { width: 52px; padding: 0; }
@keyframes kerf-rb-hue { from { filter: blur(14px) hue-rotate(0deg); } to { filter: blur(14px) hue-rotate(360deg); } }
@keyframes kerf-rb-slide { 0% { background-position: 0 0, 0% 0; } 100% { background-position: 0 0, 200% 0; } }
@media (prefers-reduced-motion: reduce) {
  .kerf-rb, .kerf-rb::before, .kerf-rb::after { animation: none; transition: box-shadow 200ms; }
  .kerf-rb:hover, .kerf-rb:active { transform: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-rainbow-button', css: CSS }

export const rainbowButtonStyles = tv({
  base: 'kerf-rb',
  variants: {
    variant: { default: 'kerf-rb-default', outline: 'kerf-rb-outline' },
    size: { default: '', sm: 'kerf-rb-sm', lg: 'kerf-rb-lg', icon: 'kerf-rb-icon' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
})
