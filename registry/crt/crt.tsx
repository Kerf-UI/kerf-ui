'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { crtShader, type CrtOptions } from './crt.core'

export type CrtProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError' | 'color'> &
  CrtOptions & {
    /** Describes the picture shown on the tube. */
    alt?: string
  }

/** A cathode-ray tube: curved glass, scanlines, a rolling bar and flicker, over an image or over its children. */
export function Crt({
  src,
  alt,
  curvature,
  scanline,
  scanlineStrength,
  flicker,
  tint,
  background,
  ...props
}: CrtProps) {
  return (
    <Shader
      {...props}
      {...crtShader({ src, curvature, scanline, scanlineStrength, flicker, tint, background })}
      role={src && alt ? 'img' : undefined}
      aria-label={src && alt ? alt : undefined}
    />
  )
}
