// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
// Pure geometry for HexagonPattern: strings are built once per set of props.

export type HexagonDirection = 'horizontal' | 'vertical'

type Point = readonly [number, number]

/** Numbers in path data, rounded to keep the markup short. */
const n = (value: number) => String(Math.round(value * 1000) / 1000)

function vertices(cx: number, cy: number, r: number, direction: HexagonDirection): Point[] {
  const startAngle = direction === 'horizontal' ? 0 : 30
  return Array.from({ length: 6 }, (_, i) => {
    const angle = ((startAngle + i * 60) * Math.PI) / 180
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const
  })
}

/** One hexagon as a closed subpath. */
function hexagonPath(cx: number, cy: number, r: number, direction: HexagonDirection) {
  return `M${vertices(cx, cy, r, direction)
    .map(([px, py]) => `${n(px)} ${n(py)}`)
    .join('L')}Z`
}

function edgeKey(a: Point, b: Point) {
  const [p, q] = a[0] < b[0] || (a[0] === b[0] && a[1] <= b[1]) ? [a, b] : [b, a]
  return `${p[0].toFixed(6)},${p[1].toFixed(6)}|${q[0].toFixed(6)},${q[1].toFixed(6)}`
}

/** Every edge of the tile's hexagons once, as one path of separate segments. */
function uniqueEdgesPath(centers: [number, number][], r: number, direction: HexagonDirection) {
  const seen = new Set<string>()
  let d = ''
  for (const [cx, cy] of centers) {
    const verts = vertices(cx, cy, r, direction)
    for (let i = 0; i < 6; i += 1) {
      const a = verts[i]!
      const b = verts[(i + 1) % 6]!
      const key = edgeKey(a, b)
      if (seen.has(key)) continue
      seen.add(key)
      d += `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}`
    }
  }
  return d
}

function isSolid(strokeDasharray: string) {
  const t = strokeDasharray.trim()
  return t === '' || t === 'none' || t === '0'
}

function spacing(r: number, direction: HexagonDirection, gap: number) {
  const sqrt3 = Math.sqrt(3)
  // `gap` is the visible edge-to-edge spacing, so it is added along the
  // shared-edge normal instead of directly on the x and y axes.
  if (direction === 'horizontal') {
    const colStep = (3 * r) / 2 + (sqrt3 * gap) / 2
    const rowStep = sqrt3 * r + gap
    return { colStep, rowStep, tileW: colStep * 2, tileH: rowStep }
  }
  const colStep = sqrt3 * r + gap
  const rowStep = (3 * r) / 2 + (sqrt3 * gap) / 2
  return { colStep, rowStep, tileW: colStep, tileH: rowStep * 2 }
}

/** The tile size and the centres of every hexagon that touches the tile, wrapped copies included. */
function tileGeometry(r: number, direction: HexagonDirection, gap: number) {
  const { colStep, rowStep, tileW, tileH } = spacing(r, direction, gap)
  const canonical: [number, number][] =
    direction === 'horizontal'
      ? [
          [colStep / 2, rowStep / 2],
          [(colStep * 3) / 2, rowStep],
        ]
      : [
          [colStep / 2, rowStep / 2],
          [colStep, (rowStep * 3) / 2],
        ]

  const centers: [number, number][] = []
  for (const [cx, cy] of canonical) {
    centers.push([cx, cy])
    if (cy - r < 0) centers.push([cx, cy + tileH])
    if (cy + r > tileH) centers.push([cx, cy - tileH])
    if (cx - r < 0) centers.push([cx + tileW, cy])
    if (cx + r > tileW) centers.push([cx - tileW, cy])
    if (cy - r < 0 && cx - r < 0) centers.push([cx + tileW, cy + tileH])
    if (cy - r < 0 && cx + r > tileW) centers.push([cx - tileW, cy + tileH])
    if (cy + r > tileH && cx - r < 0) centers.push([cx + tileW, cy - tileH])
    if (cy + r > tileH && cx + r > tileW) centers.push([cx - tileW, cy - tileH])
  }
  return { tileW, tileH, centers }
}

function hexagonCenter(
  col: number,
  row: number,
  r: number,
  direction: HexagonDirection,
  gap: number,
): [number, number] {
  const { colStep, rowStep } = spacing(r, direction, gap)
  if (direction === 'horizontal') {
    return [
      col * colStep + colStep / 2,
      row * rowStep + rowStep / 2 + (col % 2 !== 0 ? rowStep / 2 : 0),
    ]
  }
  return [
    col * colStep + colStep / 2 + (row % 2 !== 0 ? colStep / 2 : 0),
    row * rowStep + rowStep / 2,
  ]
}

/** The repeating tile: its size and the path of its outlines (one outline per hexagon, or deduplicated edges when dashed). */
export function tilePath(
  radius: number,
  direction: HexagonDirection,
  gap: number,
  strokeDasharray: string,
) {
  const { tileW, tileH, centers } = tileGeometry(radius, direction, gap)
  const d = isSolid(strokeDasharray)
    ? centers.map(([cx, cy]) => hexagonPath(cx, cy, radius, direction)).join('')
    : uniqueEdgesPath(centers, radius, direction)
  return { tileW, tileH, d }
}

/** Every highlighted hexagon in one path, one pixel smaller than the outline. */
export function highlightsPath(
  hexagons: readonly (readonly [number, number])[],
  radius: number,
  direction: HexagonDirection,
  gap: number,
) {
  return hexagons
    .map(([col, row]) => {
      const [cx, cy] = hexagonCenter(col, row, radius, direction, gap)
      return hexagonPath(cx, cy, radius - 1, direction)
    })
    .join('')
}
