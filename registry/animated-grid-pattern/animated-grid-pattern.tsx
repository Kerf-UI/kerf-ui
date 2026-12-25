'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useId, useRef, type ComponentProps } from 'react'
import { createAnimatedGrid } from './animated-grid-pattern.core'
import { animatedGridPatternStyles } from './animated-grid-pattern.styles'

export type AnimatedGridPatternProps = Omit<
  ComponentProps<'svg'>,
  'width' | 'height' | 'x' | 'y'
> & {
  /** Cell width in pixels. */
  width?: number
  /** Cell height in pixels. */
  height?: number
  /** Horizontal offset of the grid in pixels. */
  x?: number
  /** Vertical offset of the grid in pixels. */
  y?: number
  /** Dash length of the grid lines in pixels. 0 for solid lines. */
  strokeDasharray?: number
  /** How many squares are lit at any time. */
  numSquares?: number
  /** Highest opacity a square reaches, from 0 to 1. */
  maxOpacity?: number
  /** Seconds a square takes to fade in, and again to fade out. */
  duration?: number
  /** Seconds a square stays lit between the two fades. */
  repeatDelay?: number
}

/** A grid where random squares fade in and out. The fades run off the main thread, and stop off screen. */
export function AnimatedGridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = 0,
  numSquares = 50,
  maxOpacity = 0.5,
  duration = 4,
  repeatDelay = 0.5,
  className,
  ...props
}: AnimatedGridPatternProps) {
  const id = `grid-${useId().replace(/\W/g, '')}`
  const group = useRef<SVGGElement>(null)
  const grid = useRef<ReturnType<typeof createAnimatedGrid>>(null)
  const options = { width, height, numSquares, maxOpacity, duration, repeatDelay }

  useEffect(() => {
    const instance = createAnimatedGrid(group.current!, options)
    grid.current = instance
    return () => instance.destroy()
    // why: the squares are created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => grid.current?.update(options))

  return (
    <svg aria-hidden="true" className={animatedGridPatternStyles({ className })} {...props}>
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
          <path d={`M.5 ${height}V.5H${width}`} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      <g ref={group} transform={`translate(${x} ${y})`} />
    </svg>
  )
}
