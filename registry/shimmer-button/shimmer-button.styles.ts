// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

const SPRING = 'cubic-bezier(.3,1.5,.4,1)'

/** The pill's look and the keyframes of the light. Rendered by the component itself. */
const CSS = `
.kerf-shm {
  position: relative; display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box;
  height: 56px; padding: 0 30px; border: 0; border-radius: var(--radius); overflow: hidden; outline: none; cursor: pointer; white-space: nowrap;
  background: var(--bg); color: var(--primary-foreground); font: inherit; font-size: 16px; font-weight: 500; letter-spacing: -.01em;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; user-select: none;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.16), 0 1px 2px rgba(0,0,0,.14), 0 14px 26px -14px color-mix(in srgb, var(--primary) 80%, transparent);
  transition: transform 480ms ${SPRING}, box-shadow 280ms;
}
.kerf-shm:hover { transform: translateY(-1px); }
.kerf-shm:active { transform: scale(.94); transition: transform 90ms ease-out, box-shadow 280ms; }
.kerf-shm:focus-visible { box-shadow: 0 0 0 2px var(--background), 0 0 0 4px var(--primary); }
.kerf-shm:disabled { cursor: not-allowed; opacity: .5; transform: none; }
.kerf-shm-label { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 9px; }
.kerf-shm-sweep { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }
.kerf-shm-sweep::before {
  content: ""; position: absolute; top: -10%; bottom: -10%; left: 0; width: 38%;
  background: linear-gradient(100deg, transparent, color-mix(in srgb, var(--shimmer-color) 30%, transparent), transparent);
  transform: translateX(-160%) skewX(-18deg); will-change: transform;
  animation: kerf-shm-sweep var(--speed) cubic-bezier(.5,0,.3,1) infinite;
}
.kerf-shm-edge {
  position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; padding: var(--cut);
  mask: linear-gradient(#000, #000) content-box exclude, linear-gradient(#000, #000);
  -webkit-mask: linear-gradient(#000, #000) content-box xor, linear-gradient(#000, #000);
}
.kerf-shm-edge::before {
  content: ""; position: absolute; left: 50%; top: 50%; width: calc(100% + 160px); aspect-ratio: 1; transform: translate(-50%, -50%); will-change: transform;
  background: conic-gradient(from 0deg, transparent 0 62%, color-mix(in srgb, var(--shimmer-color) 90%, transparent) 88%, transparent 100%);
  animation: kerf-shm-spin calc(var(--speed) * 2) linear infinite;
}
@keyframes kerf-shm-sweep { 0% { transform: translateX(-160%) skewX(-18deg); } 55%, 100% { transform: translateX(360%) skewX(-18deg); } }
@keyframes kerf-shm-spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .kerf-shm, .kerf-shm:active { transition: box-shadow 280ms; }
  .kerf-shm:hover, .kerf-shm:active { transform: none; }
  .kerf-shm-sweep { display: none; }
  .kerf-shm-edge::before { animation: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-shimmer-button', css: CSS }

export const shimmerButtonStyles = tv({
  slots: {
    root: 'kerf-shm',
    edge: 'kerf-shm-edge',
    sweep: 'kerf-shm-sweep',
    label: 'kerf-shm-label',
  },
})

/** The custom properties the classes read, from the component's props. */
export function shimmerVars(options: {
  shimmerColor: string
  shimmerSize: string
  shimmerDuration: string
  borderRadius: string
  background: string
}) {
  return {
    '--shimmer-color': options.shimmerColor,
    '--radius': options.borderRadius,
    '--speed': options.shimmerDuration,
    '--cut': options.shimmerSize,
    '--bg': options.background,
  }
}
