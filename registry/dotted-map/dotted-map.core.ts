// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// The geometry behind both the React and the Svelte component: no framework code.
import { createMap } from 'svg-dotted-map'

export type DottedMapMarker = {
  lat: number
  lng: number
  /** Radius in map units. Defaults to a little more than a dot. */
  size?: number
  /** Short text shown in a pill next to the marker. */
  label?: string
  /** Overrides the map-wide `pulse` for this marker. */
  pulse?: boolean
}

export type DottedMapOptions = {
  width: number
  height: number
  mapSamples: number
  dotRadius: number
  stagger: boolean
  pulse: boolean
  markers: DottedMapMarker[]
}

export type PlacedMarker = {
  x: number
  y: number
  r: number
  pulse: boolean
  label?: string
  /** Pill around the label, in map units. */
  pill?: { x: number; y: number; width: number; height: number; fontSize: number; textX: number }
}

type Grid = {
  /** The dots as one SVG path: a zero-length segment per dot, drawn with a round cap. */
  dots: string
  addMarkers: ReturnType<typeof createMap>['addMarkers']
  shift: (y: number) => number
}

// The grid only depends on these four values, never on the markers, so it is built once
// and shared by every map on the page. A handful of entries is plenty; the oldest goes first.
const grids = new Map<string, Grid>()
const MAX_GRIDS = 8

function gridFor(width: number, height: number, mapSamples: number, stagger: boolean) {
  const key = `${width}|${height}|${mapSamples}|${stagger}`
  const cached = grids.get(key)
  if (cached) return cached

  const { points, addMarkers } = createMap({ width, height, mapSamples })

  // Rows are the distinct y values; every other row shifts half a step.
  const rows = new Map<number, number>()
  let step = 0
  const sorted = [...points].sort((a, b) => a.y - b.y || a.x - b.x)
  let previous: { x: number; y: number } | undefined
  for (const point of sorted) {
    if (!rows.has(point.y)) rows.set(point.y, rows.size)
    if (previous && previous.y === point.y) {
      const delta = point.x - previous.x
      if (delta > 0) step = step === 0 ? delta : Math.min(step, delta)
    }
    previous = point
  }
  step ||= 1
  const shift = (y: number) => (stagger && (rows.get(y) ?? 0) % 2 === 1 ? step / 2 : 0)

  const dots = points.map((p) => `M${+(p.x + shift(p.y)).toFixed(2)} ${+p.y.toFixed(2)}h0`).join('')

  const grid = { dots, addMarkers, shift }
  if (grids.size >= MAX_GRIDS) grids.delete(grids.keys().next().value!)
  grids.set(key, grid)
  return grid
}

/**
 * Lays the dots of the world out on a `width` × `height` grid and places the
 * markers on it. The dots come back as one SVG path instead of thousands of
 * circles, and the grid behind them is cached, so only the markers cost anything
 * after the first map.
 */
export function buildDottedMap(options: DottedMapOptions) {
  const { width, height, mapSamples, dotRadius, stagger, pulse, markers } = options
  const { dots, addMarkers, shift } = gridFor(width, height, mapSamples, stagger)

  const placed: PlacedMarker[] = addMarkers(markers.map((m) => ({ ...m }))).map((m, i) => {
    const source = markers[i]!
    const r = m.size ?? dotRadius * 2.4
    const x = m.x + shift(m.y)
    const marker: PlacedMarker = {
      x,
      y: m.y,
      r,
      pulse: source.pulse ?? pulse,
      label: source.label,
    }
    if (source.label) {
      const fontSize = Math.max(r * 2.1, 2.4)
      const pillHeight = fontSize * 1.75
      const pillWidth = source.label.length * fontSize * 0.58 + fontSize * 1.4
      marker.pill = {
        x: x + r + fontSize * 0.5,
        y: m.y - pillHeight / 2,
        width: pillWidth,
        height: pillHeight,
        fontSize,
        textX: x + r + fontSize * 1.2,
      }
    }
    return marker
  })

  return { dots, markers: placed }
}
