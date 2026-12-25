// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { tv } from 'tailwind-variants'

export const progressiveBlurStyles = tv({
  slots: {
    // why: the band is static and self-contained, so its paint never leaks into or waits on the page.
    root: 'pointer-events-none absolute inset-x-0 z-10 [contain:layout_paint_style] select-none',
    layer: 'absolute',
  },
  variants: {
    edge: {
      top: { root: 'top-0' },
      bottom: { root: 'bottom-0' },
    },
  },
})

export type Edge = 'top' | 'bottom'

export type BlurLayer = { inset: string; blur: string; mask: string }

/**
 * The stack that fakes a progressive blur: one backdrop-filter layer per blur level, each
 * visible through a band of a gradient mask, the bands overlapping so that the blur grows
 * smoothly toward the edge. Level `i` of `n` is fully visible between steps i+1 and i+2.
 * A layer is only as tall as its band: less to blur, and where the browser drops the mask (inside
 * a 3D transform) the blur still grows, in steps.
 */
export function blurLayers(levels: number[], edge: Edge): BlurLayer[] {
  const n = levels.length
  const dir = edge === 'bottom' ? 'to bottom' : 'to top'
  const percent = (part: number) => `${+(part * 100).toFixed(3)}%`
  return levels.map((blur, i) => {
    const end = Math.min(i + 3, n)
    const [near, far] = [percent(i / n), percent(1 - end / n)]
    const stop = (alpha: 0 | 1, at: number) =>
      `rgb(0 0 0 / ${alpha}) ${percent((at - i) / (end - i))}`
    // The last level takes over from the previous one and keeps going to the edge.
    const stops =
      i === n - 1
        ? [stop(0, i), stop(1, n)]
        : [stop(0, i), stop(1, i + 1), stop(1, i + 2), stop(0, i + 3)]
    return {
      inset: edge === 'bottom' ? `${near} 0 ${far}` : `${far} 0 ${near}`,
      blur: `blur(${blur}px)`,
      mask: `linear-gradient(${dir}, ${stops.join(', ')})`,
    }
  })
}
