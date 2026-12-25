// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.

/** The two lines of one cell, drawn once and repeated by an SVG <pattern>. */
export function cellPath(width: number, height: number) {
  return `M.5 ${height}V.5H${width}`
}

/**
 * Every highlighted cell in one path, inset by a pixel so the grid lines stay
 * visible. Duplicates draw once.
 */
export function squaresPath(
  squares: readonly (readonly [number, number])[],
  width: number,
  height: number,
  x: number,
  y: number,
) {
  const seen = new Set<string>()
  let d = ''
  for (const [col, row] of squares) {
    const key = `${col},${row}`
    if (seen.has(key)) continue
    seen.add(key)
    d += `M${x + col * width + 1} ${y + row * height + 1}h${width - 1}v${height - 1}h${1 - width}z`
  }
  return d
}
