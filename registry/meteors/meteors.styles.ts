// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

/**
 * A meteor travels along its own x axis, rotated by `--angle`, so the tail
 * (drawn behind the head) always trails. `--travel` is set on the root in
 * container units, which makes a streak cross the whole box at any size. At
 * rest (reduced motion) every meteor sits frozen at its own `--rest` point.
 */
const CSS = `
.kerf-meteor {
  position: absolute;
  top: -5%;
  width: 2px;
  height: 2px;
  border-radius: 9999px;
  background: currentColor;
  box-shadow: 0 0 6px 1px color-mix(in srgb, currentColor 55%, transparent);
  will-change: transform, opacity;
  transform: rotate(var(--angle)) translateX(calc(var(--travel) * var(--rest)));
  animation: kerf-meteor var(--duration) linear var(--delay) infinite backwards;
}
.kerf-meteor::before {
  content: '';
  position: absolute;
  top: 0;
  right: 100%;
  width: var(--tail, 50px);
  /* As thick as the head and cut to a point: a 1px line vanishes when the page is zoomed out. */
  height: 100%;
  clip-path: polygon(0 50%, 100% 0, 100% 100%);
  background: linear-gradient(to left, currentColor, transparent);
}
@keyframes kerf-meteor {
  from { transform: rotate(var(--angle)) translateX(0); opacity: 1; }
  70% { opacity: 1; }
  to { transform: rotate(var(--angle)) translateX(var(--travel)); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .kerf-meteor { animation: none; }
}`

/**
 * The stylesheet, rendered by the component itself (React 19 hoists and dedupes
 * it; Svelte writes it in place), so it also works without client JavaScript.
 */
export const stylesheet = { id: 'kerf-meteors', css: CSS }

export const meteorsStyles = tv({
  base: 'pointer-events-none absolute inset-0 overflow-hidden text-muted-foreground select-none [contain:paint] [content-visibility:auto] [container-type:size]',
})

export type MeteorsConfig = {
  number: number
  minDelay: number
  maxDelay: number
  minDuration: number
  maxDuration: number
  angle: number
}

/** Small seeded generator: server and browser draw the same meteors, so nothing mismatches on hydration. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Where each meteor starts, when and how fast. Starts lean against the travel direction so the far corner is not left empty. */
export function meteorItems({
  number,
  minDelay,
  maxDelay,
  minDuration,
  maxDuration,
  angle,
}: MeteorsConfig) {
  const random = seeded(7)
  const cos = Math.cos((angle * Math.PI) / 180)
  const lean = 60 * Math.abs(cos)
  const from = cos > 0 ? -lean - 10 : -10
  const to = cos < 0 ? 110 + lean : 110
  const span = maxDuration - minDuration
  return Array.from({ length: Math.max(0, Math.floor(number)) }, () => {
    const left = from + random() * (to - from)
    const delay = minDelay + random() * (maxDelay - minDelay)
    const duration = minDuration + random() * span
    const rest = 0.1 + random() * 0.6
    // Kerf's touch: the faster the streak, the longer its tail (40 to 90px).
    const tail = span > 0 ? 40 + (1 - (duration - minDuration) / span) * 50 : 50
    return { left, delay, duration, rest, tail }
  })
}

/** The custom properties shared by every meteor, set on the root. */
export function meteorsVars(angle: number) {
  return { '--angle': `${angle}deg`, '--travel': 'calc(100cqmax * 1.3)' }
}
