// Rewritten from Motion Primitives (https://motion-primitives.com), MIT License, Copyright (c) 2024 ibelick.
import { tv } from 'tailwind-variants'

export const presets = [
  'fade',
  'slide',
  'scale',
  'blur',
  'blur-slide',
  'zoom',
  'flip',
  'bounce',
  'rotate',
  'swing',
  'kerf',
] as const
export type AnimatedGroupPreset = (typeof presets)[number]
export type AnimatedGroupDirection = 'up' | 'down' | 'left' | 'right'

/**
 * A damped spring as a CSS `linear()` easing: it overshoots and settles like the spring it
 * samples, with no JavaScript at runtime. Returns the easing and the time it takes to settle.
 */
function spring(stiffness: number, damping: number) {
  const w = Math.sqrt(stiffness)
  const zeta = damping / (2 * w)
  const wd = w * Math.sqrt(Math.max(1 - zeta * zeta, 0.0001))
  const at = (t: number) =>
    1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + ((zeta * w) / wd) * Math.sin(wd * t))
  const settle = Math.min(2, Math.max(0.35, 4 / (zeta * w)))
  const steps = 40
  const points = Array.from({ length: steps + 1 }, (_, i) => +at((i / steps) * settle).toFixed(4))
  points[steps] = 1
  return { ease: `linear(${points.join(', ')})`, ms: Math.round(settle * 1000) }
}

const SOFT = 'cubic-bezier(0.22, 1, 0.36, 1)'
// Kerf's overshoot spring, the one the buttons use.
const KERF = 'cubic-bezier(0.3, 1.5, 0.4, 1)'
const zoom = spring(300, 20)
const flip = spring(300, 20)
const bounce = spring(400, 10)
const rotate = spring(200, 15)
const swing = spring(300, 8)

/** Each preset: its keyframes, easing and default duration. Items start hidden and play in turn. */
const presetRules: [AnimatedGroupPreset, string, string, number][] = [
  ['fade', 'opacity: 0', SOFT, 600],
  ['slide', 'opacity: 0; transform: translate(var(--ag-x), var(--ag-y))', SOFT, 600],
  ['scale', 'opacity: 0; transform: scale(0.8)', KERF, 600],
  ['blur', 'opacity: 0; filter: blur(8px)', SOFT, 700],
  [
    'blur-slide',
    'opacity: 0; filter: blur(8px); transform: translate(var(--ag-x), var(--ag-y))',
    SOFT,
    700,
  ],
  ['zoom', 'opacity: 0; transform: scale(0.5)', zoom.ease, zoom.ms],
  ['flip', 'opacity: 0; transform: perspective(600px) rotateX(-90deg)', flip.ease, flip.ms],
  ['bounce', 'opacity: 0; transform: translateY(-50px)', bounce.ease, bounce.ms],
  ['rotate', 'opacity: 0; transform: rotate(-180deg)', rotate.ease, rotate.ms],
  ['swing', 'opacity: 0; transform: rotate(-10deg)', swing.ease, swing.ms],
  // Kerf's saw cut: a diagonal edge sweeps across and uncovers the child.
  ['kerf', 'clip-path: polygon(0 0, 0 0, -25% 100%, 0 100%)', SOFT, 700],
]

/**
 * Items are the direct children. The core numbers them (--kerf-i) and sets `data-play` when
 * the group starts; until then they wait on their first keyframe, paused.
 */
const CSS = `
.kerf-ag > * {
  animation: var(--ag-name, kerf-ag-fade) var(--kerf-ag-duration, var(--ag-ms, 600ms)) var(--ag-ease, ${SOFT}) backwards paused;
  animation-delay: calc(var(--kerf-ag-delay, 0ms) + var(--kerf-i, 0) * var(--kerf-ag-stagger, 80ms));
}
.kerf-ag[data-play] > * { animation-play-state: running; }
/* The layer exists while a child is on its way in; the core marks it done and the layer goes. */
@media (prefers-reduced-motion: no-preference) {
  .kerf-ag[data-play] > *:not([data-done]) { will-change: transform, opacity, filter; }
}
.kerf-ag[data-direction='up'] { --ag-x: 0px; --ag-y: 24px; }
.kerf-ag[data-direction='down'] { --ag-x: 0px; --ag-y: -24px; }
.kerf-ag[data-direction='left'] { --ag-x: 24px; --ag-y: 0px; }
.kerf-ag[data-direction='right'] { --ag-x: -24px; --ag-y: 0px; }
${presetRules
  .map(
    ([name, from, ease, ms]) =>
      `.kerf-ag[data-preset='${name}'] { --ag-name: kerf-ag-${name}; --ag-ease: ${ease}; --ag-ms: ${ms}ms; }
@keyframes kerf-ag-${name} { from { ${from}; }${name === 'kerf' ? ' to { clip-path: polygon(0 0, 125% 0, 100% 100%, 0 100%); }' : ''} }`,
  )
  .join('\n')}
@media (prefers-reduced-motion: reduce) {
  .kerf-ag > * { animation: none; }
}
@media (scripting: none) {
  .kerf-ag > * { animation: none; }
}`

/** Rendered by the component itself (React hoists and dedupes it; Svelte writes it in place). */
export const stylesheet = { id: 'kerf-animated-group', css: CSS }

export const animatedGroupStyles = tv({ base: 'kerf-ag' })
