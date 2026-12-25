'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createRippleImage, type RippleImageOptions } from './ripple-image.core'
import { rippleImageStyles } from './ripple-image.styles'

export type RippleImageProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  RippleImageOptions & {
    /** Describes the picture; leave it out when the image is decoration. */
    alt?: string
  }

/** An image that ripples like water: a drop at each click, and a light wake behind the pointer. */
export function RippleImage({
  src,
  alt,
  amplitude,
  trail,
  paper,
  className,
  ...props
}: RippleImageProps) {
  const root = useRef<HTMLDivElement>(null)
  const ripple = useRef<ReturnType<typeof createRippleImage>>(null)
  const options: RippleImageOptions = { src, amplitude, trail, paper }

  useEffect(() => {
    const instance = createRippleImage(root.current!, options)
    ripple.current = instance
    return () => instance.destroy()
    // why: the canvas is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => ripple.current?.update(options))

  return (
    <div
      ref={root}
      data-slot="ripple-image"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      className={rippleImageStyles().root({ className })}
      {...props}
    />
  )
}
