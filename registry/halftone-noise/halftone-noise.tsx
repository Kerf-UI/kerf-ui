'use client'
import type { ComponentProps } from 'react'
import { Shader } from '../shader/shader'
import { halftoneNoiseShader, type HalftoneNoiseOptions } from './halftone-noise.core'

export type HalftoneNoiseProps = Omit<ComponentProps<'div'>, 'onLoad' | 'onError'> &
  HalftoneNoiseOptions

/** Drifting noise printed as a rotated halftone dot screen. */
export function HalftoneNoise({
  spacing,
  angle,
  speed,
  scale,
  density,
  ink,
  paper,
  resolution,
  ...props
}: HalftoneNoiseProps) {
  return (
    <Shader
      {...props}
      {...halftoneNoiseShader({ spacing, angle, speed, scale, density, ink, paper, resolution })}
    />
  )
}
