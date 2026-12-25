// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useId, type ComponentProps } from 'react'
import { highlightsPath, tilePath, type HexagonDirection } from './hexagon-pattern.core'
import { hexagonPatternStyles } from './hexagon-pattern.styles'

export type HexagonPatternProps = Omit<ComponentProps<'svg'>, 'x' | 'y'> & {
  /** Radius of a hexagon, centre to vertex, in pixels. */
  radius?: number
  /** Space between neighbouring hexagons, in pixels. The radius stays the same. */
  gap?: number
  /** Horizontal offset of the pattern. */
  x?: number
  /** Vertical offset of the pattern. */
  y?: number
  /** "horizontal" for flat-top hexagons, "vertical" for pointy-top ones. */
  direction?: HexagonDirection
  /** SVG dash pattern for the outlines, such as "4 2". */
  strokeDasharray?: string
  /** Hexagons to fill, as [column, row]. */
  hexagons?: readonly (readonly [number, number])[]
}

/** A honeycomb of thin outlines that fills its nearest positioned parent. Pure SVG: no JavaScript runs. */
export function HexagonPattern({
  radius = 40,
  gap = 0,
  x = -1,
  y = -1,
  strokeDasharray = '0',
  direction = 'horizontal',
  hexagons,
  className,
  ...props
}: HexagonPatternProps) {
  const id = `hex-${useId().replace(/\W/g, '')}`
  const { tileW, tileH, d } = tilePath(radius, direction, gap, strokeDasharray)

  return (
    <svg aria-hidden="true" className={hexagonPatternStyles({ className })} {...props}>
      <defs>
        <pattern id={id} width={tileW} height={tileH} patternUnits="userSpaceOnUse" x={x} y={y}>
          <path d={d} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} stroke="none" />
      {hexagons?.length ? (
        <path
          d={highlightsPath(hexagons, radius, direction, gap)}
          transform={`translate(${x} ${y})`}
          strokeWidth={0}
        />
      ) : null}
    </svg>
  )
}
