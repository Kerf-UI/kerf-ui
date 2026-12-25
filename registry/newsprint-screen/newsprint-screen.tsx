'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { newsprintScreenShader, type NewsprintScreenOptions } from './newsprint-screen.core'

export type NewsprintScreenProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError' | 'children'> &
  NewsprintScreenOptions & {
    /** Describes the photo. Without it the surface is decorative. */
    alt?: string
  }

/** A photo as a newsprint halftone: rotated ink dots, plus a red spot under the warm parts. Redraws when a prop changes. */
export function NewsprintScreen({
  src,
  alt,
  pitch,
  paper,
  ink,
  red,
  resolution,
  onLoad,
  onError,
  ...props
}: NewsprintScreenProps) {
  return (
    <Shader
      role={alt ? 'img' : undefined}
      aria-label={alt}
      {...props}
      {...newsprintScreenShader({ src, pitch, paper, ink, red, resolution, onLoad, onError })}
    />
  )
}
