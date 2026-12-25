'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useId, useRef, type ComponentProps } from 'react'
import { createDotGlow } from './dot-pattern.core'
import { dotPatternStyles } from './dot-pattern.styles'

export type DotPatternProps = ComponentProps<'div'> & {
  /** Horizontal spacing between dots, in pixels. */
  width?: number
  /** Vertical spacing between dots, in pixels. */
  height?: number
  /** Horizontal offset of the whole pattern. */
  x?: number
  /** Vertical offset of the whole pattern. */
  y?: number
  /** Horizontal offset of a dot inside its cell. */
  cx?: number
  /** Vertical offset of a dot inside its cell. */
  cy?: number
  /** Radius of a dot. */
  cr?: number
  /** Dots pulse with random timing. Drawn on a canvas instead of SVG. */
  glow?: boolean
  /** With `glow`: the share of dots (0 to 1) that glow in the primary colour. */
  accent?: number
}

/** A field of dots that fills its nearest positioned parent. The still pattern is one SVG tile: no JavaScript runs. */
export function DotPattern({
  width = 16,
  height = 16,
  x = 0,
  y = 0,
  cx = 1,
  cy = 1,
  cr = 1,
  glow = false,
  accent = 0.03,
  className,
  ...props
}: DotPatternProps) {
  const id = `dots-${useId().replace(/\W/g, '')}`
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<ReturnType<typeof createDotGlow>>(null)
  const options = { width, height, x, y, cx, cy, cr, accent }

  useEffect(() => {
    if (!glow) return
    const instance = createDotGlow(root.current!, options)
    grid.current = instance
    return () => {
      instance.destroy()
      grid.current = null
    }
    // why: the canvas is created when glow turns on; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glow])

  useEffect(() => grid.current?.update(options))

  return (
    <div ref={root} aria-hidden="true" className={dotPatternStyles({ className })} {...props}>
      {glow ? null : (
        <svg className="size-full">
          <defs>
            <pattern
              id={id}
              width={width}
              height={height}
              patternUnits="userSpaceOnUse"
              x={x}
              y={y}
            >
              <circle cx={cx} cy={cy} r={cr} fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
      )}
    </div>
  )
}
