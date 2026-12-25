// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.

/**
 * The three diagonals of one tile, drawn once and repeated by an SVG <pattern>.
 * The two outer ones carry the stripe across the tile edges.
 */
export function stripePath(direction: 'left' | 'right', width: number, height: number) {
  return direction === 'left'
    ? `M0 ${height}L${width} 0M${-width} ${height}L0 0M${width} ${height}L${width * 2} 0`
    : `M0 0L${width} ${height}M${-width} 0L0 ${height}M${width} 0L${width * 2} ${height}`
}
