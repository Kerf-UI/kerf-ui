'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createFlickeringGrid, type FlickeringGridOptions } from './flickering-grid.core'
import { flickeringGridStyles } from './flickering-grid.styles'

export type FlickeringGridProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  Partial<FlickeringGridOptions>

/** A canvas of small squares that flicker at random. Pauses off screen and under reduced motion. */
export function FlickeringGrid({
  squareSize = 4,
  gridGap = 6,
  flickerChance = 0.3,
  color = 'currentColor',
  maxOpacity = 0.3,
  width,
  height,
  className,
  ...props
}: FlickeringGridProps) {
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<ReturnType<typeof createFlickeringGrid>>(null)
  const options = { squareSize, gridGap, flickerChance, color, maxOpacity, width, height }

  useEffect(() => {
    const instance = createFlickeringGrid(root.current!, options)
    grid.current = instance
    return () => instance.destroy()
    // why: the grid is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => grid.current?.update(options))

  return <div ref={root} className={flickeringGridStyles({ className })} {...props} />
}
