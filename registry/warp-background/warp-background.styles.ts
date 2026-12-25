// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * A four-sided tunnel: each face is a flat grid laid back into the screen
 * from one edge of the box (`rotateX(-90deg)`), seen through `perspective`.
 * Container units size the faces, and the grid cell is a square of
 * `--size` of the face's width on every face. A beam slides along its face
 * from the vanishing point to the near edge.
 */
const CSS = `
.kerf-warp {
  position: absolute;
  inset: 0;
  overflow: hidden;
  clip-path: inset(0);
  contain: paint;
  content-visibility: auto;
  container-type: size;
  perspective: var(--perspective);
  transform-style: preserve-3d;
  pointer-events: none;
}
.kerf-warp-face {
  position: absolute;
  top: 0;
  left: 0;
  height: 100cqmax;
  transform-style: preserve-3d;
  background:
    linear-gradient(var(--grid-color) 0 1px, transparent 1px var(--cell)) 50% -0.5px / var(--cell) var(--cell),
    linear-gradient(90deg, var(--grid-color) 0 1px, transparent 1px var(--cell)) 50% 50% / var(--cell) var(--cell);
}
.kerf-warp-top { width: 100cqi; --cell: calc(100cqi * var(--size)); transform-origin: 50% 0; transform: rotateX(-90deg); }
.kerf-warp-bottom { top: 100%; width: 100cqi; --cell: calc(100cqi * var(--size)); transform-origin: 50% 0; transform: rotateX(-90deg); }
.kerf-warp-left { width: 100cqh; --cell: calc(100cqh * var(--size)); transform-origin: 0 0; transform: rotate(90deg) rotateX(-90deg); }
.kerf-warp-right { left: auto; right: 0; width: 100cqh; --cell: calc(100cqh * var(--size)); transform-origin: 100% 0; transform: rotate(-90deg) rotateX(-90deg); }
.kerf-warp-beam {
  position: absolute;
  top: 0;
  left: calc(var(--cell) * var(--index));
  width: var(--cell);
  aspect-ratio: 1 / var(--length);
  background: linear-gradient(var(--color), transparent);
  will-change: transform;
  animation: kerf-warp-beam var(--duration) linear var(--delay) infinite backwards;
}
@keyframes kerf-warp-beam {
  from { transform: translate(-50%, 100cqmax); }
  to { transform: translate(-50%, -100%); }
}
@media (prefers-reduced-motion: reduce) {
  .kerf-warp-beam { display: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-warp-background', css: CSS }

export const warpBackgroundStyles = tv({
  slots: {
    root: 'relative rounded-lg border p-20',
    content: 'relative',
  },
})

export const sides = ['top', 'bottom', 'left', 'right'] as const

export type WarpConfig = {
  beamsPerSide: number
  beamSize: number
  beamDelayMin: number
  beamDelayMax: number
  beamColors: string[]
}

/** Small seeded generator: server and browser draw the same beams, so nothing mismatches on hydration. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The beams of each side: a grid column, a colour, a length (in squares) and a delay. */
export function warpBeams({
  beamsPerSide,
  beamSize,
  beamDelayMin,
  beamDelayMax,
  beamColors,
}: WarpConfig) {
  const random = seeded(11)
  const cells = Math.floor(100 / beamSize)
  const step = cells / beamsPerSide
  const colors = beamColors.length ? beamColors : ['var(--primary)']
  return Object.fromEntries(
    sides.map((side) => [
      side,
      Array.from({ length: Math.max(0, beamsPerSide) }, (_, i) => ({
        index: Math.floor(i * step),
        color: colors[Math.floor(random() * colors.length)]!,
        length: Math.floor(random() * 10) + 1,
        delay: beamDelayMin + random() * (beamDelayMax - beamDelayMin),
      })),
    ]),
  ) as Record<
    (typeof sides)[number],
    { index: number; color: string; length: number; delay: number }[]
  >
}
