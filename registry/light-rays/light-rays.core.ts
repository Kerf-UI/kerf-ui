// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Pure computation shared by the React and Svelte components: no framework code.

export type Ray = {
  left: number
  rotate: number
  width: number
  swing: number
  /** Seconds before the first cycle starts. */
  delay: number
  /** Seconds for one full cycle, pause included. */
  period: number
  intensity: number
}

/** Small seeded generator: the same seed always gives the same sequence. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Lays out the rays. Seeded from `count`, so the server and the browser
 * produce the same markup and nothing has to be generated in an effect.
 */
export function createRays(count: number, cycle: number): Ray[] {
  if (count <= 0) return []
  const random = mulberry32(count)
  return Array.from({ length: Math.floor(count) }, () => {
    const left = 8 + random() * 84
    const rotate = -28 + random() * 56
    const width = 160 + random() * 160
    const swing = 0.8 + random() * 1.8
    const delay = random() * cycle
    const duration = cycle * (0.75 + random() * 0.5)
    const intensity = 0.6 + random() * 0.5
    // The ray rests for a tenth of its duration after each pass (`repeatDelay`).
    return { left, rotate, width, swing, delay, period: duration * 1.1, intensity }
  })
}

/** The custom properties one ray reads, as a CSS declaration list. */
export function rayVars(ray: Ray) {
  return [
    `--ray-left:${ray.left.toFixed(2)}%`,
    `--ray-width:${ray.width.toFixed(1)}px`,
    `--ray-r:${ray.rotate.toFixed(2)}`,
    `--ray-swing:${ray.swing.toFixed(2)}`,
    `--ray-peak:${ray.intensity.toFixed(3)}`,
    `--ray-period:${ray.period.toFixed(2)}s`,
    `--ray-delay:${ray.delay.toFixed(2)}s`,
  ].join(';')
}
