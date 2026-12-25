// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useId, type ComponentProps } from 'react'
import { cellPath, squaresPath } from './grid-pattern.core'
import { gridPatternStyles } from './grid-pattern.styles'

export type GridPatternProps = Omit<ComponentProps<'svg'>, 'width' | 'height' | 'x' | 'y'> & {
  /** Cell width in pixels. */
  width?: number
  /** Cell height in pixels. */
  height?: number
  /** Horizontal offset of the grid in pixels. */
  x?: number
  /** Vertical offset of the grid in pixels. */
  y?: number
  /** Cells to fill, as [column, row]. */
  squares?: readonly (readonly [number, number])[]
  /** SVG dash pattern for the lines, such as "4 2". */
  strokeDasharray?: string
}

/** A grid of thin lines that fills its nearest positioned parent. Pure SVG: no JavaScript runs. */
export function GridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = '0',
  squares,
  className,
  ...props
}: GridPatternProps) {
  const id = `grid-${useId().replace(/\W/g, '')}`

  return (
    <svg aria-hidden="true" className={gridPatternStyles({ className })} {...props}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
          <path d={cellPath(width, height)} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
      {squares?.length ? (
        <path d={squaresPath(squares, width, height, x, y)} strokeWidth={0} />
      ) : null}
    </svg>
  )
}
