'use client'
import { useEffect, useRef, type ComponentProps } from 'react'
import { createAscii, type AsciiOptions } from './ascii.core'
import { asciiStyles } from './ascii.styles'

export type AsciiProps = Omit<ComponentProps<'div'>, 'color' | 'children'> &
  AsciiOptions & {
    /** Describes the picture; leave it out when the image is decoration. */
    alt?: string
  }

/** Noise or an image printed in characters, drawn by a fragment shader from a glyph atlas built at runtime. */
export function Ascii({
  src,
  alt,
  cell,
  ramp,
  speed,
  exposure,
  ink,
  paper,
  className,
  ...props
}: AsciiProps) {
  const root = useRef<HTMLDivElement>(null)
  const ascii = useRef<ReturnType<typeof createAscii>>(null)
  const options: AsciiOptions = { src, cell, ramp, speed, exposure, ink, paper }

  useEffect(() => {
    const instance = createAscii(root.current!, options)
    ascii.current = instance
    return () => instance.destroy()
    // why: the canvas is created once; later prop changes go through update() below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => ascii.current?.update(options))

  return (
    <div
      ref={root}
      data-slot="ascii"
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      className={asciiStyles().root({ className })}
      {...props}
    />
  )
}
