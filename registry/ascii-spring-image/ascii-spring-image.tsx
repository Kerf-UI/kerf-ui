'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createAsciiSpringImage, type AsciiSpringImageOptions } from './ascii-spring-image.core'
import { asciiSpringImageStyles } from './ascii-spring-image.styles'

export type AsciiSpringImageProps = Omit<ComponentProps<'div'>, 'children'> &
  Partial<AsciiSpringImageOptions> & {
    /** CSS aspect ratio of the box. */
    aspectRatio?: string
  }

/** A picture redrawn in characters that spring away from the pointer and ripple on click. */
export function AsciiSpringImage({
  src,
  alt = 'A ringed planet rising over a dark hill line, drawn in characters',
  ramp = ' .:-=+*#%@',
  cellSize = 12,
  color = 'mono',
  ripple = true,
  aspectRatio = '4 / 3',
  className,
  style,
  ...props
}: AsciiSpringImageProps) {
  const root = useRef<HTMLDivElement>(null)
  const instance = useRef<ReturnType<typeof createAsciiSpringImage>>(null)
  const options = { src, alt, ramp, cellSize, color, ripple }

  useEffect(() => {
    const created = createAsciiSpringImage(root.current!, options)
    instance.current = created
    return () => created.destroy()
    // why: created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => instance.current?.update(options))

  return (
    <div
      ref={root}
      className={asciiSpringImageStyles({ className })}
      style={{ aspectRatio, ...style }}
      {...props}
    />
  )
}
