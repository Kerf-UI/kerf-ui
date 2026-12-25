'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createGlyphMatrix, type GlyphMatrixOptions } from './glyph-matrix.core'
import { glyphMatrixStyles } from './glyph-matrix.styles'

export type GlyphMatrixProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  Partial<GlyphMatrixOptions>

/** An animated grid of subtly shifting glyphs. Pauses off screen and under reduced motion. */
export function GlyphMatrix({
  glyphs = '01·•+*/\\<>=',
  cellSize = 14,
  mutationRate = 0.04,
  interval = 90,
  fadeBottom = 0.6,
  color = 'currentColor',
  accent = true,
  className,
  ...props
}: GlyphMatrixProps) {
  const root = useRef<HTMLDivElement>(null)
  const matrix = useRef<ReturnType<typeof createGlyphMatrix>>(null)
  const options = { glyphs, cellSize, mutationRate, interval, fadeBottom, color, accent }

  useEffect(() => {
    const instance = createGlyphMatrix(root.current!, options)
    matrix.current = instance
    return () => instance.destroy()
    // why: the matrix is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => matrix.current?.update(options))

  return <div ref={root} className={glyphMatrixStyles({ className })} {...props} />
}
