'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { sunPrintShader, type SunPrintOptions } from './sun-print.core'

export type SunPrintProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError' | 'children'> &
  SunPrintOptions & {
    /** Describes the photo. Without it the surface is decorative. */
    alt?: string
  }

/** A photo as a cyanotype: blue dye on cream paper, with grain. Redraws when a prop changes. */
export function SunPrint({
  src,
  alt,
  exposure,
  paper,
  shadow,
  highlight,
  resolution,
  onLoad,
  onError,
  ...props
}: SunPrintProps) {
  return (
    <Shader
      role={alt ? 'img' : undefined}
      aria-label={alt}
      {...props}
      {...sunPrintShader({ src, exposure, paper, shadow, highlight, resolution, onLoad, onError })}
    />
  )
}
