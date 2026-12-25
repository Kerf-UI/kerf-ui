'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createRetroGrid, type RetroGridOptions } from './retro-grid.core'
import { retroGridStyles } from './retro-grid.styles'

export type RetroGridProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  Partial<RetroGridOptions> & {
    /** Opacity of the whole grid, from 0 to 1. */
    opacity?: number
  }

/** A grid of lines receding to the horizon, drawn by a shader. Pauses off screen and under reduced motion. */
export function RetroGrid({
  angle = 65,
  cellSize = 60,
  opacity = 0.5,
  color = 'var(--muted-foreground)',
  className,
  style,
  ...props
}: RetroGridProps) {
  const root = useRef<HTMLDivElement>(null)
  const grid = useRef<ReturnType<typeof createRetroGrid>>(null)
  const options = { angle, cellSize, color }

  useEffect(() => {
    const instance = createRetroGrid(root.current!, options)
    grid.current = instance
    return () => instance.destroy()
    // why: the grid is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => grid.current?.update(options))

  return (
    <div
      ref={root}
      className={retroGridStyles({ className })}
      style={{ ...style, opacity }}
      {...props}
    />
  )
}
