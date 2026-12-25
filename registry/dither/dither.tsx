'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createDither, type DitherOptions, type DitherSource } from './dither.core'
import { ditherStyles } from './dither.styles'

export { DITHER_PATTERNS, type DitherPattern } from './dither.core'

export type DitherProps = Omit<ComponentProps<'div'>, 'children' | 'color'> &
  DitherSource &
  Partial<Omit<DitherOptions, 'pattern' | 'src' | 'shader'>>

/**
 * An animated ordered-dither layer. A light pattern, a palette pattern, an
 * image or video, or your own GLSL field is thresholded against a Bayer
 * matrix into crisp square dots. It fills its nearest positioned parent, and
 * every Dither on the page shares one WebGL context.
 */
export function Dither({
  pattern = 'horizon',
  src,
  shader,
  colors,
  matrix,
  dotSize = 1,
  intensity = 0.75,
  speed = 1,
  fps = 30,
  interactive = false,
  className,
  ...props
}: DitherProps) {
  const root = useRef<HTMLDivElement>(null)
  const dither = useRef<ReturnType<typeof createDither>>(null)
  const options: DitherOptions = {
    pattern,
    src,
    shader,
    colors,
    matrix,
    dotSize,
    intensity,
    speed,
    fps,
    interactive,
  }

  useEffect(() => {
    const instance = createDither(root.current!, options)
    dither.current = instance
    return () => instance.destroy()
    // why: the layer is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => dither.current?.update(options))

  return (
    <div
      ref={root}
      data-slot="dither"
      aria-hidden="true"
      className={ditherStyles({ className })}
      {...props}
    />
  )
}
