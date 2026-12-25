'use client'
// Rewritten from Magic UI (https://magicui.design), MIT License, Copyright (c) Magic UI.
import { useEffect, useRef, type ComponentProps } from 'react'
import { createPixelImage, type PixelImageOptions } from './pixel-image.core'
import { pixelImageStyles } from './pixel-image.styles'

export type PixelImageProps = Omit<ComponentProps<'div'>, 'children'> &
  Pick<PixelImageOptions, 'src'> &
  Partial<Omit<PixelImageOptions, 'src'>>

/**
 * An image that assembles itself from a grid of pieces fading in at random, then turns from
 * grey to colour. It plays once, when it first scrolls into view.
 */
export function PixelImage({
  src,
  alt = '',
  grid = '6x4',
  grayscaleAnimation = true,
  pixelFadeInDuration = 1000,
  maxAnimationDelay = 1200,
  colorRevealDelay = 1300,
  className,
  ...props
}: PixelImageProps) {
  const root = useRef<HTMLDivElement>(null)
  const image = useRef<ReturnType<typeof createPixelImage>>(null)
  const options = {
    src,
    alt,
    grid,
    grayscaleAnimation,
    pixelFadeInDuration,
    maxAnimationDelay,
    colorRevealDelay,
  }

  useEffect(() => {
    const instance = createPixelImage(root.current!, options)
    image.current = instance
    return () => instance.destroy()
    // why: the engine is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => image.current?.update(options))

  return <div ref={root} className={pixelImageStyles().root({ className })} {...props} />
}
